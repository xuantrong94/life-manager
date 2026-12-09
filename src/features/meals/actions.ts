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
  notInArray,
  sql,
} from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { logAiFailure } from "@/lib/ai-log";
import {
  mealAiAttempts,
  mealHealthProfiles,
  mealImportAttempts,
  mealPlanItems,
  mealPlans,
  mealRecipeImages,
  mealRecipes,
  mealRoomMembers,
  mealRooms,
  mealShoppingItems,
  mealShoppingLists,
} from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { addDays, startOfWeek, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { ownedBy, ownedById } from "@/lib/ownership";
import { fetchPublicPage, RECIPE_BOT_AGENT } from "@/lib/safe-fetch";
import { toSearchKey } from "@/lib/search-key";
import {
  accessPlanById,
  accessPlanItemById,
  accessShoppingItemById,
  accessShoppingListById,
  type MealScope,
  planScope,
  requireRoomOwner,
  RoomAccessError,
} from "./access";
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
  type RecipeStep,
  robotsAllows,
} from "./logic";
import { downloadSignedImages, signImageToken } from "./images";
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
import { getImportQuota, listApprovedPlanItemsInRange } from "./queries";
import { draftPlan, isAiEnabled, suggestDishes } from "./ai";
import {
  buildShoppingItems,
  diffShoppingItems,
  SHOPPING_MAX_LISTS,
  type ShoppingGroup,
} from "./shopping";
import {
  canReleaseClaim,
  canToggleBought,
  generateInviteCode,
  isInviteValid,
  ROOM_INVITE_DAYS,
  ROOM_INVITE_MAX_FAILS_PER_HOUR,
  ROOM_MAX_MEMBERS,
} from "./room";
import {
  MAX_AI_ASKS_PER_DAY,
  type SuggestData,
  suggestInputSchema,
} from "./suggest";
import {
  addPlanItemSchema,
  applyAiDraftSchema,
  claimShoppingItemSchema,
  createInviteSchema,
  createPlanSchema,
  createRoomSchema,
  createShoppingListSchema,
  deletePlanSchema,
  deleteRoomSchema,
  deleteShoppingItemSchema,
  deleteShoppingListSchema,
  draftPlanSchema,
  healthProfileSchema,
  importRecipeSchema,
  joinRoomSchema,
  leaveRoomSchema,
  MAX_IMPORTS_PER_DAY,
  MAX_RECIPES_PER_USER,
  movePlanItemSchema,
  recipeIdSchema,
  recipeSchema,
  refreshShoppingListSchema,
  releaseShoppingItemSchema,
  removeMemberSchema,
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
  transferOwnerSchema,
  updateRecipeSchema,
} from "./schema";

/** Lưu được thì có `id` và số ảnh bỏ qua (nếu có); link nguồn đã có thì trả công thức đang giữ link. */
export type SaveRecipeData =
  | { saved: true; id: string; droppedImages: number }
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

/** Cột cơ bản dùng chung cho tạo và sửa (chưa gồm `steps` và `thumbnailImageId` đã ghép ảnh). */
function columns(data: Omit<z.output<typeof updateRecipeSchema>, "id">) {
  const link = data.sourceUrl ? normalizeSourceUrl(data.sourceUrl) : null;
  return {
    name: data.name,
    searchName: toSearchKey(data.name),
    servings: data.servings,
    dishType: data.dishType,
    ingredients: data.ingredients,
    totalMinutes: data.totalMinutes,
    activeMinutes: data.activeMinutes,
    effort: data.effort,
    keeps: data.keeps,
    tags: data.tags,
    sourceUrl: link?.url ?? null,
    sourceKey: link?.key ?? null,
  };
}

function collectPendingTokens(data: {
  steps: { pendingImageTokens: string[] }[];
  pendingThumbnailToken: string | null;
}): string[] {
  const tokens: string[] = [];
  if (data.pendingThumbnailToken) tokens.push(data.pendingThumbnailToken);
  for (const step of data.steps) {
    for (const token of step.pendingImageTokens) tokens.push(token);
  }
  return tokens;
}

