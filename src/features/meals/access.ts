import { and, count, eq, isNull, type SQL } from "drizzle-orm";
import {
  mealPlanItems,
  mealPlans,
  mealRoomMembers,
  mealRooms,
  mealShoppingItems,
  mealShoppingLists,
} from "@/db/schema";
// eslint-disable-next-line no-restricted-imports -- AD-1 (feat-0055): lớp kiểm quyền Phòng duy nhất, chỉ queries.ts và actions.ts import.
import { db } from "@/lib/db";
import { idSchema } from "@/lib/ownership";

export type MealScope = "private" | "room";

export type MyRoom = {
  roomId: string;
  name: string;
  ownerId: string;
  isOwner: boolean;
  memberCount: number;
};

export type ResolvedPlanScope =
  | {
      mode: "private";
      userId: string;
      roomId: null;
      isOwner: false;
      memberCount: 1;
      planWhere: SQL;
      shoppingListWhere: SQL;
    }
  | {
      mode: "room";
      userId: string;
      roomId: string;
      isOwner: boolean;
      memberCount: number;
      planWhere: SQL;
      shoppingListWhere: SQL;
    };

export class RoomAccessError extends Error {
  readonly code: "NOT_MEMBER" | "NOT_OWNER";
  constructor(code: "NOT_MEMBER" | "NOT_OWNER") {
    super(code);
    this.code = code;
  }
}

/** Phòng hiện tại của người dùng (mỗi người tối đa một Phòng); không ở Phòng nào thì trả null. */
export async function getMyRoom(userId: string): Promise<MyRoom | null> {
  const [row] = await db
    .select({
      roomId: mealRooms.id,
      name: mealRooms.name,
      ownerId: mealRooms.ownerId,
    })
    .from(mealRoomMembers)
    .innerJoin(mealRooms, eq(mealRoomMembers.roomId, mealRooms.id))
    .where(eq(mealRoomMembers.userId, userId));

  if (!row) return null;

  const [{ total }] = await db
    .select({ total: count() })
    .from(mealRoomMembers)
    .where(eq(mealRoomMembers.roomId, row.roomId));

  return {
    roomId: row.roomId,
    name: row.name,
    ownerId: row.ownerId,
    isOwner: row.ownerId === userId,
    memberCount: Number(total),
  };
}

/** Bắt buộc người dùng là thành viên hiện tại của `roomId`; ném RoomAccessError nếu không. */
export async function requireRoomMember(
  userId: string,
  roomId: string,
): Promise<MyRoom> {
  if (!idSchema.safeParse(roomId).success) {
    throw new RoomAccessError("NOT_MEMBER");
  }
  const room = await getMyRoom(userId);
  if (!room || room.roomId !== roomId) {
    throw new RoomAccessError("NOT_MEMBER");
  }
  return room;
}

/** Bắt buộc người dùng là chủ phòng hiện tại của `roomId`; ném RoomAccessError nếu không. */
export async function requireRoomOwner(
  userId: string,
  roomId: string,
): Promise<MyRoom> {
  const room = await requireRoomMember(userId, roomId);
  if (!room.isOwner) {
    throw new RoomAccessError("NOT_OWNER");
  }
  return room;
}

/**
 * Cửa kiểm quyền duy nhất cho phạm vi Riêng tư hoặc Phòng (AD-1).
 * - `private`: `user_id = userId AND room_id IS NULL`.
 * - `room`: `room_id = phòng hiện tại của userId`; nếu người dùng không còn ở Phòng nào trả `null`.
 */
export async function planScope(
  userId: string,
  scope: MealScope,
): Promise<ResolvedPlanScope | null> {
  if (scope === "private") {
    return {
      mode: "private",
      userId,
      roomId: null,
      isOwner: false,
      memberCount: 1,
      planWhere: and(eq(mealPlans.userId, userId), isNull(mealPlans.roomId))!,
      shoppingListWhere: and(
        eq(mealShoppingLists.userId, userId),
        isNull(mealShoppingLists.roomId),
      )!,
    };
  }

  const room = await getMyRoom(userId);
  if (!room) return null;

  return {
    mode: "room",
    userId,
    roomId: room.roomId,
    isOwner: room.isOwner,
    memberCount: room.memberCount,
    planWhere: eq(mealPlans.roomId, room.roomId),
    shoppingListWhere: eq(mealShoppingLists.roomId, room.roomId),
  };
}

