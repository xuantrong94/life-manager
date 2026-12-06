import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  gt,
  inArray,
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
  mealRecipeImages,
  mealRecipes,
  mealRoomMembers,
  mealRooms,
  mealShoppingItems,
  mealShoppingLists,
  users,
} from "@/db/schema";
import type { SearchHit } from "@/lib/aggregate-types";
import { startOfWeek } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { idSchema, ownedBy } from "@/lib/ownership";
import { toSearchKey } from "@/lib/search-key";
import {
  accessShoppingListById,
  getMyRoom,
  type MealScope,
  planScope,
} from "./access";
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
    thumbnailImageId: row.thumbnailImageId,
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
  const key = toSearchKey(view.q);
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
  if (view.types.length > 0) where.push(inArray(mealRecipes.dishType, view.types));
  if (view.efforts.length > 0) {
    where.push(inArray(mealRecipes.effort, view.efforts));
  }
  if (view.keeps.length > 0) where.push(inArray(mealRecipes.keeps, view.keeps));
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

/**
 * Công thức của thư viện chung (chưa xóa) có tên khớp từ khóa (FR-41), mới nhất trước.
 * Không lọc theo chủ sở hữu (AD-1: thư viện dùng chung); nơi gọi phải đã qua requireUser().
 */
export async function searchRecipes(query: string): Promise<SearchHit[]> {
  const key = toSearchKey(query);
  if (!key) return [];
  const rows = await db
    .select({
      id: mealRecipes.id,
      name: mealRecipes.name,
      dishType: mealRecipes.dishType,
      servings: mealRecipes.servings,
    })
    .from(mealRecipes)
    .where(
      and(
        isNull(mealRecipes.deletedAt),
        like(mealRecipes.searchName, `%${key.replace(/[\\%_]/g, "\\$&")}%`),
      ),
    )
    .orderBy(desc(mealRecipes.createdAt), desc(mealRecipes.id));
  return rows.map((row) => ({
    source: "meals",
    sourceId: row.id,
    title: row.name,
    href: `/meals/recipes/${row.id}`,
    details: [
      t(`meals.dishTypes.${row.dishType as DishType}` as const),
      t("search.servings").replace("{count}", String(row.servings)),
    ],
  }));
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

/** Lấy dữ liệu nhị phân một ảnh công thức; ẩn ảnh của công thức đã xóa với người khác người tạo (AD-1). */
export async function getRecipeImage(userId: string, id: string) {
  if (!idSchema.safeParse(id).success) return null;
  const [row] = await db
    .select({
      data: mealRecipeImages.data,
      thumb: mealRecipeImages.thumb,
      mime: mealRecipeImages.mime,
      recipeUserId: mealRecipes.userId,
      recipeDeletedAt: mealRecipes.deletedAt,
    })
    .from(mealRecipeImages)
    .innerJoin(mealRecipes, eq(mealRecipeImages.recipeId, mealRecipes.id))
    .where(eq(mealRecipeImages.id, id));
  if (!row) return null;
  if (row.recipeDeletedAt !== null && row.recipeUserId !== userId) return null;
  return { data: row.data, thumb: row.thumb, mime: row.mime };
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
  roomId: string | null;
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

/** Thực đơn tuần theo phạm vi (Riêng tư hoặc Phòng hiện tại) kèm danh sách món và thông tin công thức. */
export async function getPlanForWeek(
  userId: string,
  weekStart: string,
  scope: MealScope = "private",
): Promise<MealPlanRecord | null> {
  const resolved = await planScope(userId, scope);
  if (!resolved) return null;

  const normalizedWeek = startOfWeek(weekStart);
  const [plan] = await db
    .select({
      id: mealPlans.id,
      roomId: mealPlans.roomId,
      weekStart: mealPlans.weekStart,
      mode: mealPlans.mode,
      weekendComplex: mealPlans.weekendComplex,
      people: mealPlans.people,
      busyDays: mealPlans.busyDays,
      status: mealPlans.status,
    })
    .from(mealPlans)
    .where(and(resolved.planWhere, eq(mealPlans.weekStart, normalizedWeek)));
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
    .where(eq(mealPlanItems.planId, plan.id))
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
    roomId: plan.roomId,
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
  claimedBy: string | null;
  claimedByName: string | null;
  position: number;
};

export type ShoppingListDetail = {
  id: string;
  roomId: string | null;
  name: string;
  dateFrom: string;
  dateTo: string;
  items: ShoppingItemRecord[];
};

/** Liệt kê tối đa 10 Danh sách đi chợ theo phạm vi (Riêng tư hoặc Phòng hiện tại) kèm tiến độ đã mua. */
export async function listShoppingLists(
  userId: string,
  scope: MealScope = "private",
): Promise<ShoppingListSummary[]> {
  const resolved = await planScope(userId, scope);
  if (!resolved) return [];

  const lists = await db
    .select({
      id: mealShoppingLists.id,
      name: mealShoppingLists.name,
      dateFrom: mealShoppingLists.dateFrom,
      dateTo: mealShoppingLists.dateTo,
    })
    .from(mealShoppingLists)
    .where(resolved.shoppingListWhere)
    .orderBy(desc(mealShoppingLists.createdAt), desc(mealShoppingLists.id));

  if (lists.length === 0) return [];

  const listIds = lists.map((l) => l.id);
  const counts = await db
    .select({
      listId: mealShoppingItems.listId,
      total: count(),
      bought: sql<number>`count(*) filter (where ${mealShoppingItems.bought})`,
    })
    .from(mealShoppingItems)
    .where(inArray(mealShoppingItems.listId, listIds))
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

/** Chi tiết một Danh sách đi chợ (riêng tư hoặc Phòng hiện tại); id hỏng hoặc không có quyền trả null. */
export async function getShoppingList(
  userId: string,
  id: string,
): Promise<ShoppingListDetail | null> {
  const access = await accessShoppingListById(userId, id);
  if (!access) return null;
  const { list } = access;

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
      claimedBy: mealShoppingItems.claimedBy,
      claimedByName: users.name,
      position: mealShoppingItems.position,
    })
    .from(mealShoppingItems)
    .leftJoin(users, eq(mealShoppingItems.claimedBy, users.id))
    .where(eq(mealShoppingItems.listId, list.id))
    .orderBy(asc(mealShoppingItems.position), asc(mealShoppingItems.id));

  return {
    id: list.id,
    roomId: list.roomId,
    name: list.name,
    dateFrom: list.dateFrom,
    dateTo: list.dateTo,
    items: rows.map((row) => ({
      ...row,
      claimedByName: row.claimedBy ? (row.claimedByName ?? null) : null,
      group: row.group as ShoppingGroup,
      source: row.source as "auto" | "manual",
    })),
  };
}

/**
 * Lấy tất cả các bữa thuộc tuần ĐÃ DUYỆT theo phạm vi (Riêng tư hoặc Phòng) trong khoảng `[dateFrom, dateTo]`,
 * kèm bản đồ Công thức (kể cả đã xóa mềm) và số bữa bị bỏ qua do thuộc tuần chưa duyệt.
 */
export async function listApprovedPlanItemsInRange(
  userId: string,
  dateFrom: string,
  dateTo: string,
  scope: MealScope = "private",
): Promise<{
  planItems: ShoppingPlanItemInput[];
  recipesById: Map<string, ShoppingRecipeInput>;
  unapprovedMealCount: number;
  hasAnyApprovedPlan: boolean;
}> {
  const resolved = await planScope(userId, scope);
  if (!resolved) {
    return {
      planItems: [],
      recipesById: new Map(),
      unapprovedMealCount: 0,
      hasAnyApprovedPlan: false,
    };
  }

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
          resolved.planWhere,
          gte(mealPlanItems.date, dateFrom),
          lte(mealPlanItems.date, dateTo),
        ),
      ),
    db
      .select({ approvedPlans: count() })
      .from(mealPlans)
      .where(and(resolved.planWhere, eq(mealPlans.status, "approved"))),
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

