import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  gt,
  isNull,
  like,
  lte,
  type SQL,
  sql,
} from "drizzle-orm";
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
import { startOfWeek } from "@/lib/dates";
import { db } from "@/lib/db";
import { idSchema, ownedBy } from "@/lib/ownership";
import { estimateRecipeCalories } from "./calories";
import type {
  ActivityLevel,
  HealthProfileRecord,
  HealthSex,
  TargetSource,
} from "./health";
import {
  type DishType,
  type Effort,
  type Keeps,
  type RecipeRecord,
  toRecipeSearchKey,
} from "./logic";
import type { PlanMode, PlanSlot, PlanStatus } from "./plan";
import type { ShoppingGroup, ShoppingPlanItemInput, ShoppingRecipeInput } from "./shopping";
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

/** Số lượt hỏi AI còn lại trong 24 giờ gần nhất của chính người dùng (dùng chung Story 5.10 gợi ý món và 5.11 lập nháp). */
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

export type PlanItemRecord = {
  id: string;
  planId: string;
  date: string;
  slot: PlanSlot;
  recipeId: string;
  recipeName: string;
  dishType: DishType;
  effort: Effort;
  keeps: Keeps;
  kcalPerServing: number | null;
  recipeDeleted: boolean;
  servings: number;
  cookGroup: string | null;
  position: number;
};

export type MealPlanRecord = {
  id: string;
  weekStart: string;
  mode: PlanMode;
  weekendComplex: boolean;
  people: number;
  busyDays: number[];
  status: PlanStatus;
  items: PlanItemRecord[];
};

export type PlanRecipeOption = {
  id: string;
  name: string;
  dishType: DishType;
  effort: Effort;
  keeps: Keeps;
  servings: number;
  tags: string[];
  totalMinutes: number | null;
  activeMinutes: number | null;
  kcalPerServing: number | null;
};

/** Thực đơn tuần riêng tư của chính người dùng kèm danh sách món và thông tin công thức (kể cả đã xóa mềm). */
export async function getPlanForWeek(
  userId: string,
  weekStart: string,
): Promise<MealPlanRecord | null> {
  const normalizedWeek = startOfWeek(weekStart);
  const [plan] = await db
    .select({
      id: mealPlans.id,
      weekStart: mealPlans.weekStart,
      mode: mealPlans.mode,
      weekendComplex: mealPlans.weekendComplex,
      people: mealPlans.people,
      busyDays: mealPlans.busyDays,
      status: mealPlans.status,
    })
    .from(mealPlans)
    .where(
      and(ownedBy(mealPlans, userId), eq(mealPlans.weekStart, normalizedWeek)),
    );
  if (!plan) return null;

  const rows = await db
    .select({
      id: mealPlanItems.id,
      planId: mealPlanItems.planId,
      date: mealPlanItems.date,
      slot: mealPlanItems.slot,
      recipeId: mealPlanItems.recipeId,
      servings: mealPlanItems.servings,
      cookGroup: mealPlanItems.cookGroup,
      position: mealPlanItems.position,
      recipeName: mealRecipes.name,
      dishType: mealRecipes.dishType,
      effort: mealRecipes.effort,
      keeps: mealRecipes.keeps,
      recipeServings: mealRecipes.servings,
      ingredients: mealRecipes.ingredients,
      deletedAt: mealRecipes.deletedAt,
    })
    .from(mealPlanItems)
    .innerJoin(mealRecipes, eq(mealPlanItems.recipeId, mealRecipes.id))
    .where(
      and(
        ownedBy(mealPlanItems, userId),
        eq(mealPlanItems.planId, plan.id),
      ),
    )
    .orderBy(
      asc(mealPlanItems.date),
      asc(mealPlanItems.slot),
      asc(mealPlanItems.position),
      asc(mealPlanItems.id),
    );

  const slotOrder: Record<PlanSlot, number> = { lunch: 0, dinner: 1, snack: 2 };
  const items: PlanItemRecord[] = rows.map((row) => {
    const recipeDeleted = row.deletedAt !== null;
    const est = recipeDeleted
      ? null
      : estimateRecipeCalories(row.ingredients, row.recipeServings);
    const kcalPerServing =
      est && est.missingCount === 0 && est.perServing !== null
        ? Math.round(est.perServing)
        : null;
    return {
      id: row.id,
      planId: row.planId,
      date: row.date,
      slot: row.slot as PlanSlot,
      recipeId: row.recipeId,
      recipeName: row.recipeName,
      dishType: row.dishType as DishType,
      effort: row.effort as Effort,
      keeps: row.keeps as Keeps,
      kcalPerServing,
      recipeDeleted,
      servings: row.servings,
      cookGroup: row.cookGroup,
      position: row.position,
    };
  });

  items.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.slot !== b.slot) return slotOrder[a.slot] - slotOrder[b.slot];
    if (a.position !== b.position) return a.position - b.position;
    return a.id.localeCompare(b.id);
  });

  return {
    id: plan.id,
    weekStart: plan.weekStart,
    mode: plan.mode as PlanMode,
    weekendComplex: plan.weekendComplex,
    people: plan.people,
    busyDays: [...plan.busyDays].sort((a, b) => a - b),
    status: plan.status as PlanStatus,
    items,
  };
}