/** Kiểm quyền truy cập một Thực đơn tuần theo id (riêng tư hoặc Phòng hiện tại). */
export async function accessPlanById(userId: string, planId: string) {
  if (!idSchema.safeParse(planId).success) return null;
  const [plan] = await db
    .select({
      id: mealPlans.id,
      userId: mealPlans.userId,
      roomId: mealPlans.roomId,
      weekStart: mealPlans.weekStart,
      mode: mealPlans.mode,
      weekendComplex: mealPlans.weekendComplex,
      people: mealPlans.people,
      busyDays: mealPlans.busyDays,
      status: mealPlans.status,
    })
    .from(mealPlans)
    .where(eq(mealPlans.id, planId));

  if (!plan) return null;
  if (plan.roomId === null) {
    return plan.userId === userId ? { plan, room: null as MyRoom | null } : null;
  }
  const room = await getMyRoom(userId);
  if (!room || room.roomId !== plan.roomId) return null;
  return { plan, room };
}

/** Kiểm quyền truy cập một món trong Thực đơn tuần theo itemId. */
export async function accessPlanItemById(userId: string, itemId: string) {
  if (!idSchema.safeParse(itemId).success) return null;
  const [row] = await db
    .select({
      id: mealPlanItems.id,
      planId: mealPlanItems.planId,
      date: mealPlanItems.date,
      slot: mealPlanItems.slot,
      recipeId: mealPlanItems.recipeId,
      servings: mealPlanItems.servings,
      cookGroup: mealPlanItems.cookGroup,
      position: mealPlanItems.position,
      planUserId: mealPlans.userId,
      planRoomId: mealPlans.roomId,
      weekStart: mealPlans.weekStart,
    })
    .from(mealPlanItems)
    .innerJoin(mealPlans, eq(mealPlanItems.planId, mealPlans.id))
    .where(eq(mealPlanItems.id, itemId));

  if (!row) return null;
  if (row.planRoomId === null) {
    return row.planUserId === userId ? { item: row, room: null as MyRoom | null } : null;
  }
  const room = await getMyRoom(userId);
  if (!room || room.roomId !== row.planRoomId) return null;
  return { item: row, room };
}

/** Kiểm quyền truy cập một Danh sách đi chợ theo listId. */
export async function accessShoppingListById(userId: string, listId: string) {
  if (!idSchema.safeParse(listId).success) return null;
  const [list] = await db
    .select({
      id: mealShoppingLists.id,
      userId: mealShoppingLists.userId,
      roomId: mealShoppingLists.roomId,
      name: mealShoppingLists.name,
      dateFrom: mealShoppingLists.dateFrom,
      dateTo: mealShoppingLists.dateTo,
    })
    .from(mealShoppingLists)
    .where(eq(mealShoppingLists.id, listId));

  if (!list) return null;
  if (list.roomId === null) {
    return list.userId === userId ? { list, room: null as MyRoom | null } : null;
  }
  const room = await getMyRoom(userId);
  if (!room || room.roomId !== list.roomId) return null;
  return { list, room };
}

/** Kiểm quyền truy cập một mục trong Danh sách đi chợ theo itemId. */
export async function accessShoppingItemById(userId: string, itemId: string) {
  if (!idSchema.safeParse(itemId).success) return null;
  const [row] = await db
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
      claimedAt: mealShoppingItems.claimedAt,
      position: mealShoppingItems.position,
      listUserId: mealShoppingLists.userId,
      listRoomId: mealShoppingLists.roomId,
    })
    .from(mealShoppingItems)
    .innerJoin(mealShoppingLists, eq(mealShoppingItems.listId, mealShoppingLists.id))
    .where(eq(mealShoppingItems.id, itemId));

  if (!row) return null;
  if (row.listRoomId === null) {
    return row.listUserId === userId ? { item: row, room: null as MyRoom | null } : null;
  }
  const room = await getMyRoom(userId);
  if (!room || room.roomId !== row.listRoomId) return null;
  return { item: row, room };
}
