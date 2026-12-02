"use server";

import {
  and,
  count,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  lt,
  ne,
  sql,
} from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import {
  mealAiAttempts,
  mealHealthProfiles,
  mealImportAttempts,
  mealPlanItems,
  mealPlans,
  mealRecipes,
  mealShoppingItems,
  mealShoppingLists,
} from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { addDays, startOfWeek, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { ownedBy, ownedById } from "@/lib/ownership";
import { fetchPublicPage, RECIPE_BOT_AGENT } from "@/lib/safe-fetch";
import {
  type ActivityLevel,
  computeTargetKcal,
  type HealthProfileRecord,
  type HealthSex,
  type TargetSource,
} from "./health";
import {
  type DishType,
  type Effort,
  findRecipeJsonLd,
  type Keeps,
  normalizeSourceUrl,
  type RecipeDraft,
  robotsAllows,
  toRecipeSearchKey,
} from "./logic";
import {
  AI_PLAN_MIN_RECIPES,
  AI_PLAN_MIN_VALID_RATIO,
  type AiDroppedSlot,
  buildPlanSkeleton,
  PLAN_WEEKS_AHEAD_MAX,
  type PlannedMealItem,
  type PlanMode,
  type PlanSlot,
  type PlanStatus,
  planWeek,
  validateAiPlan,
} from "./plan";
import {
  getImportQuota,
  listApprovedPlanItemsInRange,
} from "./queries";
import { draftPlan, isAiEnabled, suggestDishes } from "./ai";
import {
  buildShoppingItems,
  diffShoppingItems,
  SHOPPING_MAX_LISTS,
  type ShoppingGroup,
} from "./shopping";
import {
  MAX_AI_ASKS_PER_DAY,
  type SuggestData,
  suggestInputSchema,
} from "./suggest";
import {
  addPlanItemSchema,
  applyAiDraftSchema,
  createPlanSchema,
  createShoppingListSchema,
  deletePlanSchema,
  deleteShoppingItemSchema,
  deleteShoppingListSchema,
  draftPlanSchema,
  healthProfileSchema,
  importRecipeSchema,
  MAX_IMPORTS_PER_DAY,
  MAX_RECIPES_PER_USER,
  movePlanItemSchema,
  recipeIdSchema,
  recipeSchema,
  refreshShoppingListSchema,
  removePlanItemSchema,
  renameShoppingListSchema,
  replacePlanItemSchema,
  restorePlanItemsSchema,
  restoreShoppingListSchema,
  savePlanOptionsSchema,
  saveShoppingItemSchema,
  setPlanServingsSchema,
  setPlanStatusSchema,
  toggleShoppingItemSchema,
  updateRecipeSchema,
} from "./schema";

/** Lưu được thì có `id`; link nguồn đã có thì trả công thức đang giữ link. */
export type SaveRecipeData =
  | { saved: true; id: string }
  | { saved: false; duplicate: { id: string; name: string } };

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function lock(tx: Tx, key: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
}

/** Công thức chưa xóa đang giữ link này (của bất kỳ ai). Khóa theo link để hai lần lưu đồng thời không cùng lọt. */
async function findByLink(tx: Tx, sourceKey: string, exceptId?: string) {
  await lock(tx, `recipe-link:${sourceKey}`);
  const [row] = await tx
    .select({ id: mealRecipes.id, name: mealRecipes.name })
    .from(mealRecipes)
    .where(
      and(
        eq(mealRecipes.sourceKey, sourceKey),
        isNull(mealRecipes.deletedAt),
        exceptId ? ne(mealRecipes.id, exceptId) : undefined,
      ),
    );
  return row;
}

/** Cột dùng chung cho tạo và sửa. */
function columns(data: Omit<z.output<typeof updateRecipeSchema>, "id">) {
  const link = data.sourceUrl ? normalizeSourceUrl(data.sourceUrl) : null;
  return {
    name: data.name,
    searchName: toRecipeSearchKey(data.name),
    servings: data.servings,
    dishType: data.dishType,
    ingredients: data.ingredients,
    steps: data.steps,
    totalMinutes: data.totalMinutes,
    activeMinutes: data.activeMinutes,
    effort: data.effort,
    keeps: data.keeps,
    tags: data.tags,
    sourceUrl: link?.url ?? null,
    sourceKey: link?.key ?? null,
  };
}

function inputError(issues: { message: string }[]) {
  const message = issues[0].message;
  return fail(
    message === "common.errors.invalidId"
      ? t("common.errors.invalidId")
      : message,
  );
}

function revalidateRecipePages() {
  try {
    revalidatePath("/meals");
    // Trang động phải ghi đúng đường dẫn file, gồm cả nhóm route, thì tag mới khớp.
    revalidatePath("/(site)/meals/recipes/[id]", "page");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

/** Tạo Công thức (cũng là đường lưu của "Tạo bản sao"). */
export async function createRecipeAction(
  input: unknown,
): Promise<ActionResult<SaveRecipeData>> {
  return safeAction<SaveRecipeData>(async (user) => {
    const parsed = recipeSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const { copiedFromId, ...data } = parsed.data;
    const values = columns(data);
    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:recipes`);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(mealRecipes)
          .where(
            and(ownedBy(mealRecipes, user.id), isNull(mealRecipes.deletedAt)),
          );
        if (total >= MAX_RECIPES_PER_USER) {
          return fail(t("meals.errors.limitReached"));
        }
        if (values.sourceKey) {
          const duplicate = await findByLink(tx, values.sourceKey);
          if (duplicate) return ok({ saved: false as const, duplicate });
        }
        // Bản gốc không còn thì bản sao vẫn lưu, chỉ không ghi nguồn gốc.
        const [origin] = copiedFromId
          ? await tx
              .select({ id: mealRecipes.id })
              .from(mealRecipes)
              .where(
                and(
                  eq(mealRecipes.id, copiedFromId),
                  isNull(mealRecipes.deletedAt),
                ),
              )
          : [];
        const [created] = await tx
          .insert(mealRecipes)
          .values({
            ...values,
            userId: user.id,
            copiedFromId: origin?.id ?? null,
          })
          .returning({ id: mealRecipes.id });
        return ok({ saved: true as const, id: created.id });
      });
      if (result.ok && result.data.saved) revalidateRecipePages();
      return result;
    } catch {
      return fail(t("meals.toasts.saveFailed"));
    }
  });
}

/** Sửa Công thức do chính người dùng tạo. */
export async function updateRecipeAction(
  input: unknown,
): Promise<ActionResult<SaveRecipeData>> {
  return safeAction<SaveRecipeData>(async (user) => {
    const parsed = updateRecipeSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const { id } = parsed.data;
    const values = columns(parsed.data);
    const mine = and(
      ownedById(mealRecipes, user.id, id),
      isNull(mealRecipes.deletedAt),
    );
    try {
      const result = await db.transaction(async (tx) => {
        // Kiểm quyền trước khi tra link để người khác không dò được gì qua action sửa.
        const [own] = await tx
          .select({ id: mealRecipes.id })
          .from(mealRecipes)
          .where(mine);
        if (!own) return fail(t("common.errors.notFound"));
        if (values.sourceKey) {
          const duplicate = await findByLink(tx, values.sourceKey, id);
          if (duplicate) return ok({ saved: false as const, duplicate });
        }
        const rows = await tx
          .update(mealRecipes)
          .set(values)
          .where(mine)
          .returning({ id: mealRecipes.id });
        if (rows.length === 0) return fail(t("common.errors.notFound"));
        return ok({ saved: true as const, id });
      });
      if (result.ok && result.data.saved) revalidateRecipePages();
      return result;
    } catch {
      return fail(t("meals.toasts.saveFailed"));
    }
  });
}

/** Xóa mềm Công thức của chính người dùng (Hoàn tác được). */
export async function deleteRecipeAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return safeAction<{ id: string }>(async (user) => {
    const parsed = recipeIdSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const rows = await db
      .update(mealRecipes)
      .set({ deletedAt: new Date() })
      .where(
        and(
          ownedById(mealRecipes, user.id, parsed.data.id),
          isNull(mealRecipes.deletedAt),
        ),
      )
      .returning({ id: mealRecipes.id });
    if (rows.length === 0) return fail(t("common.errors.notFound"));
    revalidateRecipePages();
    return ok(rows[0]);
  });
}

/** Hoàn tác xóa. Link đã bị công thức khác dùng thì khôi phục và bỏ link. */
export async function restoreRecipeAction(
  input: unknown,
): Promise<ActionResult<{ id: string; linkRemoved: boolean }>> {
  return safeAction<{ id: string; linkRemoved: boolean }>(async (user) => {
    const parsed = recipeIdSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const { id } = parsed.data;
    const deleted = and(
      ownedById(mealRecipes, user.id, id),
      isNotNull(mealRecipes.deletedAt),
    );
    try {
      const result = await db.transaction(async (tx) => {
        const [row] = await tx
          .select({ sourceKey: mealRecipes.sourceKey })
          .from(mealRecipes)
          .where(deleted)
          .for("update");
        if (!row) return fail(t("common.errors.notFound"));
        const taken = row.sourceKey
          ? Boolean(await findByLink(tx, row.sourceKey, id))
          : false;
        await tx
          .update(mealRecipes)
          .set({
            deletedAt: null,
            ...(taken ? { sourceUrl: null, sourceKey: null } : {}),
          })
          .where(deleted);
        return ok({ id, linkRemoved: taken });
      });
      if (result.ok) revalidateRecipePages();
      return result;
    } catch {
      return fail(t("meals.toasts.restoreFailed"));
    }
  });
}

/** Kết quả lấy công thức từ link. Mọi nhánh kèm số lượt còn lại; không nhánh nào lưu công thức. */
export type ImportRecipeData = { remaining: number } & (
  | { status: "ok"; draft: RecipeDraft; sourceUrl: string; host: string }
  | { status: "duplicate"; duplicate: { id: string; name: string } }
  | { status: "no_data" | "fetch_failed" | "robots" | "quota" }
);

/** Thời gian chung cho robots.txt, các chặng chuyển hướng và trang. */
const IMPORT_TIMEOUT_MS = 15_000;
const ROBOTS_MAX_BYTES = 500 * 1024;

/** Giữ một lượt trong 24 giờ, trả số lượt còn; hết lượt thì null. Khóa theo người dùng để gọi đồng thời không vượt mốc. */
async function takeImportSlot(userId: string): Promise<number | null> {
  return db.transaction(async (tx) => {
    await lock(tx, `${userId}:recipe-import`);
    const since = sql`now() - interval '24 hours'`;
    await tx
      .delete(mealImportAttempts)
      .where(
        and(
          ownedBy(mealImportAttempts, userId),
          lt(mealImportAttempts.createdAt, since),
        ),
      );
    const [{ used }] = await tx
      .select({ used: count() })
      .from(mealImportAttempts)
      .where(
        and(
          ownedBy(mealImportAttempts, userId),
          gt(mealImportAttempts.createdAt, since),
        ),
      );
    if (used >= MAX_IMPORTS_PER_DAY) return null;
    await tx.insert(mealImportAttempts).values({ userId });
    return MAX_IMPORTS_PER_DAY - used - 1;
  });
}

/**
 * robots.txt của một host cho phép `url` không. Không có file (4xx thường) là được;
 * bị từ chối (401, 403, 429), lỗi máy chủ hay không tải được thì không lấy.
 */
async function robotsPermit(
  url: URL,
  signal: AbortSignal,
): Promise<"allow" | "deny" | "unreachable"> {
  const res = await fetchPublicPage(new URL("/robots.txt", url).href, {
    signal,
    maxBytes: ROBOTS_MAX_BYTES,
  });
  if (!res.ok) return "unreachable";
  if (res.status >= 200 && res.status < 300) {
    return robotsAllows(res.body, url.pathname + url.search, RECIPE_BOT_AGENT)
      ? "allow"
      : "deny";
  }
  if ([401, 403, 429].includes(res.status) || res.status >= 500) return "deny";
  return res.status >= 400 ? "allow" : "unreachable";
}

/** Đọc công thức ở một link thành bản nháp để người dùng kiểm tra (Story 5.7, FR-43). */
export async function importRecipeAction(
  input: unknown,
): Promise<ActionResult<ImportRecipeData>> {
  return safeAction<ImportRecipeData>(async (user) => {
    const parsed = importRecipeSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const link = normalizeSourceUrl(parsed.data.url)!;
    try {
      // Link đã có trong thư viện thì khỏi truy cập trang và không tính lượt.
      const [duplicate] = await db
        .select({ id: mealRecipes.id, name: mealRecipes.name })
        .from(mealRecipes)
        .where(
          and(
            eq(mealRecipes.sourceKey, link.key),
            isNull(mealRecipes.deletedAt),
          ),
        );
      if (duplicate) {
        return ok({
          status: "duplicate" as const,
          duplicate,
          remaining: await getImportQuota(user.id),
        });
      }
      const remaining = await takeImportSlot(user.id);
      if (remaining === null) {
        return ok({ status: "quota" as const, remaining: 0 });
      }
      const signal = AbortSignal.timeout(IMPORT_TIMEOUT_MS);
      let robots = "allow" as Awaited<ReturnType<typeof robotsPermit>>;
      const page = await fetchPublicPage(link.url, {
        signal,
        allow: async (url) => {
          robots = await robotsPermit(url, signal);
          return robots === "allow";
        },
      });
      if (!page.ok) {
        const refused = page.reason === "denied" && robots === "deny";
        return ok({
          status: refused ? ("robots" as const) : ("fetch_failed" as const),
          remaining,
        });
      }
      if (page.status < 200 || page.status >= 300) {
        return ok({ status: "fetch_failed" as const, remaining });
      }
      const draft = findRecipeJsonLd(page.body);
      if (!draft) return ok({ status: "no_data" as const, remaining });
      return ok({
        status: "ok" as const,
        draft,
        // Giữ link người dùng dán, không phải địa chỉ sau chuyển hướng.
        sourceUrl: link.url,
        host: new URL(link.url).hostname.replace(/^www\./, ""),
        remaining,
      });
    } catch {
      return fail(t("meals.import.errors.failed"));
    }
  });
}

function revalidateHealthPage() {
  try {
    revalidatePath("/meals/health");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

/** Lưu hồ sơ sức khỏe cho người đăng nhập; máy chủ tự tính lại khi ở chế độ App tính. */
export async function saveHealthProfileAction(
  input: unknown,
): Promise<ActionResult<HealthProfileRecord>> {
  return safeAction<HealthProfileRecord>(async (user) => {
    const now = new Date();
    const parsed = healthProfileSchema(now).safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);

    let values: {
      birthYear: number | null;
      sex: HealthSex | null;
      heightCm: number | null;
      weightKg: number | null;
      activityLevel: ActivityLevel | null;
      targetKcal: number;
      targetSource: TargetSource;
      updatedAt: Date;
    };

    if (parsed.data.mode === "computed") {
      const targetKcal = computeTargetKcal(parsed.data, now);
      if (targetKcal === null) {
        return fail(t("meals.health.errors.birthYear"));
      }
      values = {
        birthYear: parsed.data.birthYear,
        sex: parsed.data.sex,
        heightCm: parsed.data.heightCm,
        weightKg: parsed.data.weightKg,
        activityLevel: parsed.data.activityLevel,
        targetKcal,
        targetSource: "computed",
        updatedAt: now,
      };
    } else {
      values = {
        birthYear: null,
        sex: null,
        heightCm: null,
        weightKg: null,
        activityLevel: null,
        targetKcal: parsed.data.targetKcal,
        targetSource: "manual",
        updatedAt: now,
      };
    }

    const [row] = await db
      .insert(mealHealthProfiles)
      .values({ userId: user.id, ...values })
      .onConflictDoUpdate({
        target: mealHealthProfiles.userId,
        set: values,
      })
      .returning({
        targetKcal: mealHealthProfiles.targetKcal,
        targetSource: mealHealthProfiles.targetSource,
        birthYear: mealHealthProfiles.birthYear,
        sex: mealHealthProfiles.sex,
        heightCm: mealHealthProfiles.heightCm,
        weightKg: mealHealthProfiles.weightKg,
        activityLevel: mealHealthProfiles.activityLevel,
        updatedAt: mealHealthProfiles.updatedAt,
      });

    revalidateHealthPage();
    return ok({
      targetKcal: row.targetKcal,
      targetSource: row.targetSource as TargetSource,
      birthYear: row.birthYear,
      sex: (row.sex as HealthSex | null) ?? null,
      heightCm: row.heightCm,
      weightKg: row.weightKg,
      activityLevel: (row.activityLevel as ActivityLevel | null) ?? null,
      updatedAt: row.updatedAt.toISOString(),
    });
  });
}

/** Xóa hẳn hồ sơ sức khỏe của người đăng nhập. */
export async function deleteHealthProfileAction(): Promise<
  ActionResult<{ deleted: boolean }>
> {
  return safeAction<{ deleted: boolean }>(async (user) => {
    const rows = await db
      .delete(mealHealthProfiles)
      .where(ownedBy(mealHealthProfiles, user.id))
      .returning({ targetKcal: mealHealthProfiles.targetKcal });
    revalidateHealthPage();
    return ok({ deleted: rows.length > 0 });
  });
}

/** Giữ một lượt hỏi AI (khóa theo người dùng để gọi đồng thời không vượt mốc); null khi đã hết. */
async function takeAiSlot(
  userId: string,
  kind: "suggest" | "plan" = "suggest",
): Promise<number | null> {
  return db.transaction(async (tx) => {
    await lock(tx, `${userId}:ai-suggest`);
    const since = sql`now() - interval '24 hours'`;
    await tx
      .delete(mealAiAttempts)
      .where(
        and(
          ownedBy(mealAiAttempts, userId),
          lt(mealAiAttempts.createdAt, since),
        ),
      );
    const [{ used }] = await tx
      .select({ used: count() })
      .from(mealAiAttempts)
      .where(
        and(
          ownedBy(mealAiAttempts, userId),
          gt(mealAiAttempts.createdAt, since),
        ),
      );
    if (used >= MAX_AI_ASKS_PER_DAY) return null;
    await tx.insert(mealAiAttempts).values({ userId, kind });
    return MAX_AI_ASKS_PER_DAY - used - 1;
  });
}

/**
 * Hỏi AI gợi ý tên món (Story 5.10, FR-46): chỉ gửi mục tiêu và nguyên liệu, tối đa 10 lượt mỗi 24 giờ.
 * Thiếu khóa thì không trừ lượt; hết lượt thì không gọi AI; còn lại trừ lượt trước khi gọi (kể cả khi AI lỗi).
 */
export async function suggestDishesAction(
  input: unknown,
): Promise<ActionResult<SuggestData>> {
  return safeAction<SuggestData>(async (user) => {
    const parsed = suggestInputSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    try {
      if (!isAiEnabled()) return ok({ status: "disabled" as const });
      const remaining = await takeAiSlot(user.id);
      if (remaining === null) {
        return ok({ status: "quota" as const, remaining: 0 as const });
      }
      const outcome = await suggestDishes(parsed.data);
      switch (outcome.kind) {
        case "ok":
          return ok({
            status: "ok" as const,
            dishes: outcome.dishes,
            remaining,
          });
        case "none":
          return ok({ status: "none" as const, remaining });
        case "missingKey":
          return ok({ status: "disabled" as const });
        default:
          return ok({
            status: "error" as const,
            reason: outcome.kind,
            remaining,
          });
      }
    } catch {
      return fail(t("meals.suggest.errors.failed"));
    }
  });
}

function revalidatePlanPage() {
  try {
    revalidatePath("/meals/plan");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

function checkWeekBounds(weekStart: string): string | null {
  const today = toLocalDate(new Date());
  const currentMonday = startOfWeek(today);
  const normalized = startOfWeek(weekStart);
  if (normalized < currentMonday) {
    return t("meals.plan.errors.pastWeek");
  }
  const maxMonday = addDays(currentMonday, PLAN_WEEKS_AHEAD_MAX * 7);
  if (normalized > maxMonday) {
    return t("meals.plan.errors.tooFarAhead");
  }
  return null;
}

function isDateInWeek(date: string, weekStart: string): boolean {
  return date >= weekStart && date <= addDays(weekStart, 6);
}

async function markDraftIfApproved(tx: Tx, planId: string, status: string) {
  if (status !== "approved") return false;
  await tx
    .update(mealPlans)
    .set({ status: "draft", updatedAt: new Date() })
    .where(eq(mealPlans.id, planId));
  return true;
}

export type CreatePlanData = {
  planId: string;
  missingCount: number;
};

/** Lập bản nháp Thực đơn tuần (hoặc ghi đè khi `overwrite: true`). Khóa theo `(user, week)` để chống lập đồng thời. */
export async function createPlanAction(
  input: unknown,
): Promise<ActionResult<CreatePlanData>> {
  return safeAction<CreatePlanData>(async (user) => {
    const parsed = createPlanSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    const boundError = checkWeekBounds(data.weekStart);
    if (boundError) return fail(boundError);

    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:plan:${data.weekStart}`);
        const [existing] = await tx
          .select({ id: mealPlans.id })
          .from(mealPlans)
          .where(
            and(
              ownedBy(mealPlans, user.id),
              eq(mealPlans.weekStart, data.weekStart),
            ),
          );
        if (existing && !data.overwrite) {
          return fail(t("meals.plan.errors.alreadyExists"));
        }

        const recipes = await tx
          .select({
            id: mealRecipes.id,
            dishType: mealRecipes.dishType,
            effort: mealRecipes.effort,
            keeps: mealRecipes.keeps,
          })
          .from(mealRecipes)
          .where(isNull(mealRecipes.deletedAt));

        if (recipes.length === 0) {
          return fail(t("meals.plan.errors.noRecipes"));
        }

        const seed = data.seed ?? Math.floor(Math.random() * 2_000_000_000);
        const planned = planWeek(
          recipes.map((r) => ({
            id: r.id,
            dishType: r.dishType as DishType,
            effort: r.effort as Effort,
            keeps: r.keeps as Keeps,
          })),
          {
            weekStart: data.weekStart,
            mode: data.mode,
            weekendComplex: data.weekendComplex,
            people: data.people,
            busyDays: data.busyDays,
            defaultTemplate: data.defaultTemplate,
            slotTemplates: data.slotTemplates as Record<
              `${string}:${"lunch" | "dinner"}`,
              "full" | "single"
            >,
          },
          seed,
        );

        let planId: string;
        if (existing) {
          planId = existing.id;
          await tx
            .update(mealPlans)
            .set({
              mode: data.mode,
              weekendComplex: data.weekendComplex,
              people: data.people,
              busyDays: data.busyDays,
              status: "draft",
              updatedAt: new Date(),
            })
            .where(ownedById(mealPlans, user.id, existing.id));
          await tx
            .delete(mealPlanItems)
            .where(
              and(
                ownedBy(mealPlanItems, user.id),
                eq(mealPlanItems.planId, existing.id),
              ),
            );
        } else {
          const [created] = await tx
            .insert(mealPlans)
            .values({
              userId: user.id,
              weekStart: data.weekStart,
              mode: data.mode,
              weekendComplex: data.weekendComplex,
              people: data.people,
              busyDays: data.busyDays,
              status: "draft",
            })
            .returning({ id: mealPlans.id });
          planId = created.id;
        }

        if (planned.items.length > 0) {
          await tx.insert(mealPlanItems).values(
            planned.items.map((item) => ({
              userId: user.id,
              planId,
              date: item.date,
              slot: item.slot,
              recipeId: item.recipeId,
              servings: item.servings,
              cookGroup: item.cookGroup,
              position: item.position,
            })),
          );
        }

        return ok({
          planId,
          missingCount: planned.missingSlots.length,
        });
      });

      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Cập nhật tùy chọn (phương án, số người, cuối tuần, ngày bận) của một Thực đơn tuần. */
export async function savePlanOptionsAction(
  input: unknown,
): Promise<ActionResult<{ planId: string; revertedToDraft: boolean }>> {
  return safeAction(async (user) => {
    const parsed = savePlanOptionsSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        const [plan] = await tx
          .select({
            id: mealPlans.id,
            weekStart: mealPlans.weekStart,
            status: mealPlans.status,
          })
          .from(mealPlans)
          .where(ownedById(mealPlans, user.id, data.planId));
        if (!plan) return fail(t("common.errors.notFound"));
        const boundError = checkWeekBounds(plan.weekStart);
        if (boundError) return fail(boundError);

        const revertedToDraft = plan.status === "approved";
        await tx
          .update(mealPlans)
          .set({
            mode: data.mode,
            weekendComplex: data.weekendComplex,
            people: data.people,
            busyDays: data.busyDays,
            status: revertedToDraft ? "draft" : plan.status,
            updatedAt: new Date(),
          })
          .where(ownedById(mealPlans, user.id, plan.id));
        return ok({ planId: plan.id, revertedToDraft });
      });
      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Thêm một món (từ công thức chưa xóa) vào một bữa trong Thực đơn tuần; cũng dùng để Hoàn tác bỏ món. */
export async function addPlanItemAction(
  input: unknown,
): Promise<ActionResult<{ id: string; revertedToDraft: boolean }>> {
  return safeAction(async (user) => {
    const parsed = addPlanItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        const [plan] = await tx
          .select({
            id: mealPlans.id,
            weekStart: mealPlans.weekStart,
            people: mealPlans.people,
            status: mealPlans.status,
          })
          .from(mealPlans)
          .where(ownedById(mealPlans, user.id, data.planId));
        if (!plan) return fail(t("common.errors.notFound"));
        const boundError = checkWeekBounds(plan.weekStart);
        if (boundError) return fail(boundError);
        if (!isDateInWeek(data.date, plan.weekStart)) {
          return fail(t("meals.plan.errors.dateOutOfWeek"));
        }

        const [recipe] = await tx
          .select({ id: mealRecipes.id })
          .from(mealRecipes)
          .where(
            and(eq(mealRecipes.id, data.recipeId), isNull(mealRecipes.deletedAt)),
          );
        if (!recipe) return fail(t("meals.plan.errors.recipeNotFound"));

        let position = data.position;
        if (position === undefined) {
          const [{ maxPos }] = await tx
            .select({
              maxPos: sql<number>`coalesce(max(${mealPlanItems.position}), -1)`,
            })
            .from(mealPlanItems)
            .where(
              and(
                ownedBy(mealPlanItems, user.id),
                eq(mealPlanItems.planId, plan.id),
                eq(mealPlanItems.date, data.date),
                eq(mealPlanItems.slot, data.slot),
              ),
            );
          position = Number(maxPos) + 1;
        }

        const [inserted] = await tx
          .insert(mealPlanItems)
          .values({
            userId: user.id,
            planId: plan.id,
            date: data.date,
            slot: data.slot,
            recipeId: recipe.id,
            servings: data.servings ?? plan.people,
            cookGroup: data.cookGroup ?? null,
            position,
          })
          .returning({ id: mealPlanItems.id });

        const revertedToDraft = await markDraftIfApproved(
          tx,
          plan.id,
          plan.status,
        );
        return ok({ id: inserted.id, revertedToDraft });
      });
      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Đổi công thức của một món; món dùng chung (cùng `cookGroup` và cùng `recipeId`) đổi cả cặp. */
export async function replacePlanItemAction(
  input: unknown,
): Promise<ActionResult<{ replacedCount: number; revertedToDraft: boolean }>> {
  return safeAction(async (user) => {
    const parsed = replacePlanItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        const [item] = await tx
          .select({
            id: mealPlanItems.id,
            planId: mealPlanItems.planId,
            recipeId: mealPlanItems.recipeId,
            cookGroup: mealPlanItems.cookGroup,
          })
          .from(mealPlanItems)
          .where(ownedById(mealPlanItems, user.id, data.itemId));
        if (!item) return fail(t("common.errors.notFound"));

        const [plan] = await tx
          .select({
            id: mealPlans.id,
            weekStart: mealPlans.weekStart,
            status: mealPlans.status,
          })
          .from(mealPlans)
          .where(ownedById(mealPlans, user.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));
        const boundError = checkWeekBounds(plan.weekStart);
        if (boundError) return fail(boundError);

        const [recipe] = await tx
          .select({ id: mealRecipes.id })
          .from(mealRecipes)
          .where(
            and(eq(mealRecipes.id, data.recipeId), isNull(mealRecipes.deletedAt)),
          );
        if (!recipe) return fail(t("meals.plan.errors.recipeNotFound"));

        const updated = await tx
          .update(mealPlanItems)
          .set({ recipeId: recipe.id })
          .where(
            item.cookGroup !== null
              ? and(
                  ownedBy(mealPlanItems, user.id),
                  eq(mealPlanItems.planId, plan.id),
                  eq(mealPlanItems.cookGroup, item.cookGroup),
                  eq(mealPlanItems.recipeId, item.recipeId),
                )
              : ownedById(mealPlanItems, user.id, item.id),
          )
          .returning({ id: mealPlanItems.id });

        const revertedToDraft = await markDraftIfApproved(
          tx,
          plan.id,
          plan.status,
        );
        return ok({ replacedCount: updated.length, revertedToDraft });
      });
      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

export type RemovedPlanItemSnapshot = {
  planId: string;
  date: string;
  slot: PlanSlot;
  recipeId: string;
  servings: number;
  cookGroup: string | null;
  position: number;
};

/** Bỏ một món khỏi bữa (món dùng chung bỏ cả cặp) và trả dữ liệu để Hoàn tác trong 6 giây. */
export async function removePlanItemAction(
  input: unknown,
): Promise<
  ActionResult<{
    removed: RemovedPlanItemSnapshot[];
    revertedToDraft: boolean;
  }>
> {
  return safeAction(async (user) => {
    const parsed = removePlanItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        const [item] = await tx
          .select({
            id: mealPlanItems.id,
            planId: mealPlanItems.planId,
            recipeId: mealPlanItems.recipeId,
            cookGroup: mealPlanItems.cookGroup,
          })
          .from(mealPlanItems)
          .where(ownedById(mealPlanItems, user.id, data.itemId));
        if (!item) return fail(t("common.errors.notFound"));

        const [plan] = await tx
          .select({
            id: mealPlans.id,
            weekStart: mealPlans.weekStart,
            status: mealPlans.status,
          })
          .from(mealPlans)
          .where(ownedById(mealPlans, user.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));
        const boundError = checkWeekBounds(plan.weekStart);
        if (boundError) return fail(boundError);

        const deleted = await tx
          .delete(mealPlanItems)
          .where(
            item.cookGroup !== null
              ? and(
                  ownedBy(mealPlanItems, user.id),
                  eq(mealPlanItems.planId, plan.id),
                  eq(mealPlanItems.cookGroup, item.cookGroup),
                  eq(mealPlanItems.recipeId, item.recipeId),
                )
              : ownedById(mealPlanItems, user.id, item.id),
          )
          .returning({
            planId: mealPlanItems.planId,
            date: mealPlanItems.date,
            slot: mealPlanItems.slot,
            recipeId: mealPlanItems.recipeId,
            servings: mealPlanItems.servings,
            cookGroup: mealPlanItems.cookGroup,
            position: mealPlanItems.position,
          });

        const revertedToDraft = await markDraftIfApproved(
          tx,
          plan.id,
          plan.status,
        );
        return ok({
          removed: deleted.map((d) => ({
            ...d,
            slot: d.slot as PlanSlot,
          })),
          revertedToDraft,
        });
      });
      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Chuyển món sang ngày/bữa khác trong cùng tuần; chặn món dùng chung (`cookGroup !== null`). */
export async function movePlanItemAction(
  input: unknown,
): Promise<ActionResult<{ id: string; revertedToDraft: boolean }>> {
  return safeAction(async (user) => {
    const parsed = movePlanItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        const [item] = await tx
          .select({
            id: mealPlanItems.id,
            planId: mealPlanItems.planId,
            cookGroup: mealPlanItems.cookGroup,
          })
          .from(mealPlanItems)
          .where(ownedById(mealPlanItems, user.id, data.itemId));
        if (!item) return fail(t("common.errors.notFound"));
        if (item.cookGroup !== null) {
          return fail(t("meals.plan.errors.sharedCannotMove"));
        }

        const [plan] = await tx
          .select({
            id: mealPlans.id,
            weekStart: mealPlans.weekStart,
            status: mealPlans.status,
          })
          .from(mealPlans)
          .where(ownedById(mealPlans, user.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));
        const boundError = checkWeekBounds(plan.weekStart);
        if (boundError) return fail(boundError);
        if (!isDateInWeek(data.targetDate, plan.weekStart)) {
          return fail(t("meals.plan.errors.dateOutOfWeek"));
        }

        const [{ maxPos }] = await tx
          .select({
            maxPos: sql<number>`coalesce(max(${mealPlanItems.position}), -1)`,
          })
          .from(mealPlanItems)
          .where(
            and(
              ownedBy(mealPlanItems, user.id),
              eq(mealPlanItems.planId, plan.id),
              eq(mealPlanItems.date, data.targetDate),
              eq(mealPlanItems.slot, data.targetSlot),
            ),
          );

        await tx
          .update(mealPlanItems)
          .set({
            date: data.targetDate,
            slot: data.targetSlot,
            position: Number(maxPos) + 1,
          })
          .where(ownedById(mealPlanItems, user.id, item.id));

        const revertedToDraft = await markDraftIfApproved(
          tx,
          plan.id,
          plan.status,
        );
        return ok({ id: item.id, revertedToDraft });
      });
      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Đổi số suất (1–100) cho một món; món dùng chung cập nhật cả cặp. */
export async function setPlanServingsAction(
  input: unknown,
): Promise<ActionResult<{ updatedCount: number; revertedToDraft: boolean }>> {
  return safeAction(async (user) => {
    const parsed = setPlanServingsSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        const [item] = await tx
          .select({
            id: mealPlanItems.id,
            planId: mealPlanItems.planId,
            recipeId: mealPlanItems.recipeId,
            cookGroup: mealPlanItems.cookGroup,
          })
          .from(mealPlanItems)
          .where(ownedById(mealPlanItems, user.id, data.itemId));
        if (!item) return fail(t("common.errors.notFound"));

        const [plan] = await tx
          .select({
            id: mealPlans.id,
            weekStart: mealPlans.weekStart,
            status: mealPlans.status,
          })
          .from(mealPlans)
          .where(ownedById(mealPlans, user.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));
        const boundError = checkWeekBounds(plan.weekStart);
        if (boundError) return fail(boundError);

        const updated = await tx
          .update(mealPlanItems)
          .set({ servings: data.servings })
          .where(
            item.cookGroup !== null
              ? and(
                  ownedBy(mealPlanItems, user.id),
                  eq(mealPlanItems.planId, plan.id),
                  eq(mealPlanItems.cookGroup, item.cookGroup),
                  eq(mealPlanItems.recipeId, item.recipeId),
                )
              : ownedById(mealPlanItems, user.id, item.id),
          )
          .returning({ id: mealPlanItems.id });

        const revertedToDraft = await markDraftIfApproved(
          tx,
          plan.id,
          plan.status,
        );
        return ok({ updatedCount: updated.length, revertedToDraft });
      });
      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Duyệt thực đơn (`approved`) hoặc đưa về bản nháp (`draft`). */
export async function setPlanStatusAction(
  input: unknown,
): Promise<ActionResult<{ planId: string; status: PlanStatus }>> {
  return safeAction(async (user) => {
    const parsed = setPlanStatusSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const [plan] = await db
        .select({ id: mealPlans.id, weekStart: mealPlans.weekStart })
        .from(mealPlans)
        .where(ownedById(mealPlans, user.id, data.planId));
      if (!plan) return fail(t("common.errors.notFound"));
      const boundError = checkWeekBounds(plan.weekStart);
      if (boundError) return fail(boundError);

      await db
        .update(mealPlans)
        .set({ status: data.status, updatedAt: new Date() })
        .where(ownedById(mealPlans, user.id, plan.id));
      revalidatePlanPage();
      return ok({ planId: plan.id, status: data.status });
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Xóa toàn bộ Thực đơn tuần của chính người dùng. */
export async function deletePlanAction(
  input: unknown,
): Promise<ActionResult<{ planId: string }>> {
  return safeAction(async (user) => {
    const parsed = deletePlanSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const [plan] = await db
        .select({ id: mealPlans.id, weekStart: mealPlans.weekStart })
        .from(mealPlans)
        .where(ownedById(mealPlans, user.id, data.planId));
      if (!plan) return fail(t("common.errors.notFound"));
      const boundError = checkWeekBounds(plan.weekStart);
      if (boundError) return fail(boundError);

      await db
        .delete(mealPlans)
        .where(ownedById(mealPlans, user.id, plan.id));
      revalidatePlanPage();
      return ok({ planId: plan.id });
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

export type DraftPlanData =
  | { status: "disabled" }
  | { status: "quota"; remaining: 0 }
  | {
      status: "error";
      reason: "blocked" | "truncated" | "badFormat" | "failed";
      remaining: number;
    }
  | {
      status: "lowQuality";
      validCount: number;
      totalSlots: number;
      droppedSlots: AiDroppedSlot[];
      remaining: number;
    }
  | {
      status: "ok";
      items: PlannedMealItem[];
      droppedSlots: AiDroppedSlot[];
      validCount: number;
      totalSlots: number;
      remaining: number;
    };

/**
 * Nhờ AI lập bản nháp Thực đơn tuần (Story 5.11, FR-47): chỉ trả bản xem trước, chưa lưu vào DB.
 * Dùng chung bộ đếm 10 lượt/24 giờ với Story 5.10 (`kind = "plan"`). Thiếu khóa không trừ lượt.
 */
export async function draftPlanAction(
  input: unknown,
): Promise<ActionResult<DraftPlanData>> {
  return safeAction<DraftPlanData>(async (user) => {
    const parsed = draftPlanSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    const boundError = checkWeekBounds(data.weekStart);
    if (boundError) return fail(boundError);

    try {
      if (!isAiEnabled()) return ok({ status: "disabled" as const });

      const recipes = await db
        .select({
          id: mealRecipes.id,
          name: mealRecipes.name,
          dishType: mealRecipes.dishType,
          effort: mealRecipes.effort,
          keeps: mealRecipes.keeps,
          tags: mealRecipes.tags,
          totalMinutes: mealRecipes.totalMinutes,
          activeMinutes: mealRecipes.activeMinutes,
        })
        .from(mealRecipes)
        .where(
          and(
            inArray(mealRecipes.id, data.recipeIds),
            isNull(mealRecipes.deletedAt),
          ),
        );

      if (recipes.length < AI_PLAN_MIN_RECIPES) {
        return fail(t("meals.plan.ai.errors.minRecipes"));
      }

      const remaining = await takeAiSlot(user.id, "plan");
      if (remaining === null) {
        return ok({ status: "quota" as const, remaining: 0 as const });
      }

      const skeleton = buildPlanSkeleton({
        weekStart: data.weekStart,
        mode: data.mode,
        weekendComplex: data.weekendComplex,
        people: data.people,
        busyDays: data.busyDays,
        defaultTemplate: data.defaultTemplate,
      });

      const summaries = recipes.map((r) => ({
        id: r.id,
        name: r.name,
        dishType: r.dishType as DishType,
        effort: r.effort as Effort,
        keeps: r.keeps as Keeps,
        tags: r.tags,
        totalMinutes: r.totalMinutes,
        activeMinutes: r.activeMinutes,
      }));

      const outcome = await draftPlan(skeleton, summaries);
      if (outcome.kind === "missingKey") {
        return ok({ status: "disabled" as const });
      }
      if (outcome.kind !== "ok") {
        return ok({
          status: "error" as const,
          reason: outcome.kind,
          remaining,
        });
      }

      const validation = validateAiPlan(skeleton, summaries, outcome.slots);
      if (validation.validRatio < AI_PLAN_MIN_VALID_RATIO) {
        return ok({
          status: "lowQuality" as const,
          validCount: validation.validCount,
          totalSlots: validation.totalSlots,
          droppedSlots: validation.droppedSlots,
          remaining,
        });
      }

      return ok({
        status: "ok" as const,
        items: validation.items,
        droppedSlots: validation.droppedSlots,
        validCount: validation.validCount,
        totalSlots: validation.totalSlots,
        remaining,
      });
    } catch {
      return fail(t("meals.plan.ai.errors.failed"));
    }
  });
}

export type PlanUndoSnapshot = {
  weekStart: string;
  previousPlan: {
    mode: PlanMode;
    weekendComplex: boolean;
    people: number;
    busyDays: number[];
    status: PlanStatus;
  } | null;
  previousItems: {
    date: string;
    slot: PlanSlot;
    recipeId: string;
    servings: number;
    cookGroup: string | null;
    position: number;
  }[];
};

export type ApplyAiDraftData = {
  planId: string;
  appliedCount: number;
  droppedDeletedCount: number;
  snapshot: PlanUndoSnapshot;
};

/**
 * Áp dụng bản nháp AI vào tuần (trong transaction có khóa tuần):
 * kiểm lại Công thức chưa xóa (bỏ món đã xóa, báo số lượng), đưa tuần về `draft`, trả snapshot Hoàn tác 6 giây.
 */
export async function applyAiDraftAction(
  input: unknown,
): Promise<ActionResult<ApplyAiDraftData>> {
  return safeAction<ApplyAiDraftData>(async (user) => {
    const parsed = applyAiDraftSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    const boundError = checkWeekBounds(data.weekStart);
    if (boundError) return fail(boundError);

    for (const item of data.items) {
      if (!isDateInWeek(item.date, data.weekStart)) {
        return fail(t("meals.plan.errors.dateOutOfWeek"));
      }
    }

    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:plan:${data.weekStart}`);
        const [existing] = await tx
          .select({
            id: mealPlans.id,
            mode: mealPlans.mode,
            weekendComplex: mealPlans.weekendComplex,
            people: mealPlans.people,
            busyDays: mealPlans.busyDays,
            status: mealPlans.status,
          })
          .from(mealPlans)
          .where(
            and(
              ownedBy(mealPlans, user.id),
              eq(mealPlans.weekStart, data.weekStart),
            ),
          );

        const prevItems = existing
          ? await tx
              .select({
                date: mealPlanItems.date,
                slot: mealPlanItems.slot,
                recipeId: mealPlanItems.recipeId,
                servings: mealPlanItems.servings,
                cookGroup: mealPlanItems.cookGroup,
                position: mealPlanItems.position,
              })
              .from(mealPlanItems)
              .where(
                and(
                  ownedBy(mealPlanItems, user.id),
                  eq(mealPlanItems.planId, existing.id),
                ),
              )
          : [];

        if (existing && prevItems.length > 0 && !data.overwrite) {
          return fail(t("meals.plan.errors.alreadyExists"));
        }

        // Kiểm lại các công thức còn tồn tại (chưa bị xóa mềm) trước khi ghi.
        const uniqueRecipeIds = [...new Set(data.items.map((i) => i.recipeId))];
        const aliveRows =
          uniqueRecipeIds.length > 0
            ? await tx
                .select({ id: mealRecipes.id })
                .from(mealRecipes)
                .where(
                  and(
                    inArray(mealRecipes.id, uniqueRecipeIds),
                    isNull(mealRecipes.deletedAt),
                  ),
                )
            : [];
        const aliveSet = new Set(aliveRows.map((r) => r.id));
        const surviving = data.items.filter((i) => aliveSet.has(i.recipeId));
        const droppedDeletedCount = data.items.length - surviving.length;

        let planId: string;
        if (existing) {
          planId = existing.id;
          await tx
            .update(mealPlans)
            .set({
              mode: data.mode,
              weekendComplex: data.weekendComplex,
              people: data.people,
              busyDays: data.busyDays,
              status: "draft",
              updatedAt: new Date(),
            })
            .where(ownedById(mealPlans, user.id, existing.id));
          await tx
            .delete(mealPlanItems)
            .where(
              and(
                ownedBy(mealPlanItems, user.id),
                eq(mealPlanItems.planId, existing.id),
              ),
            );
        } else {
          const [created] = await tx
            .insert(mealPlans)
            .values({
              userId: user.id,
              weekStart: data.weekStart,
              mode: data.mode,
              weekendComplex: data.weekendComplex,
              people: data.people,
              busyDays: data.busyDays,
              status: "draft",
            })
            .returning({ id: mealPlans.id });
          planId = created.id;
        }

        if (surviving.length > 0) {
          await tx.insert(mealPlanItems).values(
            surviving.map((item) => ({
              userId: user.id,
              planId,
              date: item.date,
              slot: item.slot,
              recipeId: item.recipeId,
              servings: item.servings,
              cookGroup: item.cookGroup,
              position: item.position,
            })),
          );
        }

        const snapshot: PlanUndoSnapshot = {
          weekStart: data.weekStart,
          previousPlan: existing
            ? {
                mode: existing.mode as PlanMode,
                weekendComplex: existing.weekendComplex,
                people: existing.people,
                busyDays: [...existing.busyDays],
                status: existing.status as PlanStatus,
              }
            : null,
          previousItems: prevItems.map((i) => ({
            ...i,
            slot: i.slot as PlanSlot,
          })),
        };

        return ok({
          planId,
          appliedCount: surviving.length,
          droppedDeletedCount,
          snapshot,
        });
      });

      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Hoàn tác sau khi Áp dụng nháp AI: khôi phục thực đơn và các món cũ (bỏ qua công thức đã xóa). */
export async function restorePlanItemsAction(
  input: unknown,
): Promise<ActionResult<{ restoredCount: number }>> {
  return safeAction<{ restoredCount: number }>(async (user) => {
    const parsed = restorePlanItemsSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    const boundError = checkWeekBounds(data.weekStart);
    if (boundError) return fail(boundError);

    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:plan:${data.weekStart}`);
        const [existing] = await tx
          .select({ id: mealPlans.id })
          .from(mealPlans)
          .where(
            and(
              ownedBy(mealPlans, user.id),
              eq(mealPlans.weekStart, data.weekStart),
            ),
          );

        if (data.previousPlan === null) {
          if (existing) {
            await tx
              .delete(mealPlans)
              .where(ownedById(mealPlans, user.id, existing.id));
          }
          return ok({ restoredCount: 0 });
        }

        let planId: string;
        if (existing) {
          planId = existing.id;
          await tx
            .update(mealPlans)
            .set({
              mode: data.previousPlan.mode,
              weekendComplex: data.previousPlan.weekendComplex,
              people: data.previousPlan.people,
              busyDays: data.previousPlan.busyDays,
              status: data.previousPlan.status,
              updatedAt: new Date(),
            })
            .where(ownedById(mealPlans, user.id, existing.id));
          await tx
            .delete(mealPlanItems)
            .where(
              and(
                ownedBy(mealPlanItems, user.id),
                eq(mealPlanItems.planId, existing.id),
              ),
            );
        } else {
          const [created] = await tx
            .insert(mealPlans)
            .values({
              userId: user.id,
              weekStart: data.weekStart,
              mode: data.previousPlan.mode,
              weekendComplex: data.previousPlan.weekendComplex,
              people: data.previousPlan.people,
              busyDays: data.previousPlan.busyDays,
              status: data.previousPlan.status,
            })
            .returning({ id: mealPlans.id });
          planId = created.id;
        }

        const uniqueIds = [
          ...new Set(data.previousItems.map((i) => i.recipeId)),
        ];
        const aliveRows =
          uniqueIds.length > 0
            ? await tx
                .select({ id: mealRecipes.id })
                .from(mealRecipes)
                .where(
                  and(
                    inArray(mealRecipes.id, uniqueIds),
                    isNull(mealRecipes.deletedAt),
                  ),
                )
            : [];
        const aliveSet = new Set(aliveRows.map((r) => r.id));
        const toRestore = data.previousItems.filter(
          (i) => aliveSet.has(i.recipeId) && isDateInWeek(i.date, data.weekStart),
        );

        if (toRestore.length > 0) {
          await tx.insert(mealPlanItems).values(
            toRestore.map((item) => ({
              userId: user.id,
              planId,
              date: item.date,
              slot: item.slot,
              recipeId: item.recipeId,
              servings: item.servings,
              cookGroup: item.cookGroup,
              position: item.position,
            })),
          );
        }

        return ok({ restoredCount: toRestore.length });
      });

      if (result.ok) revalidatePlanPage();
      return result;
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

function revalidateShoppingPages() {
  try {
    revalidatePath("/meals/shopping");
    revalidatePath("/(site)/meals/shopping/[id]", "page");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

function defaultShoppingListName(dateFrom: string, dateTo: string): string {
  const [, m1, d1] = dateFrom.split("-").map(Number);
  const [, m2, d2] = dateTo.split("-").map(Number);
  if (dateFrom === dateTo) return `${d1}/${m1}`;
  return `${d1}/${m1} – ${d2}/${m2}`;
}

export type CreateShoppingListData = {
  listId: string;
  itemCount: number;
  deletedMealCount: number;
  unapprovedMealCount: number;
};

/** Tạo Danh sách đi chợ từ các bữa thuộc tuần ĐÃ DUYỆT trong khoảng ngày (tối đa 14 ngày, tối đa 10 danh sách). */
export async function createShoppingListAction(
  input: unknown,
): Promise<ActionResult<CreateShoppingListData>> {
  return safeAction<CreateShoppingListData>(async (user) => {
    const parsed = createShoppingListSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      const { planItems, recipesById, unapprovedMealCount } =
        await listApprovedPlanItemsInRange(user.id, data.dateFrom, data.dateTo);
      if (planItems.length === 0) {
        return fail(t("meals.shopping.errors.noApprovedMeals"));
      }

      const { items, deletedMealCount } = buildShoppingItems(
        planItems,
        recipesById,
      );

      const listName =
        data.name || defaultShoppingListName(data.dateFrom, data.dateTo);

      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:shopping-lists`);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(mealShoppingLists)
          .where(ownedBy(mealShoppingLists, user.id));
        if (total >= SHOPPING_MAX_LISTS) {
          return fail(t("meals.shopping.errors.limitReached"));
        }

        const [created] = await tx
          .insert(mealShoppingLists)
          .values({
            userId: user.id,
            name: listName,
            dateFrom: data.dateFrom,
            dateTo: data.dateTo,
          })
          .returning({ id: mealShoppingLists.id });

        if (items.length > 0) {
          await tx.insert(mealShoppingItems).values(
            items.map((item, idx) => ({
              userId: user.id,
              listId: created.id,
              name: item.name,
              nameKey: item.nameKey,
              qty: item.qty,
              unit: item.unit,
              group: item.group,
              source: "auto",
              bought: false,
              boughtQty: null,
              position: idx,
            })),
          );
        }

        return ok({
          listId: created.id,
          itemCount: items.length,
          deletedMealCount,
          unapprovedMealCount,
        });
      });

      if (result.ok) revalidateShoppingPages();
      return result;
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

export type RefreshShoppingListData = {
  insertedCount: number;
  updatedCount: number;
  removedCount: number;
  staleItems: { id: string; name: string }[];
  deletedMealCount: number;
  unapprovedMealCount: number;
};

/** Cập nhật Danh sách đi chợ từ Thực đơn đã duyệt: giữ mục tay & đã mua, tính phần còn thiếu, hỏi trước khi xóa dòng thừa. */
export async function refreshShoppingListAction(
  input: unknown,
): Promise<ActionResult<RefreshShoppingListData>> {
  return safeAction<RefreshShoppingListData>(async (user) => {
    const parsed = refreshShoppingListSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      const [list] = await db
        .select({
          id: mealShoppingLists.id,
          dateFrom: mealShoppingLists.dateFrom,
          dateTo: mealShoppingLists.dateTo,
        })
        .from(mealShoppingLists)
        .where(ownedById(mealShoppingLists, user.id, data.listId));
      if (!list) return fail(t("common.errors.notFound"));

      const { planItems, recipesById, unapprovedMealCount } =
        await listApprovedPlanItemsInRange(user.id, list.dateFrom, list.dateTo);
      const { items: fresh, deletedMealCount } = buildShoppingItems(
        planItems,
        recipesById,
      );

      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:shopping-list:${list.id}`);
        const existingRows = await tx
          .select({
            id: mealShoppingItems.id,
            name: mealShoppingItems.name,
            nameKey: mealShoppingItems.nameKey,
            qty: mealShoppingItems.qty,
            unit: mealShoppingItems.unit,
            group: mealShoppingItems.group,
            source: mealShoppingItems.source,
            bought: mealShoppingItems.bought,
            boughtQty: mealShoppingItems.boughtQty,
            position: mealShoppingItems.position,
          })
          .from(mealShoppingItems)
          .where(
            and(
              ownedBy(mealShoppingItems, user.id),
              eq(mealShoppingItems.listId, list.id),
            ),
          );

        const existing = existingRows.map((r) => ({
          ...r,
          group: r.group as ShoppingGroup,
          source: r.source as "auto" | "manual",
        }));

        const diff = diffShoppingItems(existing, fresh);

        for (const upd of diff.toUpdate) {
          await tx
            .update(mealShoppingItems)
            .set({
              qty: upd.qty,
              unit: upd.unit,
              boughtQty: upd.boughtQty,
            })
            .where(ownedById(mealShoppingItems, user.id, upd.id));
        }

        let nextPos =
          existingRows.reduce((m, r) => Math.max(m, r.position), -1) + 1;
        if (diff.toInsert.length > 0) {
          await tx.insert(mealShoppingItems).values(
            diff.toInsert.map((item) => ({
              userId: user.id,
              listId: list.id,
              name: item.name,
              nameKey: item.nameKey,
              qty: item.qty,
              unit: item.unit,
              group: item.group,
              source: "auto",
              bought: false,
              boughtQty: null,
              position: nextPos++,
            })),
          );
        }

        let removedCount = 0;
        if (data.removeStale && diff.staleItems.length > 0) {
          const staleIds = diff.staleItems.map((s) => s.id);
          const deleted = await tx
            .delete(mealShoppingItems)
            .where(
              and(
                ownedBy(mealShoppingItems, user.id),
                inArray(mealShoppingItems.id, staleIds),
              ),
            )
            .returning({ id: mealShoppingItems.id });
          removedCount = deleted.length;
        }

        await tx
          .update(mealShoppingLists)
          .set({ updatedAt: new Date() })
          .where(ownedById(mealShoppingLists, user.id, list.id));

        return ok({
          insertedCount: diff.toInsert.length,
          updatedCount: diff.toUpdate.length,
          removedCount,
          staleItems: data.removeStale
            ? []
            : diff.staleItems.map((s) => ({ id: s.id, name: s.name })),
          deletedMealCount,
          unapprovedMealCount,
        });
      });

      if (result.ok) revalidateShoppingPages();
      return result;
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

/** Đổi tên Danh sách đi chợ của chính người dùng. */
export async function renameShoppingListAction(
  input: unknown,
): Promise<ActionResult<{ listId: string; name: string }>> {
  return safeAction(async (user) => {
    const parsed = renameShoppingListSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const [updated] = await db
        .update(mealShoppingLists)
        .set({ name: data.name, updatedAt: new Date() })
        .where(ownedById(mealShoppingLists, user.id, data.listId))
        .returning({ id: mealShoppingLists.id, name: mealShoppingLists.name });
      if (!updated) return fail(t("common.errors.notFound"));
      revalidateShoppingPages();
      return ok({ listId: updated.id, name: updated.name });
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

export type DeletedShoppingListSnapshot = {
  name: string;
  dateFrom: string;
  dateTo: string;
  items: {
    name: string;
    nameKey: string;
    qty: number | null;
    unit: string;
    group: ShoppingGroup;
    source: "auto" | "manual";
    bought: boolean;
    boughtQty: number | null;
    position: number;
  }[];
};

/** Xóa Danh sách đi chợ và trả snapshot để Hoàn tác trong 6 giây. */
export async function deleteShoppingListAction(
  input: unknown,
): Promise<ActionResult<{ snapshot: DeletedShoppingListSnapshot }>> {
  return safeAction(async (user) => {
    const parsed = deleteShoppingListSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    try {
      const result = await db.transaction(async (tx) => {
        const [list] = await tx
          .select({
            id: mealShoppingLists.id,
            name: mealShoppingLists.name,
            dateFrom: mealShoppingLists.dateFrom,
            dateTo: mealShoppingLists.dateTo,
          })
          .from(mealShoppingLists)
          .where(ownedById(mealShoppingLists, user.id, parsed.data.listId));
        if (!list) return fail(t("common.errors.notFound"));

        const items = await tx
          .select({
            name: mealShoppingItems.name,
            nameKey: mealShoppingItems.nameKey,
            qty: mealShoppingItems.qty,
            unit: mealShoppingItems.unit,
            group: mealShoppingItems.group,
            source: mealShoppingItems.source,
            bought: mealShoppingItems.bought,
            boughtQty: mealShoppingItems.boughtQty,
            position: mealShoppingItems.position,
          })
          .from(mealShoppingItems)
          .where(
            and(
              ownedBy(mealShoppingItems, user.id),
              eq(mealShoppingItems.listId, list.id),
            ),
          );

        await tx
          .delete(mealShoppingLists)
          .where(ownedById(mealShoppingLists, user.id, list.id));

        return ok({
          snapshot: {
            name: list.name,
            dateFrom: list.dateFrom,
            dateTo: list.dateTo,
            items: items.map((i) => ({
              ...i,
              group: i.group as ShoppingGroup,
              source: i.source as "auto" | "manual",
            })),
          },
        });
      });
      if (result.ok) revalidateShoppingPages();
      return result;
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

/** Hoàn tác xóa Danh sách đi chợ từ snapshot. */
export async function restoreShoppingListAction(
  input: unknown,
): Promise<ActionResult<{ listId: string }>> {
  return safeAction(async (user) => {
    const parsed = restoreShoppingListSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:shopping-lists`);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(mealShoppingLists)
          .where(ownedBy(mealShoppingLists, user.id));
        if (total >= SHOPPING_MAX_LISTS) {
          return fail(t("meals.shopping.errors.limitReached"));
        }

        const [created] = await tx
          .insert(mealShoppingLists)
          .values({
            userId: user.id,
            name: data.name,
            dateFrom: data.dateFrom,
            dateTo: data.dateTo,
          })
          .returning({ id: mealShoppingLists.id });

        if (data.items.length > 0) {
          await tx.insert(mealShoppingItems).values(
            data.items.map((item) => ({
              userId: user.id,
              listId: created.id,
              name: item.name,
              nameKey: item.nameKey,
              qty: item.qty,
              unit: item.unit,
              group: item.group,
              source: item.source,
              bought: item.bought,
              boughtQty: item.boughtQty,
              position: item.position,
            })),
          );
        }

        return ok({ listId: created.id });
      });
      if (result.ok) revalidateShoppingPages();
      return result;
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

/** Tick / bỏ tick Đã mua cho một mục đi chợ (lưu `boughtQty` khi đánh dấu đã mua). */
export async function toggleShoppingItemAction(
  input: unknown,
): Promise<ActionResult<{ itemId: string; bought: boolean }>> {
  return safeAction(async (user) => {
    const parsed = toggleShoppingItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const [item] = await db
        .select({
          id: mealShoppingItems.id,
          qty: mealShoppingItems.qty,
        })
        .from(mealShoppingItems)
        .where(ownedById(mealShoppingItems, user.id, data.itemId));
      if (!item) return fail(t("common.errors.notFound"));

      await db
        .update(mealShoppingItems)
        .set({
          bought: data.bought,
          boughtQty: data.bought ? item.qty : null,
        })
        .where(ownedById(mealShoppingItems, user.id, item.id));
      revalidateShoppingPages();
      return ok({ itemId: item.id, bought: data.bought });
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

/** Thêm mục mới (`source = "manual"`) hoặc sửa mục hiện có trong Danh sách đi chợ. */
export async function saveShoppingItemAction(
  input: unknown,
): Promise<ActionResult<{ itemId: string }>> {
  return safeAction(async (user) => {
    const parsed = saveShoppingItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const [list] = await db
        .select({ id: mealShoppingLists.id })
        .from(mealShoppingLists)
        .where(ownedById(mealShoppingLists, user.id, data.listId));
      if (!list) return fail(t("common.errors.notFound"));

      const nameKey = toRecipeSearchKey(data.name);

      if (data.itemId) {
        const [updated] = await db
          .update(mealShoppingItems)
          .set({
            name: data.name,
            nameKey,
            qty: data.qty,
            unit: data.qty === null ? "" : data.unit,
            group: data.group,
          })
          .where(
            and(
              ownedById(mealShoppingItems, user.id, data.itemId),
              eq(mealShoppingItems.listId, list.id),
            ),
          )
          .returning({ id: mealShoppingItems.id });
        if (!updated) return fail(t("common.errors.notFound"));
        revalidateShoppingPages();
        return ok({ itemId: updated.id });
      }

      const [{ maxPos }] = await db
        .select({
          maxPos: sql<number>`coalesce(max(${mealShoppingItems.position}), -1)`,
        })
        .from(mealShoppingItems)
        .where(
          and(
            ownedBy(mealShoppingItems, user.id),
            eq(mealShoppingItems.listId, list.id),
          ),
        );

      const [created] = await db
        .insert(mealShoppingItems)
        .values({
          userId: user.id,
          listId: list.id,
          name: data.name,
          nameKey,
          qty: data.qty,
          unit: data.qty === null ? "" : data.unit,
          group: data.group,
          source: "manual",
          bought: false,
          boughtQty: null,
          position: Number(maxPos) + 1,
        })
        .returning({ id: mealShoppingItems.id });

      revalidateShoppingPages();
      return ok({ itemId: created.id });
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

/** Xóa một mục khỏi Danh sách đi chợ của chính người dùng. */
export async function deleteShoppingItemAction(
  input: unknown,
): Promise<ActionResult<{ itemId: string }>> {
  return safeAction(async (user) => {
    const parsed = deleteShoppingItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    try {
      const [deleted] = await db
        .delete(mealShoppingItems)
        .where(ownedById(mealShoppingItems, user.id, parsed.data.itemId))
        .returning({ id: mealShoppingItems.id });
      if (!deleted) return fail(t("common.errors.notFound"));
      revalidateShoppingPages();
      return ok({ itemId: deleted.id });
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}