/** Danh sách công thức chưa xóa trong thư viện dùng chung cho bộ chọn món của Thực đơn tuần. */
export async function listPlanRecipes(): Promise<PlanRecipeOption[]> {
  const rows = await db
    .select({
      id: mealRecipes.id,
      name: mealRecipes.name,
      dishType: mealRecipes.dishType,
      effort: mealRecipes.effort,
      keeps: mealRecipes.keeps,
      servings: mealRecipes.servings,
      tags: mealRecipes.tags,
      totalMinutes: mealRecipes.totalMinutes,
      activeMinutes: mealRecipes.activeMinutes,
      ingredients: mealRecipes.ingredients,
    })
    .from(mealRecipes)
    .where(isNull(mealRecipes.deletedAt))
    .orderBy(asc(mealRecipes.name), desc(mealRecipes.createdAt));

  return rows.map((row) => {
    const est = estimateRecipeCalories(row.ingredients, row.servings);
    const kcalPerServing =
      est.missingCount === 0 && est.perServing !== null
        ? Math.round(est.perServing)
        : null;
    return {
      id: row.id,
      name: row.name,
      dishType: row.dishType as DishType,
      effort: row.effort as Effort,
      keeps: row.keeps as Keeps,
      servings: row.servings,
      tags: row.tags,
      totalMinutes: row.totalMinutes,
      activeMinutes: row.activeMinutes,
      kcalPerServing,
    };
  });
}

export type ShoppingListSummary = {
  id: string;
  name: string;
  dateFrom: string;
  dateTo: string;
  totalItems: number;
  boughtItems: number;
};

export type ShoppingItemRecord = {
  id: string;
  listId: string;
  name: string;
  nameKey: string;
  qty: number | null;
  unit: string;
  group: ShoppingGroup;
  source: "auto" | "manual";
  bought: boolean;
  boughtQty: number | null;
  position: number;
};

export type ShoppingListDetail = {
  id: string;
  name: string;
  dateFrom: string;
  dateTo: string;
  items: ShoppingItemRecord[];
};

/** Liệt kê tối đa 10 Danh sách đi chợ riêng tư của người dùng kèm đếm tiến độ đã mua. */
export async function listShoppingLists(
  userId: string,
): Promise<ShoppingListSummary[]> {
  const lists = await db
    .select({
      id: mealShoppingLists.id,
      name: mealShoppingLists.name,
      dateFrom: mealShoppingLists.dateFrom,
      dateTo: mealShoppingLists.dateTo,
    })
    .from(mealShoppingLists)
    .where(ownedBy(mealShoppingLists, userId))
    .orderBy(desc(mealShoppingLists.createdAt), desc(mealShoppingLists.id));

  if (lists.length === 0) return [];

  const counts = await db
    .select({
      listId: mealShoppingItems.listId,
      total: count(),
      bought: sql<number>`count(*) filter (where ${mealShoppingItems.bought})`,
    })
    .from(mealShoppingItems)
    .where(ownedBy(mealShoppingItems, userId))
    .groupBy(mealShoppingItems.listId);

  const countMap = new Map(
    counts.map((c) => [c.listId, { total: Number(c.total), bought: Number(c.bought) }]),
  );

  return lists.map((list) => {
    const stat = countMap.get(list.id) ?? { total: 0, bought: 0 };
    return {
      ...list,
      totalItems: stat.total,
      boughtItems: stat.bought,
    };
  });
}