function collectExistingImageIds(data: {
  steps: { imageIds: string[] }[];
  thumbnailImageId: string | null;
}): string[] {
  const ids = new Set<string>();
  if (data.thumbnailImageId) ids.add(data.thumbnailImageId);
  for (const step of data.steps) {
    for (const id of step.imageIds) ids.add(id);
  }
  return [...ids];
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

/** Tạo Công thức (cũng là đường lưu của "Tạo bản sao" và bản nháp lấy từ link). */
export async function createRecipeAction(
  input: unknown,
): Promise<ActionResult<SaveRecipeData>> {
  return safeAction<SaveRecipeData>(async (user) => {
    const parsed = recipeSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const { copiedFromId, ...data } = parsed.data;
    const values = columns(data);
    const requestedExistingIds = collectExistingImageIds(data);
    if (requestedExistingIds.length > 0 && !copiedFromId) {
      return fail(t("common.errors.notFound"));
    }

    const pendingTokens = collectPendingTokens(data);
    const downloaded = await downloadSignedImages(user.id, pendingTokens, {
      existingCount: requestedExistingIds.length,
    });
    if (!downloaded.ok) {
      return fail(t("meals.errors.invalidImageToken"));
    }

    // Kiểm tra trước khi mở transaction xem sau khi bỏ ảnh lỗi còn ít nhất 1 bước hợp lệ không.
    const hasAnyStep = data.steps.some(
      (s) =>
        s.title.length > 0 ||
        s.text.length > 0 ||
        s.imageIds.length > 0 ||
        s.pendingImageTokens.some((tok) => downloaded.images.has(tok)),
    );
    if (!hasAnyStep) {
      return fail(t("meals.errors.steps"));
    }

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

        const originImages =
          origin && requestedExistingIds.length > 0
            ? await tx
                .select()
                .from(mealRecipeImages)
                .where(
                  and(
                    eq(mealRecipeImages.recipeId, origin.id),
                    inArray(mealRecipeImages.id, requestedExistingIds),
                  ),
                )
            : [];
        if (
          requestedExistingIds.length > 0 &&
          (!origin || originImages.length !== requestedExistingIds.length)
        ) {
          return fail(t("common.errors.notFound"));
        }

        const [created] = await tx
          .insert(mealRecipes)
          .values({
            ...values,
            steps: [],
            thumbnailImageId: null,
            userId: user.id,
            copiedFromId: origin?.id ?? null,
          })
          .returning({ id: mealRecipes.id });

        // Chép ảnh từ bản gốc (mỗi bản sao giữ ảnh riêng).
        const copiedIdMap = new Map<string, string>();
        for (const img of originImages) {
          const [inserted] = await tx
            .insert(mealRecipeImages)
            .values({
              recipeId: created.id,
              data: img.data,
              thumb: img.thumb,
              mime: img.mime,
              width: img.width,
              height: img.height,
              bytes: img.bytes,
            })
            .returning({ id: mealRecipeImages.id });
          copiedIdMap.set(img.id, inserted.id);
        }

        // Lưu ảnh vừa tải từ bản nháp.
        const tokenIdMap = new Map<string, string>();
        for (const [token, img] of downloaded.images) {
          const [inserted] = await tx
            .insert(mealRecipeImages)
            .values({
              recipeId: created.id,
              data: img.data,
              thumb: img.thumb,
              mime: img.mime,
              width: img.width,
              height: img.height,
              bytes: img.bytes,
            })
            .returning({ id: mealRecipeImages.id });
          tokenIdMap.set(token, inserted.id);
        }

        const finalSteps: RecipeStep[] = data.steps
          .map((s) => ({
            title: s.title,
            text: s.text,
            imageIds: [
              ...s.imageIds
                .map((oldId) => copiedIdMap.get(oldId))
                .filter((v): v is string => Boolean(v)),
              ...s.pendingImageTokens
                .map((tok) => tokenIdMap.get(tok))
                .filter((v): v is string => Boolean(v)),
            ],
          }))
          .filter(
            (s) =>
              s.title.length > 0 || s.text.length > 0 || s.imageIds.length > 0,
          );

        const finalThumbId = data.pendingThumbnailToken
          ? (tokenIdMap.get(data.pendingThumbnailToken) ?? null)
          : data.thumbnailImageId
            ? (copiedIdMap.get(data.thumbnailImageId) ?? null)
            : null;

        await tx
          .update(mealRecipes)
          .set({ steps: finalSteps, thumbnailImageId: finalThumbId })
          .where(eq(mealRecipes.id, created.id));

        return ok({
          saved: true as const,
          id: created.id,
          droppedImages: downloaded.droppedCount,
        });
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

    // Kiểm quyền và ảnh hiện có trước khi tải ảnh mới ngoài transaction.
    const [ownCheck] = await db
      .select({ id: mealRecipes.id })
      .from(mealRecipes)
      .where(mine);
    if (!ownCheck) return fail(t("common.errors.notFound"));

    const existingRows = await db
      .select({ id: mealRecipeImages.id, bytes: mealRecipeImages.bytes })
      .from(mealRecipeImages)
      .where(eq(mealRecipeImages.recipeId, id));
    const existingById = new Map(existingRows.map((r) => [r.id, r.bytes]));
    const keptIds = collectExistingImageIds(parsed.data);
    for (const keptId of keptIds) {
      if (!existingById.has(keptId)) {
        return fail(t("common.errors.notFound"));
      }
    }
    const existingBytes = keptIds.reduce(
      (sum, keptId) => sum + (existingById.get(keptId) ?? 0),
      0,
    );

    const pendingTokens = collectPendingTokens(parsed.data);
    const downloaded = await downloadSignedImages(user.id, pendingTokens, {
      existingCount: keptIds.length,
      existingBytes,
    });
    if (!downloaded.ok) {
      return fail(t("meals.errors.invalidImageToken"));
    }

    const hasAnyStep = parsed.data.steps.some(
      (s) =>
        s.title.length > 0 ||
        s.text.length > 0 ||
        s.imageIds.length > 0 ||
        s.pendingImageTokens.some((tok) => downloaded.images.has(tok)),
    );
    if (!hasAnyStep) {
      return fail(t("meals.errors.steps"));
    }

    try {
      const result = await db.transaction(async (tx) => {
        const [own] = await tx
          .select({ id: mealRecipes.id })
          .from(mealRecipes)
          .where(mine);
        if (!own) return fail(t("common.errors.notFound"));
        if (values.sourceKey) {
          const duplicate = await findByLink(tx, values.sourceKey, id);
          if (duplicate) return ok({ saved: false as const, duplicate });
        }

        const tokenIdMap = new Map<string, string>();
        for (const [token, img] of downloaded.images) {
          const [inserted] = await tx
            .insert(mealRecipeImages)
            .values({
              recipeId: id,
              data: img.data,
              thumb: img.thumb,
              mime: img.mime,
              width: img.width,
              height: img.height,
              bytes: img.bytes,
            })
            .returning({ id: mealRecipeImages.id });
          tokenIdMap.set(token, inserted.id);
        }

        const finalSteps: RecipeStep[] = parsed.data.steps
          .map((s) => ({
            title: s.title,
            text: s.text,
            imageIds: [
              ...s.imageIds,
              ...s.pendingImageTokens
                .map((tok) => tokenIdMap.get(tok))
                .filter((v): v is string => Boolean(v)),
            ],
          }))
          .filter(
            (s) =>
              s.title.length > 0 || s.text.length > 0 || s.imageIds.length > 0,
          );

        const finalThumbId = parsed.data.pendingThumbnailToken
          ? (tokenIdMap.get(parsed.data.pendingThumbnailToken) ?? null)
          : parsed.data.thumbnailImageId;

        const usedIds = new Set<string>();
        if (finalThumbId) usedIds.add(finalThumbId);
        for (const step of finalSteps) {
          for (const imgId of step.imageIds) usedIds.add(imgId);
        }

        const rows = await tx
          .update(mealRecipes)
          .set({
            ...values,
            steps: finalSteps,
            thumbnailImageId: finalThumbId,
          })
          .where(mine)
          .returning({ id: mealRecipes.id });
        if (rows.length === 0) return fail(t("common.errors.notFound"));

        // Dọn các ảnh không còn được dùng trong công thức này.
        const keepList = [...usedIds];
        if (keepList.length > 0) {
          await tx
            .delete(mealRecipeImages)
            .where(
              and(
                eq(mealRecipeImages.recipeId, id),
                notInArray(mealRecipeImages.id, keepList),
              ),
            );
        } else {
          await tx
            .delete(mealRecipeImages)
            .where(eq(mealRecipeImages.recipeId, id));
        }

        return ok({
          saved: true as const,
          id,
          droppedImages: downloaded.droppedCount,
        });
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

/** Bước trong bản nháp đã ký HMAC ảnh để trình duyệt xem trước qua máy chủ app. */
export type SignedDraftStep = {
  title: string;
  text: string;
  imageTokens: string[];
};

/** Bản nháp lấy từ link trả về cho biểu mẫu (chỉ chứa token đã ký, không gửi URL thô để trình duyệt tự tải). */
export type SignedRecipeDraft = Omit<RecipeDraft, "steps" | "thumbnailUrl"> & {
  steps: SignedDraftStep[];
  thumbnailToken: string | null;
};

/** Kết quả lấy công thức từ link. Mọi nhánh kèm số lượt còn lại; không nhánh nào lưu công thức. */
export type ImportRecipeData = { remaining: number } & (
  | { status: "ok"; draft: SignedRecipeDraft; sourceUrl: string; host: string }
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
      const signedDraft: SignedRecipeDraft = {
        name: draft.name,
        servings: draft.servings,
        ingredients: draft.ingredients,
        totalMinutes: draft.totalMinutes,
        truncated: draft.truncated,
        thumbnailToken: draft.thumbnailUrl
          ? signImageToken(user.id, draft.thumbnailUrl)
          : null,
        steps: draft.steps.map((s) => ({
          title: s.title,
          text: s.text,
          imageTokens: s.imageUrls.map((u) => signImageToken(user.id, u)),
        })),
      };
      return ok({
        status: "ok" as const,
        draft: signedDraft,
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
    const startedAt = Date.now();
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
    } catch (error) {
      logAiFailure({
        scope: "meals.suggest",
        step: "action",
        kind: "failed",
        startedAt,
        error,
      });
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

/** Lập bản nháp Thực đơn tuần (hoặc ghi đè khi `overwrite: true`). Khóa theo `(user|room, week)` để chống lập đồng thời. */
export async function createPlanAction(
  input: unknown,
): Promise<ActionResult<CreatePlanData>> {
  return safeAction<CreatePlanData>(async (user) => {
    const parsed = createPlanSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    const boundError = checkWeekBounds(data.weekStart);
    if (boundError) return fail(boundError);

    const resolved = await planScope(user.id, data.scope);
    if (!resolved) return fail(t("meals.room.errors.notMember"));

    try {
      const result = await db.transaction(async (tx) => {
        const lockKey = resolved.roomId
          ? `room:${resolved.roomId}:plan:${data.weekStart}`
          : `${user.id}:plan:${data.weekStart}`;
        await lock(tx, lockKey);
        const [existing] = await tx
          .select({ id: mealPlans.id })
          .from(mealPlans)
          .where(
            and(resolved.planWhere, eq(mealPlans.weekStart, data.weekStart)),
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
            .where(eq(mealPlans.id, existing.id));
          await tx
            .delete(mealPlanItems)
            .where(eq(mealPlanItems.planId, existing.id));
        } else {
          const [created] = await tx
            .insert(mealPlans)
            .values({
              userId: user.id,
              roomId: resolved.roomId,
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
      const access = await accessPlanById(user.id, data.planId);
      if (!access) return fail(t("common.errors.notFound"));
      const { plan } = access;
      const boundError = checkWeekBounds(plan.weekStart);
      if (boundError) return fail(boundError);

      const revertedToDraft = plan.status === "approved";
      await db
        .update(mealPlans)
        .set({
          mode: data.mode,
          weekendComplex: data.weekendComplex,
          people: data.people,
          busyDays: data.busyDays,
          status: revertedToDraft ? "draft" : plan.status,
          updatedAt: new Date(),
        })
        .where(eq(mealPlans.id, plan.id));
      revalidatePlanPage();
      return ok({ planId: plan.id, revertedToDraft });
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
      const access = await accessPlanById(user.id, data.planId);
      if (!access) return fail(t("common.errors.notFound"));
      const { plan } = access;
      const boundError = checkWeekBounds(plan.weekStart);
      if (boundError) return fail(boundError);
      if (!isDateInWeek(data.date, plan.weekStart)) {
        return fail(t("meals.plan.errors.dateOutOfWeek"));
      }

      const result = await db.transaction(async (tx) => {
        const [recipe] = await tx
          .select({ id: mealRecipes.id })
          .from(mealRecipes)
          .where(
            and(
              eq(mealRecipes.id, data.recipeId),
              isNull(mealRecipes.deletedAt),
            ),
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
      const access = await accessPlanItemById(user.id, data.itemId);
      if (!access) return fail(t("common.errors.notFound"));
      const { item } = access;
      const boundError = checkWeekBounds(item.weekStart);
      if (boundError) return fail(boundError);

      const result = await db.transaction(async (tx) => {
        const [plan] = await tx
          .select({ id: mealPlans.id, status: mealPlans.status })
          .from(mealPlans)
          .where(eq(mealPlans.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));

        const [recipe] = await tx
          .select({ id: mealRecipes.id })
          .from(mealRecipes)
          .where(
            and(
              eq(mealRecipes.id, data.recipeId),
              isNull(mealRecipes.deletedAt),
            ),
          );
        if (!recipe) return fail(t("meals.plan.errors.recipeNotFound"));

        const updated = await tx
          .update(mealPlanItems)
          .set({ recipeId: recipe.id })
          .where(
            item.cookGroup !== null
              ? and(
                  eq(mealPlanItems.planId, plan.id),
                  eq(mealPlanItems.cookGroup, item.cookGroup),
                  eq(mealPlanItems.recipeId, item.recipeId),
                )
              : eq(mealPlanItems.id, item.id),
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
export async function removePlanItemAction(input: unknown): Promise<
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
      const access = await accessPlanItemById(user.id, data.itemId);
      if (!access) return fail(t("common.errors.notFound"));
      const { item } = access;
      const boundError = checkWeekBounds(item.weekStart);
      if (boundError) return fail(boundError);

      const result = await db.transaction(async (tx) => {
        const [plan] = await tx
          .select({ id: mealPlans.id, status: mealPlans.status })
          .from(mealPlans)
          .where(eq(mealPlans.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));

        const deleted = await tx
          .delete(mealPlanItems)
          .where(
            item.cookGroup !== null
              ? and(
                  eq(mealPlanItems.planId, plan.id),
                  eq(mealPlanItems.cookGroup, item.cookGroup),
                  eq(mealPlanItems.recipeId, item.recipeId),
                )
              : eq(mealPlanItems.id, item.id),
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
      const access = await accessPlanItemById(user.id, data.itemId);
      if (!access) return fail(t("common.errors.notFound"));
      const { item } = access;
      if (item.cookGroup !== null) {
        return fail(t("meals.plan.errors.sharedCannotMove"));
      }
      const boundError = checkWeekBounds(item.weekStart);
      if (boundError) return fail(boundError);
      if (!isDateInWeek(data.targetDate, item.weekStart)) {
        return fail(t("meals.plan.errors.dateOutOfWeek"));
      }

      const result = await db.transaction(async (tx) => {
        const [plan] = await tx
          .select({ id: mealPlans.id, status: mealPlans.status })
          .from(mealPlans)
          .where(eq(mealPlans.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));

        const [{ maxPos }] = await tx
          .select({
            maxPos: sql<number>`coalesce(max(${mealPlanItems.position}), -1)`,
          })
          .from(mealPlanItems)
          .where(
            and(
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
          .where(eq(mealPlanItems.id, item.id));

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
      const access = await accessPlanItemById(user.id, data.itemId);
      if (!access) return fail(t("common.errors.notFound"));
      const { item } = access;
      const boundError = checkWeekBounds(item.weekStart);
      if (boundError) return fail(boundError);

      const result = await db.transaction(async (tx) => {
        const [plan] = await tx
          .select({ id: mealPlans.id, status: mealPlans.status })
          .from(mealPlans)
          .where(eq(mealPlans.id, item.planId));
        if (!plan) return fail(t("common.errors.notFound"));

        const updated = await tx
          .update(mealPlanItems)
          .set({ servings: data.servings })
          .where(
            item.cookGroup !== null
              ? and(
                  eq(mealPlanItems.planId, plan.id),
                  eq(mealPlanItems.cookGroup, item.cookGroup),
                  eq(mealPlanItems.recipeId, item.recipeId),
                )
              : eq(mealPlanItems.id, item.id),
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
      const access = await accessPlanById(user.id, data.planId);
      if (!access) return fail(t("common.errors.notFound"));
      const { plan } = access;
      const boundError = checkWeekBounds(plan.weekStart);
      if (boundError) return fail(boundError);

      await db
        .update(mealPlans)
        .set({ status: data.status, updatedAt: new Date() })
        .where(eq(mealPlans.id, plan.id));
      revalidatePlanPage();
      return ok({ planId: plan.id, status: data.status });
    } catch {
      return fail(t("meals.plan.errors.failed"));
    }
  });
}

/** Xóa toàn bộ Thực đơn tuần (riêng tư hoặc của Phòng hiện tại). */
export async function deletePlanAction(
  input: unknown,
): Promise<ActionResult<{ planId: string }>> {
  return safeAction(async (user) => {
    const parsed = deletePlanSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const access = await accessPlanById(user.id, data.planId);
      if (!access) return fail(t("common.errors.notFound"));
      const { plan } = access;
      const boundError = checkWeekBounds(plan.weekStart);
      if (boundError) return fail(boundError);

      await db.delete(mealPlans).where(eq(mealPlans.id, plan.id));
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

    const startedAt = Date.now();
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
    } catch (error) {
      logAiFailure({
        scope: "meals.plan",
        step: "action",
        kind: "failed",
        startedAt,
        error,
      });
      return fail(t("meals.plan.ai.errors.failed"));
    }
  });
}

export type PlanUndoSnapshot = {
  scope: MealScope;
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

    const resolved = await planScope(user.id, data.scope);
    if (!resolved) return fail(t("meals.room.errors.notMember"));

    try {
      const result = await db.transaction(async (tx) => {
        const lockKey = resolved.roomId
          ? `room:${resolved.roomId}:plan:${data.weekStart}`
          : `${user.id}:plan:${data.weekStart}`;
        await lock(tx, lockKey);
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
            and(resolved.planWhere, eq(mealPlans.weekStart, data.weekStart)),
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
              .where(eq(mealPlanItems.planId, existing.id))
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
            .where(eq(mealPlans.id, existing.id));
          await tx
            .delete(mealPlanItems)
            .where(eq(mealPlanItems.planId, existing.id));
        } else {
          const [created] = await tx
            .insert(mealPlans)
            .values({
              userId: user.id,
              roomId: resolved.roomId,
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
          scope: data.scope,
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

    const resolved = await planScope(user.id, data.scope);
    if (!resolved) return fail(t("meals.room.errors.notMember"));

    try {
      const result = await db.transaction(async (tx) => {
        const lockKey = resolved.roomId
          ? `room:${resolved.roomId}:plan:${data.weekStart}`
          : `${user.id}:plan:${data.weekStart}`;
        await lock(tx, lockKey);
        const [existing] = await tx
          .select({ id: mealPlans.id })
          .from(mealPlans)
          .where(
            and(resolved.planWhere, eq(mealPlans.weekStart, data.weekStart)),
          );

        if (data.previousPlan === null) {
          if (existing) {
            await tx.delete(mealPlans).where(eq(mealPlans.id, existing.id));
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
            .where(eq(mealPlans.id, existing.id));
          await tx
            .delete(mealPlanItems)
            .where(eq(mealPlanItems.planId, existing.id));
        } else {
          const [created] = await tx
            .insert(mealPlans)
            .values({
              userId: user.id,
              roomId: resolved.roomId,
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
          (i) =>
            aliveSet.has(i.recipeId) && isDateInWeek(i.date, data.weekStart),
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

/** Tạo Danh sách đi chợ từ các bữa thuộc tuần ĐÃ DUYỆT trong khoảng ngày (tối đa 14 ngày, tối đa 10 danh sách mỗi phạm vi). */
export async function createShoppingListAction(
  input: unknown,
): Promise<ActionResult<CreateShoppingListData>> {
  return safeAction<CreateShoppingListData>(async (user) => {
    const parsed = createShoppingListSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    const resolved = await planScope(user.id, data.scope);
    if (!resolved) return fail(t("meals.room.errors.notMember"));

    try {
      const { planItems, recipesById, unapprovedMealCount } =
        await listApprovedPlanItemsInRange(
          user.id,
          data.dateFrom,
          data.dateTo,
          data.scope,
        );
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
        const lockKey = resolved.roomId
          ? `room:${resolved.roomId}:shopping-lists`
          : `${user.id}:shopping-lists`;
        await lock(tx, lockKey);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(mealShoppingLists)
          .where(resolved.shoppingListWhere);
        if (total >= SHOPPING_MAX_LISTS) {
          return fail(t("meals.shopping.errors.limitReached"));
        }

        const [created] = await tx
          .insert(mealShoppingLists)
          .values({
            userId: user.id,
            roomId: resolved.roomId,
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
      const access = await accessShoppingListById(user.id, data.listId);
      if (!access) return fail(t("common.errors.notFound"));
      const { list } = access;
      const listScope: MealScope = list.roomId ? "room" : "private";

      const { planItems, recipesById, unapprovedMealCount } =
        await listApprovedPlanItemsInRange(
          user.id,
          list.dateFrom,
          list.dateTo,
          listScope,
        );
      const { items: fresh, deletedMealCount } = buildShoppingItems(
        planItems,
        recipesById,
      );

      const result = await db.transaction(async (tx) => {
        const lockKey = list.roomId
          ? `room:${list.roomId}:shopping-list:${list.id}`
          : `${user.id}:shopping-list:${list.id}`;
        await lock(tx, lockKey);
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
          .where(eq(mealShoppingItems.listId, list.id));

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
            .where(eq(mealShoppingItems.id, upd.id));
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
                eq(mealShoppingItems.listId, list.id),
                inArray(mealShoppingItems.id, staleIds),
              ),
            )
            .returning({ id: mealShoppingItems.id });
          removedCount = deleted.length;
        }

        await tx
          .update(mealShoppingLists)
          .set({ updatedAt: new Date() })
          .where(eq(mealShoppingLists.id, list.id));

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

/** Đổi tên Danh sách đi chợ (riêng tư hoặc của Phòng hiện tại). */
export async function renameShoppingListAction(
  input: unknown,
): Promise<ActionResult<{ listId: string; name: string }>> {
  return safeAction(async (user) => {
    const parsed = renameShoppingListSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const access = await accessShoppingListById(user.id, data.listId);
      if (!access) return fail(t("common.errors.notFound"));

      const [updated] = await db
        .update(mealShoppingLists)
        .set({ name: data.name, updatedAt: new Date() })
        .where(eq(mealShoppingLists.id, access.list.id))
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
  scope: MealScope;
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
      const access = await accessShoppingListById(user.id, parsed.data.listId);
      if (!access) return fail(t("common.errors.notFound"));
      const { list } = access;

      const result = await db.transaction(async (tx) => {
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
          .where(eq(mealShoppingItems.listId, list.id));

        await tx
          .delete(mealShoppingLists)
          .where(eq(mealShoppingLists.id, list.id));

        return ok({
          snapshot: {
            scope: (list.roomId ? "room" : "private") as MealScope,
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
    const resolved = await planScope(user.id, data.scope);
    if (!resolved) return fail(t("meals.room.errors.notMember"));

    try {
      const result = await db.transaction(async (tx) => {
        const lockKey = resolved.roomId
          ? `room:${resolved.roomId}:shopping-lists`
          : `${user.id}:shopping-lists`;
        await lock(tx, lockKey);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(mealShoppingLists)
          .where(resolved.shoppingListWhere);
        if (total >= SHOPPING_MAX_LISTS) {
          return fail(t("meals.shopping.errors.limitReached"));
        }

        const [created] = await tx
          .insert(mealShoppingLists)
          .values({
            userId: user.id,
            roomId: resolved.roomId,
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

/** Tick / bỏ tick Đã mua cho một mục đi chợ; trong Phòng chỉ người đã nhận mua mới được tick. */
export async function toggleShoppingItemAction(
  input: unknown,
): Promise<ActionResult<{ itemId: string; bought: boolean }>> {
  return safeAction(async (user) => {
    const parsed = toggleShoppingItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;
    try {
      const access = await accessShoppingItemById(user.id, data.itemId);
      if (!access) return fail(t("common.errors.notFound"));
      const { item, room } = access;

      if (room && !canToggleBought(item.claimedBy, user.id, room.isOwner)) {
        return fail(t("meals.room.errors.notClaimer"));
      }

      await db
        .update(mealShoppingItems)
        .set({
          bought: data.bought,
          boughtQty: data.bought ? item.qty : null,
        })
        .where(eq(mealShoppingItems.id, item.id));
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
      const access = await accessShoppingListById(user.id, data.listId);
      if (!access) return fail(t("common.errors.notFound"));
      const { list } = access;

      const nameKey = toSearchKey(data.name);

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
              eq(mealShoppingItems.id, data.itemId),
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
        .where(eq(mealShoppingItems.listId, list.id));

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

/** Xóa một mục khỏi Danh sách đi chợ (riêng tư hoặc của Phòng hiện tại). */
export async function deleteShoppingItemAction(
  input: unknown,
): Promise<ActionResult<{ itemId: string }>> {
  return safeAction(async (user) => {
    const parsed = deleteShoppingItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    try {
      const access = await accessShoppingItemById(user.id, parsed.data.itemId);
      if (!access) return fail(t("common.errors.notFound"));

      const [deleted] = await db
        .delete(mealShoppingItems)
        .where(eq(mealShoppingItems.id, access.item.id))
        .returning({ id: mealShoppingItems.id });
      if (!deleted) return fail(t("common.errors.notFound"));
      revalidateShoppingPages();
      return ok({ itemId: deleted.id });
    } catch {
      return fail(t("meals.shopping.errors.failed"));
    }
  });
}

function revalidateRoomPages() {
  try {
    revalidatePath("/meals/room");
    revalidatePath("/meals/plan");
    revalidatePath("/meals/shopping");
    revalidatePath("/(site)/meals/shopping/[id]", "page");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

const inviteFailBuckets = new Map<string, number[]>();
const INVITE_FAIL_WINDOW_MS = 3_600_000;

function isInviteRateLimited(userId: string, nowMs: number): boolean {
  const prev = inviteFailBuckets.get(userId);
  if (!prev) return false;
  const recent = prev.filter((ts) => nowMs - ts < INVITE_FAIL_WINDOW_MS);
  if (recent.length === 0) {
    inviteFailBuckets.delete(userId);
    return false;
  }
  inviteFailBuckets.set(userId, recent);
  return recent.length >= ROOM_INVITE_MAX_FAILS_PER_HOUR;
}

function recordInviteFail(userId: string, nowMs: number) {
  const prev = inviteFailBuckets.get(userId) ?? [];
  const recent = prev.filter((ts) => nowMs - ts < INVITE_FAIL_WINDOW_MS);
  recent.push(nowMs);
  inviteFailBuckets.set(userId, recent);
}

async function generateUniqueInviteCode(tx: Tx): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const candidate = generateInviteCode();
    const [hit] = await tx
      .select({ id: mealRooms.id })
      .from(mealRooms)
      .where(eq(mealRooms.inviteCode, candidate));
    if (!hit) return candidate;
  }
  return generateInviteCode();
}

function inviteExpiryDate(now = new Date()): Date {
  return new Date(now.getTime() + ROOM_INVITE_DAYS * 86_400_000);
}

/** Tạo Phòng nấu cùng nhau mới (mỗi người tối đa 1 Phòng); tự sinh mã mời 7 ngày. */
export async function createRoomAction(
  input: unknown,
): Promise<ActionResult<{ roomId: string; name: string; inviteCode: string }>> {
  return safeAction(async (user) => {
    const parsed = createRoomSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:room-membership`);
        const [existing] = await tx
          .select({ id: mealRoomMembers.id })
          .from(mealRoomMembers)
          .where(eq(mealRoomMembers.userId, user.id));
        if (existing) return fail(t("meals.room.errors.alreadyInRoom"));

        const inviteCode = await generateUniqueInviteCode(tx);
        const inviteExpiresAt = inviteExpiryDate();

        const [room] = await tx
          .insert(mealRooms)
          .values({
            ownerId: user.id,
            name: data.name,
            inviteCode,
            inviteExpiresAt,
          })
          .returning({ id: mealRooms.id, name: mealRooms.name });

        await tx.insert(mealRoomMembers).values({
          roomId: room.id,
          userId: user.id,
        });

        return ok({ roomId: room.id, name: room.name, inviteCode });
      });

      if (result.ok) revalidateRoomPages();
      return result;
    } catch {
      return fail(t("meals.room.errors.failed"));
    }
  });
}

/** Tham gia Phòng bằng mã mời 8 ký tự; không lộ mã tồn tại hay hết hạn hay đã đủ người. */
export async function joinRoomAction(
  input: unknown,
): Promise<ActionResult<{ roomId: string; name: string }>> {
  return safeAction(async (user) => {
    const nowMs = Date.now();
    if (isInviteRateLimited(user.id, nowMs)) {
      return fail(t("meals.room.errors.rateLimited"));
    }

    const parsed = joinRoomSchema.safeParse(input);
    if (!parsed.success) {
      recordInviteFail(user.id, nowMs);
      return inputError(parsed.error.issues);
    }
    const { code } = parsed.data;

    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `${user.id}:room-membership`);
        const [already] = await tx
          .select({ id: mealRoomMembers.id })
          .from(mealRoomMembers)
          .where(eq(mealRoomMembers.userId, user.id));
        if (already) return fail(t("meals.room.errors.alreadyInRoom"));

        const [room] = await tx
          .select({
            id: mealRooms.id,
            name: mealRooms.name,
            inviteExpiresAt: mealRooms.inviteExpiresAt,
          })
          .from(mealRooms)
          .where(eq(mealRooms.inviteCode, code));

        if (!room || !isInviteValid(room.inviteExpiresAt, new Date(nowMs))) {
          recordInviteFail(user.id, nowMs);
          return fail(t("meals.room.errors.invalidInvite"));
        }

        await lock(tx, `room:${room.id}:members`);
        const [{ total }] = await tx
          .select({ total: count() })
          .from(mealRoomMembers)
          .where(eq(mealRoomMembers.roomId, room.id));

        if (total >= ROOM_MAX_MEMBERS) {
          recordInviteFail(user.id, nowMs);
          return fail(t("meals.room.errors.invalidInvite"));
        }

        await tx.insert(mealRoomMembers).values({
          roomId: room.id,
          userId: user.id,
        });

        return ok({ roomId: room.id, name: room.name });
      });

      if (result.ok) revalidateRoomPages();
      return result;
    } catch {
      return fail(t("meals.room.errors.failed"));
    }
  });
}

/** Chủ phòng tạo hoặc đổi mã mời mới (hết hạn sau 7 ngày; mã cũ vô hiệu ngay). */
export async function createInviteAction(
  input: unknown,
): Promise<ActionResult<{ inviteCode: string; inviteExpiresAt: string }>> {
  return safeAction(async (user) => {
    const parsed = createInviteSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      await requireRoomOwner(user.id, data.roomId);
      const result = await db.transaction(async (tx) => {
        const inviteCode = await generateUniqueInviteCode(tx);
        const inviteExpiresAt = inviteExpiryDate();
        await tx
          .update(mealRooms)
          .set({ inviteCode, inviteExpiresAt, updatedAt: new Date() })
          .where(eq(mealRooms.id, data.roomId));
        return ok({
          inviteCode,
          inviteExpiresAt: inviteExpiresAt.toISOString(),
        });
      });

      if (result.ok) revalidateRoomPages();
      return result;
    } catch (err) {
      if (err instanceof RoomAccessError) {
        return fail(
          err.code === "NOT_OWNER"
            ? t("meals.room.errors.notOwner")
            : t("meals.room.errors.notMember"),
        );
      }
      return fail(t("meals.room.errors.failed"));
    }
  });
}

async function releaseMemberUnboughtClaims(
  tx: Tx,
  roomId: string,
  memberUserId: string,
) {
  const roomLists = await tx
    .select({ id: mealShoppingLists.id })
    .from(mealShoppingLists)
    .where(eq(mealShoppingLists.roomId, roomId));
  if (roomLists.length === 0) return;
  await tx
    .update(mealShoppingItems)
    .set({ claimedBy: null, claimedAt: null })
    .where(
      and(
        inArray(
          mealShoppingItems.listId,
          roomLists.map((l) => l.id),
        ),
        eq(mealShoppingItems.claimedBy, memberUserId),
        eq(mealShoppingItems.bought, false),
      ),
    );
}

/** Thành viên rời Phòng; chủ phòng phải chuyển quyền trước khi rời. Dữ liệu Phòng giữ nguyên. */
export async function leaveRoomAction(
  input: unknown,
): Promise<ActionResult<{ roomId: string }>> {
  return safeAction(async (user) => {
    const parsed = leaveRoomSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      const result = await db.transaction(async (tx) => {
        await lock(tx, `room:${data.roomId}:members`);
        const [room] = await tx
          .select({ id: mealRooms.id, ownerId: mealRooms.ownerId })
          .from(mealRooms)
          .where(eq(mealRooms.id, data.roomId));
        if (!room) return fail(t("meals.room.errors.notMember"));
        if (room.ownerId === user.id) {
          return fail(t("meals.room.errors.ownerCannotLeave"));
        }

        const deleted = await tx
          .delete(mealRoomMembers)
          .where(
            and(
              eq(mealRoomMembers.roomId, data.roomId),
              eq(mealRoomMembers.userId, user.id),
            ),
          )
          .returning({ id: mealRoomMembers.id });
        if (deleted.length === 0) return fail(t("meals.room.errors.notMember"));

        await releaseMemberUnboughtClaims(tx, data.roomId, user.id);
        return ok({ roomId: data.roomId });
      });

      if (result.ok) revalidateRoomPages();
      return result;
    } catch {
      return fail(t("meals.room.errors.failed"));
    }
  });
}

/** Chủ phòng xóa một thành viên khỏi Phòng; người bị xóa mất quyền ngay, dữ liệu Phòng ở lại. */
export async function removeMemberAction(
  input: unknown,
): Promise<ActionResult<{ memberUserId: string }>> {
  return safeAction(async (user) => {
    const parsed = removeMemberSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      await requireRoomOwner(user.id, data.roomId);
      if (data.memberUserId === user.id) {
        return fail(t("meals.room.errors.ownerCannotLeave"));
      }

      const result = await db.transaction(async (tx) => {
        await lock(tx, `room:${data.roomId}:members`);
        const deleted = await tx
          .delete(mealRoomMembers)
          .where(
            and(
              eq(mealRoomMembers.roomId, data.roomId),
              eq(mealRoomMembers.userId, data.memberUserId),
            ),
          )
          .returning({ id: mealRoomMembers.id });
        if (deleted.length === 0) {
          return fail(t("meals.room.errors.memberNotFound"));
        }
        await releaseMemberUnboughtClaims(tx, data.roomId, data.memberUserId);
        return ok({ memberUserId: data.memberUserId });
      });

      if (result.ok) revalidateRoomPages();
      return result;
    } catch (err) {
      if (err instanceof RoomAccessError) {
        return fail(
          err.code === "NOT_OWNER"
            ? t("meals.room.errors.notOwner")
            : t("meals.room.errors.notMember"),
        );
      }
      return fail(t("meals.room.errors.failed"));
    }
  });
}

/** Chủ phòng chuyển quyền chủ phòng cho một thành viên hiện tại trong Phòng. */
export async function transferOwnerAction(
  input: unknown,
): Promise<ActionResult<{ newOwnerUserId: string }>> {
  return safeAction(async (user) => {
    const parsed = transferOwnerSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      await requireRoomOwner(user.id, data.roomId);
      if (data.newOwnerUserId === user.id) {
        return fail(t("meals.room.errors.memberNotFound"));
      }

      const result = await db.transaction(async (tx) => {
        await lock(tx, `room:${data.roomId}:members`);
        const [target] = await tx
          .select({ id: mealRoomMembers.id })
          .from(mealRoomMembers)
          .where(
            and(
              eq(mealRoomMembers.roomId, data.roomId),
              eq(mealRoomMembers.userId, data.newOwnerUserId),
            ),
          );
        if (!target) return fail(t("meals.room.errors.memberNotFound"));

        await tx
          .update(mealRooms)
          .set({ ownerId: data.newOwnerUserId, updatedAt: new Date() })
          .where(eq(mealRooms.id, data.roomId));

        return ok({ newOwnerUserId: data.newOwnerUserId });
      });

      if (result.ok) revalidateRoomPages();
      return result;
    } catch (err) {
      if (err instanceof RoomAccessError) {
        return fail(
          err.code === "NOT_OWNER"
            ? t("meals.room.errors.notOwner")
            : t("meals.room.errors.notMember"),
        );
      }
      return fail(t("meals.room.errors.failed"));
    }
  });
}

/** Chủ phòng xóa Phòng (phải gõ đúng tên Phòng); cascade xóa toàn bộ thực đơn và đi chợ của Phòng. */
export async function deleteRoomAction(
  input: unknown,
): Promise<ActionResult<{ roomId: string }>> {
  return safeAction(async (user) => {
    const parsed = deleteRoomSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      const room = await requireRoomOwner(user.id, data.roomId);
      if (data.confirmName !== room.name) {
        return fail(t("meals.room.errors.confirmNameMismatch"));
      }

      await db.delete(mealRooms).where(eq(mealRooms.id, data.roomId));
      revalidateRoomPages();
      return ok({ roomId: data.roomId });
    } catch (err) {
      if (err instanceof RoomAccessError) {
        return fail(
          err.code === "NOT_OWNER"
            ? t("meals.room.errors.notOwner")
            : t("meals.room.errors.notMember"),
        );
      }
      return fail(t("meals.room.errors.failed"));
    }
  });
}

/** Nhận mua một mục trong Danh sách đi chợ của Phòng (cập nhật có điều kiện `claimed_by IS NULL`, nguyên tử). */
export async function claimShoppingItemAction(
  input: unknown,
): Promise<ActionResult<{ itemId: string; claimedBy: string }>> {
  return safeAction(async (user) => {
    const parsed = claimShoppingItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      const access = await accessShoppingItemById(user.id, data.itemId);
      if (!access || !access.room) return fail(t("common.errors.notFound"));

      const [claimed] = await db
        .update(mealShoppingItems)
        .set({ claimedBy: user.id, claimedAt: new Date() })
        .where(
          and(
            eq(mealShoppingItems.id, access.item.id),
            isNull(mealShoppingItems.claimedBy),
            eq(mealShoppingItems.bought, false),
          ),
        )
        .returning({ id: mealShoppingItems.id });

      if (!claimed) return fail(t("meals.room.errors.alreadyClaimed"));

      revalidateShoppingPages();
      return ok({ itemId: claimed.id, claimedBy: user.id });
    } catch {
      return fail(t("meals.room.errors.failed"));
    }
  });
}

/** Bỏ nhận mua một mục (chỉ người đang nhận hoặc chủ phòng mới bỏ được, khi mục chưa tick Đã mua). */
export async function releaseShoppingItemAction(
  input: unknown,
): Promise<ActionResult<{ itemId: string }>> {
  return safeAction(async (user) => {
    const parsed = releaseShoppingItemSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const data = parsed.data;

    try {
      const access = await accessShoppingItemById(user.id, data.itemId);
      if (!access || !access.room) return fail(t("common.errors.notFound"));

      if (
        access.item.bought ||
        !canReleaseClaim(access.item.claimedBy, user.id, access.room.isOwner)
      ) {
        return fail(t("meals.room.errors.cannotRelease"));
      }

      const [released] = await db
        .update(mealShoppingItems)
        .set({ claimedBy: null, claimedAt: null })
        .where(
          and(
            eq(mealShoppingItems.id, access.item.id),
            eq(mealShoppingItems.bought, false),
          ),
        )
        .returning({ id: mealShoppingItems.id });

      if (!released) return fail(t("meals.room.errors.cannotRelease"));

      revalidateShoppingPages();
      return ok({ itemId: released.id });
    } catch {
      return fail(t("meals.room.errors.failed"));
    }
  });
}
