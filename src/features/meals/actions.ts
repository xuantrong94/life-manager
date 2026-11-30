"use server";

import { and, count, eq, isNotNull, isNull, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { mealRecipes } from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { ownedBy, ownedById } from "@/lib/ownership";
import { normalizeSourceUrl, toRecipeSearchKey } from "./logic";
import {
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