/** Chi tiết một Danh sách đi chợ riêng tư của chính người dùng; id hỏng hoặc của người khác trả null. */
export async function getShoppingList(
  userId: string,
  id: string,
): Promise<ShoppingListDetail | null> {
  if (!idSchema.safeParse(id).success) return null;
  const [list] = await db
    .select({
      id: mealShoppingLists.id,
      name: mealShoppingLists.name,
      dateFrom: mealShoppingLists.dateFrom,
      dateTo: mealShoppingLists.dateTo,
    })
    .from(mealShoppingLists)
    .where(
      and(ownedBy(mealShoppingLists, userId), eq(mealShoppingLists.id, id)),
    );
  if (!list) return null;

  const rows = await db
    .select({
      id: mealShoppingItems.id,
      listId: mealShoppingItems.listId,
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
        ownedBy(mealShoppingItems, userId),
        eq(mealShoppingItems.listId, list.id),
      ),
    )
    .orderBy(asc(mealShoppingItems.position), asc(mealShoppingItems.id));

  return {
    ...list,
    items: rows.map((row) => ({
      ...row,
      group: row.group as ShoppingGroup,
      source: row.source as "auto" | "manual",
    })),
  };
}

/**
 * Lấy tất cả các bữa thuộc tuần ĐÃ DUYỆT của chính người dùng trong khoảng `[dateFrom, dateTo]`,
 * kèm bản đồ Công thức (kể cả đã xóa mềm) và số bữa bị bỏ qua do thuộc tuần chưa duyệt.
 */
export async function listApprovedPlanItemsInRange(
  userId: string,
  dateFrom: string,
  dateTo: string,
): Promise<{
  planItems: ShoppingPlanItemInput[];
  recipesById: Map<string, ShoppingRecipeInput>;
  unapprovedMealCount: number;
  hasAnyApprovedPlan: boolean;
}> {
  const [rows, [{ approvedPlans }]] = await Promise.all([
    db
      .select({
        planStatus: mealPlans.status,
        recipeId: mealPlanItems.recipeId,
        servings: mealPlanItems.servings,
        cookGroup: mealPlanItems.cookGroup,
        recipeServings: mealRecipes.servings,
        ingredients: mealRecipes.ingredients,
        deletedAt: mealRecipes.deletedAt,
      })
      .from(mealPlanItems)
      .innerJoin(mealPlans, eq(mealPlanItems.planId, mealPlans.id))
      .innerJoin(mealRecipes, eq(mealPlanItems.recipeId, mealRecipes.id))
      .where(
        and(
          ownedBy(mealPlanItems, userId),
          ownedBy(mealPlans, userId),
          gte(mealPlanItems.date, dateFrom),
          lte(mealPlanItems.date, dateTo),
        ),
      ),
    db
      .select({ approvedPlans: count() })
      .from(mealPlans)
      .where(
        and(ownedBy(mealPlans, userId), eq(mealPlans.status, "approved")),
      ),
  ]);

  const planItems: ShoppingPlanItemInput[] = [];
  const recipesById = new Map<string, ShoppingRecipeInput>();
  let unapprovedMealCount = 0;

  for (const row of rows) {
    if (row.planStatus !== "approved") {
      unapprovedMealCount += 1;
      continue;
    }
    planItems.push({
      recipeId: row.recipeId,
      servings: row.servings,
      cookGroup: row.cookGroup,
    });
    if (!recipesById.has(row.recipeId)) {
      recipesById.set(row.recipeId, {
        id: row.recipeId,
        servings: row.recipeServings,
        ingredients: row.ingredients,
        deleted: row.deletedAt !== null,
      });
    }
  }

  return {
    planItems,
    recipesById,
    unapprovedMealCount,
    hasAnyApprovedPlan: approvedPlans > 0,
  };
}