export type RoomMemberRecord = {
  userId: string;
  name: string;
  isOwner: boolean;
  isMe: boolean;
  joinedAt: string;
};

export type RoomOverview = {
  id: string;
  name: string;
  ownerId: string;
  isOwner: boolean;
  inviteCode: string | null;
  inviteExpiresAt: string | null;
  members: RoomMemberRecord[];
};

/** Tổng quan Phòng hiện tại của người dùng; mã mời chỉ trả cho chủ phòng. */
export async function getRoomOverview(
  userId: string,
): Promise<RoomOverview | null> {
  const myRoom = await getMyRoom(userId);
  if (!myRoom) return null;

  const [roomRow] = await db
    .select({
      id: mealRooms.id,
      name: mealRooms.name,
      ownerId: mealRooms.ownerId,
      inviteCode: mealRooms.inviteCode,
      inviteExpiresAt: mealRooms.inviteExpiresAt,
    })
    .from(mealRooms)
    .where(eq(mealRooms.id, myRoom.roomId));

  if (!roomRow) return null;

  const memberRows = await db
    .select({
      userId: mealRoomMembers.userId,
      name: users.name,
      joinedAt: mealRoomMembers.joinedAt,
    })
    .from(mealRoomMembers)
    .innerJoin(users, eq(mealRoomMembers.userId, users.id))
    .where(eq(mealRoomMembers.roomId, roomRow.id))
    .orderBy(asc(mealRoomMembers.joinedAt), asc(mealRoomMembers.id));

  const members: RoomMemberRecord[] = memberRows
    .map((m) => ({
      userId: m.userId,
      name: m.name,
      isOwner: m.userId === roomRow.ownerId,
      isMe: m.userId === userId,
      joinedAt: m.joinedAt.toISOString(),
    }))
    .sort((a, b) => {
      if (a.isOwner !== b.isOwner) return a.isOwner ? -1 : 1;
      return a.joinedAt.localeCompare(b.joinedAt);
    });

  return {
    id: roomRow.id,
    name: roomRow.name,
    ownerId: roomRow.ownerId,
    isOwner: myRoom.isOwner,
    inviteCode: myRoom.isOwner ? roomRow.inviteCode : null,
    inviteExpiresAt:
      myRoom.isOwner && roomRow.inviteExpiresAt
        ? roomRow.inviteExpiresAt.toISOString()
        : null,
    members,
  };
}

