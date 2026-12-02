import {
  and,
  count,
  desc,
  eq,
  gt,
  isNull,
  like,
  type SQL,
  sql,
} from "drizzle-orm";
import {
  mealAiAttempts,
  mealHealthProfiles,
  mealImportAttempts,
  mealRecipes,
} from "@/db/schema";
import { db } from "@/lib/db";
import { idSchema, ownedBy } from "@/lib/ownership";
import type {
  ActivityLevel,
  HealthProfileRecord,
  HealthSex,
  TargetSource,
} from "./health";
import { type RecipeRecord, toRecipeSearchKey } from "./logic";
import {
  MAX_IMPORTS_PER_DAY,
  RECIPE_PAGE_SIZE,
  type RecipeView,
} from "./schema";
import { MAX_AI_ASKS_PER_DAY } from "./suggest";

const TAG_CHIPS_MAX = 20;

type Row = typeof mealRecipes.$inferSelect;

/** Bỏ id người tạo trước khi ra khỏi tầng dữ liệu. */
function toRecord(row: Row, userId: string): RecipeRecord {
  return {
    id: row.id,
    name: row.name,
    servings: row.servings,
    dishType: row.dishType as RecipeRecord["dishType"],
    ingredients: row.ingredients,
    steps: row.steps,
    totalMinutes: row.totalMinutes,
    activeMinutes: row.activeMinutes,
    effort: row.effort as RecipeRecord["effort"],
    keeps: row.keeps as RecipeRecord["keeps"],
    tags: row.tags,
    sourceUrl: row.sourceUrl,
    isMine: row.userId === userId,
  };
}

/**
 * Thư viện dùng chung (AD-1): mọi công thức chưa xóa, mới nhất trước, lọc ở máy chủ.
 * `userId` chỉ dùng cho bộ lọc "Của tôi" và cờ `isMine`; nơi gọi phải đã qua requireUser().
 */
export async function listRecipes(userId: string, view: RecipeView) {
  const where: SQL[] = [isNull(mealRecipes.deletedAt)];
  const key = toRecipeSearchKey(view.q);
  if (key) {
    const pattern = `%${key.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(like(mealRecipes.searchName, pattern));
  }
  if (view.tag) {
    where.push(
      sql`exists (select 1 from unnest(${mealRecipes.tags}) as x(tag) where lower(x.tag) = lower(${view.tag}))`,
    );
  }
  if (view.mine) where.push(ownedBy(mealRecipes, userId));
  const limit = view.page * RECIPE_PAGE_SIZE;
  const [rows, tagRows] = await Promise.all([
    db
      .select()
      .from(mealRecipes)
      .where(and(...where))
      .orderBy(desc(mealRecipes.createdAt), desc(mealRecipes.id))
      .limit(limit + 1),
    queryTagChips(),
  ]);
  return {
    items: rows.slice(0, limit).map((row) => toRecord(row, userId)),
    hasMore: rows.length > limit,
    tags: [...tagRows].map((row) => row.tag),
  };
}

function queryTagChips() {
  return db.execute<{ tag: string }>(sql`
      select min(x.tag) as tag
      from ${mealRecipes}, unnest(${mealRecipes.tags}) as x(tag)
      where ${mealRecipes.deletedAt} is null
      group by lower(x.tag)
      order by count(*) desc, min(x.tag)
      limit ${TAG_CHIPS_MAX}`);
}

/** Các thẻ dùng nhiều nhất trong thư viện, để gợi ý khi thêm công thức. */
export async function listTagChips(): Promise<string[]> {
  return [...(await queryTagChips())].map((row) => row.tag);
}

/** Một công thức chưa xóa; id hỏng, không tồn tại hay đã xóa đều là null. */
export async function getRecipe(
  userId: string,
  id: string,
): Promise<RecipeRecord | null> {
  if (!idSchema.safeParse(id).success) return null;
  const [row] = await db
    .select()
    .from(mealRecipes)
    .where(and(eq(mealRecipes.id, id), isNull(mealRecipes.deletedAt)));
  return row ? toRecord(row, userId) : null;
}

/** Số lượt lấy từ link còn lại trong 24 giờ gần nhất của chính người dùng. */
export async function getImportQuota(userId: string): Promise<number> {
  const [{ used }] = await db
    .select({ used: count() })
    .from(mealImportAttempts)
    .where(
      and(
        ownedBy(mealImportAttempts, userId),
        gt(mealImportAttempts.createdAt, sql`now() - interval '24 hours'`),
      ),
    );
  return Math.max(0, MAX_IMPORTS_PER_DAY - used);
}

/** Số lượt hỏi AI gợi ý món còn lại trong 24 giờ gần nhất của chính người dùng (Story 5.10). */
export async function getAiQuota(userId: string): Promise<number> {
  const [{ used }] = await db
    .select({ used: count() })
    .from(mealAiAttempts)
    .where(
      and(
        ownedBy(mealAiAttempts, userId),
        gt(mealAiAttempts.createdAt, sql`now() - interval '24 hours'`),
      ),
    );
  return Math.max(0, MAX_AI_ASKS_PER_DAY - used);
}

/** Hồ sơ sức khỏe riêng tư của người dùng; không trả userId ra ngoài. */
export async function getHealthProfile(
  userId: string,
): Promise<HealthProfileRecord | null> {
  const [row] = await db
    .select({
      targetKcal: mealHealthProfiles.targetKcal,
      targetSource: mealHealthProfiles.targetSource,
      birthYear: mealHealthProfiles.birthYear,
      sex: mealHealthProfiles.sex,
      heightCm: mealHealthProfiles.heightCm,
      weightKg: mealHealthProfiles.weightKg,
      activityLevel: mealHealthProfiles.activityLevel,
      updatedAt: mealHealthProfiles.updatedAt,
    })
    .from(mealHealthProfiles)
    .where(ownedBy(mealHealthProfiles, userId));
  if (!row) return null;
  return {
    targetKcal: row.targetKcal,
    targetSource: row.targetSource as TargetSource,
    birthYear: row.birthYear,
    sex: (row.sex as HealthSex | null) ?? null,
    heightCm: row.heightCm,
    weightKg: row.weightKg,
    activityLevel: (row.activityLevel as ActivityLevel | null) ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Chỉ trả mức calo khuyến nghị một ngày của người dùng, không kèm số đo hay userId. */
export async function getTargetKcal(userId: string): Promise<number | null> {
  const [row] = await db
    .select({ targetKcal: mealHealthProfiles.targetKcal })
    .from(mealHealthProfiles)
    .where(ownedBy(mealHealthProfiles, userId));
  return row?.targetKcal ?? null;
}
