"use server";

import {
  and,
  count,
  eq,
  gt,
  isNotNull,
  isNull,
  lt,
  ne,
  sql,
} from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import {
  mealHealthProfiles,
  mealAiAttempts,
  mealImportAttempts,
  mealRecipes,
} from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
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
  findRecipeJsonLd,
  normalizeSourceUrl,
  type RecipeDraft,
  robotsAllows,
  toRecipeSearchKey,
} from "./logic";
import { getImportQuota } from "./queries";
import { isAiEnabled, suggestDishes } from "./ai";
import {
  MAX_AI_ASKS_PER_DAY,
  type SuggestData,
  suggestInputSchema,
} from "./suggest";
import {
  healthProfileSchema,
  importRecipeSchema,
  MAX_IMPORTS_PER_DAY,
  MAX_RECIPES_PER_USER,
  recipeIdSchema,
  recipeSchema,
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
async function takeAiSlot(userId: string): Promise<number | null> {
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
    await tx.insert(mealAiAttempts).values({ userId });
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