export type RoomMemberKcalRecord = {
  userId: string;
  name: string;
  targetKcal: number | null;
};

/**
 * Chỉ trả tên hiển thị và `target_kcal` của các thành viên trong Phòng hiện tại (FR-48, AD-1).
 * Tuyệt đối không truy vấn hay trả về bất kỳ số đo sức khỏe nào (chiều cao, cân nặng, năm sinh, giới tính, vận động).
 */
export async function listRoomMemberKcal(
  userId: string,
  roomId: string,
): Promise<RoomMemberKcalRecord[]> {
  const myRoom = await getMyRoom(userId);
  if (!myRoom || myRoom.roomId !== roomId) return [];

  const rows = await db
    .select({
      userId: mealRoomMembers.userId,
      name: users.name,
      targetKcal: mealHealthProfiles.targetKcal,
      joinedAt: mealRoomMembers.joinedAt,
    })
    .from(mealRoomMembers)
    .innerJoin(users, eq(mealRoomMembers.userId, users.id))
    .leftJoin(
      mealHealthProfiles,
      eq(mealHealthProfiles.userId, mealRoomMembers.userId),
    )
    .where(eq(mealRoomMembers.roomId, roomId))
    .orderBy(asc(mealRoomMembers.joinedAt), asc(mealRoomMembers.id));

  return rows.map((row) => ({
    userId: row.userId,
    name: row.name,
    targetKcal: row.targetKcal ?? null,
  }));
}

export type MealsDashboardSummary = {
  scope: MealScope;
  roomName: string | null;
  dinnerDishes: string[];
  shopping: {
    listId: string;
    boughtItems: number;
    totalItems: number;
  } | null;
};

/**
 * Tổng hợp Thực đơn cho Thẻ tổng quan Dashboard (AR7, FR-5, AD-1):
 * ưu tiên Phòng nếu người dùng đang ở Phòng, ngược lại dùng Riêng tư;
 * trả các món bữa tối hôm nay và danh sách đi chợ mới nhất bao gồm hôm nay; rỗng cả hai trả `null`.
 */
export async function getSummary(
  userId: string,
  today: string,
): Promise<MealsDashboardSummary | null> {
  const room = await getMyRoom(userId);
  const scope: MealScope = room ? "room" : "private";
  const weekStart = startOfWeek(today);

  const [plan, lists] = await Promise.all([
    getPlanForWeek(userId, weekStart, scope),
    listShoppingLists(userId, scope),
  ]);

  const dinnerDishes = plan
    ? [
        ...new Set(
          plan.items
            .filter((item) => item.date === today && item.slot === "dinner")
            .map((item) => item.recipeName),
        ),
      ]
    : [];

  const activeList = lists.find(
    (l) => l.dateFrom <= today && l.dateTo >= today,
  );
  const shopping = activeList
    ? {
        listId: activeList.id,
        boughtItems: activeList.boughtItems,
        totalItems: activeList.totalItems,
      }
    : null;

  if (dinnerDishes.length === 0 && shopping === null) {
    return null;
  }

  return {
    scope,
    roomName: room?.name ?? null,
    dinnerDishes,
    shopping,
  };
}
