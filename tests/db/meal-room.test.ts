import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import {
  mealHealthProfiles,
  mealPlans,
  mealRecipes,
  mealRooms,
  mealShoppingLists,
} from "@/db/schema";
import {
  addPlanItemAction,
  claimShoppingItemAction,
  createInviteAction,
  createPlanAction,
  createRecipeAction,
  createRoomAction,
  createShoppingListAction,
  deleteRoomAction,
  joinRoomAction,
  leaveRoomAction,
  releaseShoppingItemAction,
  removeMemberAction,
  saveHealthProfileAction,
  setPlanStatusAction,
  toggleShoppingItemAction,
  transferOwnerAction,
} from "@/features/meals/actions";
import {
  getPlanForWeek,
  getRoomOverview,
  getShoppingList,
  listRoomMemberKcal,
  listShoppingLists,
} from "@/features/meals/queries";
import { ROOM_MAX_MEMBERS } from "@/features/meals/room";
import { addDays, startOfWeek, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let owner: TestUser;
let member: TestUser;
let outsider: TestUser;
const extraUsers: TestUser[] = [];

const currentMonday = () => startOfWeek(toLocalDate(new Date()));

async function seedRecipes() {
  const ids: string[] = [];
  const specs = [
    {
      name: "Cơm trắng phòng",
      dishType: "starch",
      ingredients: [{ name: "Gạo", qty: 200, unit: "g", toTaste: false, kind: "main" }],
    },
    {
      name: "Thịt rang phòng",
      dishType: "savory",
      ingredients: [{ name: "Thịt ba chỉ", qty: 300, unit: "g", toTaste: false, kind: "main" }],
    },
    {
      name: "Canh bí phòng",
      dishType: "soup",
      ingredients: [{ name: "Bí đao", qty: 250, unit: "g", toTaste: false, kind: "main" }],
    },
  ] as const;
  for (const s of specs) {
    const r = await createRecipeAction({
      name: s.name,
      servings: 2,
      dishType: s.dishType,
      ingredients: [...s.ingredients],
      steps: [{ title: "", text: "Nấu chín.", imageIds: [] }],
      totalMinutes: 20,
      activeMinutes: 10,
      effort: "quick",
      keeps: "keeps",
      tags: [],
      sourceUrl: "",
    });
    if (!r.ok || !r.data.saved) throw new Error("seed recipe failed");
    ids.push(r.data.id);
  }
  return ids;
}

beforeEach(async () => {
  await db.delete(mealRooms);
  await db.delete(mealShoppingLists);
  await db.delete(mealPlans);
  await db.delete(mealRecipes);
  await db.delete(mealHealthProfiles);
  owner = await createUser("Chủ Bếp");
  member = await createUser("Bạn Cùng Bếp");
  outsider = await createUser("Người Ngoài");
  asUser(owner);
});

afterAll(async () => {
  await db.delete(mealRooms);
  await db.delete(mealShoppingLists);
  await db.delete(mealPlans);
  await db.delete(mealRecipes);
  await db.delete(mealHealthProfiles);
  void extraUsers;
});

describe("Nấu cùng nhau — Phòng, mã mời, phân quyền và nhận mua", () => {
  it("mỗi người tối đa 1 Phòng, đổi mã mời vô hiệu mã cũ, mã sai/hết hạn/đủ 8 người cùng một lỗi chung", async () => {
    const created = await createRoomAction({ name: "Bếp nhà mình" });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // Không tạo thêm Phòng thứ 2
    const second = await createRoomAction({ name: "Bếp khác" });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.message).toBe(t("meals.room.errors.alreadyInRoom"));

    // Đổi mã mời: mã cũ không dùng được nữa
    const oldCode = created.data.inviteCode;
    const rotated = await createInviteAction({ roomId: created.data.roomId });
    expect(rotated.ok).toBe(true);
    if (!rotated.ok) return;
    expect(rotated.data.inviteCode).not.toBe(oldCode);

    asUser(member);
    const badOld = await joinRoomAction({ code: oldCode });
    expect(badOld.ok).toBe(false);
    if (!badOld.ok) expect(badOld.error.message).toBe(t("meals.room.errors.invalidInvite"));

    // Thành viên không được đổi mã
    const memberRotate = await createInviteAction({ roomId: created.data.roomId });
    expect(memberRotate.ok).toBe(false);

    // Dùng mã mới -> vào thành công
    const joined = await joinRoomAction({ code: rotated.data.inviteCode });
    expect(joined.ok).toBe(true);

    // Thành viên không xem được mã mời trong getRoomOverview
    const memberOverview = await getRoomOverview(member.id);
    expect(memberOverview?.isOwner).toBe(false);
    expect(memberOverview?.inviteCode).toBeNull();

    // Mã hết hạn -> báo lỗi chung
    await db
      .update(mealRooms)
      .set({ inviteExpiresAt: new Date(Date.now() - 60_000) })
      .where(eq(mealRooms.id, created.data.roomId));
    asUser(outsider);
    const expiredJoin = await joinRoomAction({ code: rotated.data.inviteCode });
    expect(expiredJoin.ok).toBe(false);
    if (!expiredJoin.ok) {
      expect(expiredJoin.error.message).toBe(t("meals.room.errors.invalidInvite"));
    }

    // Gia hạn lại rồi lấp đầy 8 thành viên -> người thứ 9 bị chặn với cùng lỗi chung
    await db
      .update(mealRooms)
      .set({ inviteExpiresAt: new Date(Date.now() + 86_400_000) })
      .where(eq(mealRooms.id, created.data.roomId));

    for (let i = 2; i < ROOM_MAX_MEMBERS; i++) {
      const u = await createUser(`Thành viên ${i + 1}`);
      extraUsers.push(u);
      asUser(u);
      const r = await joinRoomAction({ code: rotated.data.inviteCode });
      expect(r.ok).toBe(true);
    }

    asUser(outsider);
    const fullJoin = await joinRoomAction({ code: rotated.data.inviteCode });
    expect(fullJoin.ok).toBe(false);
    if (!fullJoin.ok) {
      expect(fullJoin.error.message).toBe(t("meals.room.errors.invalidInvite"));
    }
  });

  it("chủ phòng không rời được trước khi chuyển quyền; xóa Phòng cần gõ đúng tên và cascade dữ liệu Phòng", async () => {
    const recipeIds = await seedRecipes();
    const created = await createRoomAction({ name: "Bếp 302" });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const { roomId, inviteCode } = created.data;

    asUser(member);
    expect((await joinRoomAction({ code: inviteCode })).ok).toBe(true);

    // Tạo thực đơn Riêng tư và thực đơn Phòng cùng tuần
    asUser(owner);
    const mon = currentMonday();
    const privPlan = await createPlanAction({
      scope: "private",
      weekStart: mon,
      mode: "complex",
      weekendComplex: true,
      people: 1,
      busyDays: [],
    });
    expect(privPlan.ok).toBe(true);

    const roomPlan = await createPlanAction({
      scope: "room",
      weekStart: mon,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [],
    });
    expect(roomPlan.ok).toBe(true);

    // Chủ phòng không thể rời trực tiếp
    const ownerLeave = await leaveRoomAction({ roomId });
    expect(ownerLeave.ok).toBe(false);
    if (!ownerLeave.ok) {
      expect(ownerLeave.error.message).toBe(t("meals.room.errors.ownerCannotLeave"));
    }

    // Chuyển quyền cho member -> chủ cũ rời được
    const transferred = await transferOwnerAction({
      roomId,
      newOwnerUserId: member.id,
    });
    expect(transferred.ok).toBe(true);

    const oldOwnerLeave = await leaveRoomAction({ roomId });
    expect(oldOwnerLeave.ok).toBe(true);

    // Chủ cũ mất quyền xem thực đơn Phòng ngay, nhưng thực đơn Riêng tư vẫn còn
    expect(await getPlanForWeek(owner.id, mon, "room")).toBeNull();
    expect(await getPlanForWeek(owner.id, mon, "private")).not.toBeNull();

    // Chủ mới xóa Phòng: sai tên bị chặn, đúng tên xóa sạch thực đơn Phòng
    asUser(member);
    const badDelete = await deleteRoomAction({ roomId, confirmName: "Sai tên" });
    expect(badDelete.ok).toBe(false);
    if (!badDelete.ok) {
      expect(badDelete.error.message).toBe(t("meals.room.errors.confirmNameMismatch"));
    }

    const goodDelete = await deleteRoomAction({ roomId, confirmName: "Bếp 302" });
    expect(goodDelete.ok).toBe(true);
    expect(await getPlanForWeek(member.id, mon, "room")).toBeNull();
    // Thực đơn riêng tư của owner vẫn còn nguyên
    expect(await getPlanForWeek(owner.id, mon, "private")).not.toBeNull();
    void recipeIds;
  });

  it("chống rò quyền đủ vai trò (chủ, thành viên, ngoài, bị xóa) trên Thực đơn tuần và Đi chợ", async () => {
    const recipeIds = await seedRecipes();
    const created = await createRoomAction({ name: "Bếp Chung" });
    if (!created.ok) throw new Error("create room failed");
    const { roomId, inviteCode } = created.data;

    asUser(member);
    expect((await joinRoomAction({ code: inviteCode })).ok).toBe(true);

    const mon = currentMonday();
    asUser(owner);
    const planRes = await createPlanAction({
      scope: "room",
      weekStart: mon,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [],
    });
    expect(planRes.ok).toBe(true);
    if (!planRes.ok) return;

    // Thành viên xem và thêm món + duyệt thực đơn Phòng
    asUser(member);
    const planForMember = await getPlanForWeek(member.id, mon, "room");
    expect(planForMember?.id).toBe(planRes.data.planId);
    const added = await addPlanItemAction({
      planId: planRes.data.planId,
      date: mon,
      slot: "snack",
      recipeId: recipeIds[0],
      servings: 2,
    });
    expect(added.ok).toBe(true);
    expect(
      (await setPlanStatusAction({ planId: planRes.data.planId, status: "approved" })).ok,
    ).toBe(true);

    // Thành viên tạo Danh sách đi chợ của Phòng
    const listRes = await createShoppingListAction({
      scope: "room",
      name: "Đi chợ tuần",
      dateFrom: mon,
      dateTo: addDays(mon, 2),
    });
    expect(listRes.ok).toBe(true);
    if (!listRes.ok) return;

    // Chủ phòng thấy món snack do thành viên thêm và thấy Danh sách đi chợ của Phòng
    const planForOwner = await getPlanForWeek(owner.id, mon, "room");
    expect(planForOwner?.items.some((i) => i.slot === "snack")).toBe(true);
    const ownerRoomLists = await listShoppingLists(owner.id, "room");
    expect(ownerRoomLists.some((l) => l.id === listRes.data.listId)).toBe(true);
    // Danh sách đi chợ Riêng tư của chủ phòng vẫn rỗng
    expect(await listShoppingLists(owner.id, "private")).toHaveLength(0);

    // Người ngoài không đọc/ghi được
    asUser(outsider);
    expect(await getPlanForWeek(outsider.id, mon, "room")).toBeNull();
    expect(await getShoppingList(outsider.id, listRes.data.listId)).toBeNull();
    expect(
      (
        await addPlanItemAction({
          planId: planRes.data.planId,
          date: mon,
          slot: "snack",
          recipeId: recipeIds[0],
        })
      ).ok,
    ).toBe(false);

    // Chủ phòng xóa thành viên -> thành viên mất quyền ngay, dữ liệu Phòng ở lại
    asUser(owner);
    expect(
      (await removeMemberAction({ roomId, memberUserId: member.id })).ok,
    ).toBe(true);

    asUser(member);
    expect(await getPlanForWeek(member.id, mon, "room")).toBeNull();
    expect(await getShoppingList(member.id, listRes.data.listId)).toBeNull();
    expect(
      (
        await setPlanStatusAction({
          planId: planRes.data.planId,
          status: "draft",
        })
      ).ok,
    ).toBe(false);

    // Chủ phòng vẫn còn nguyên dữ liệu Phòng
    expect(await getShoppingList(owner.id, listRes.data.listId)).not.toBeNull();
  });

  it("Để mình mua nguyên tử khi 2 người bấm cùng lúc; chỉ người nhận mới tick Đã mua; chủ phòng bỏ nhận thay được", async () => {
    await seedRecipes();
    const created = await createRoomAction({ name: "Bếp Đi Chợ" });
    if (!created.ok) throw new Error("create room failed");

    asUser(member);
    expect((await joinRoomAction({ code: created.data.inviteCode })).ok).toBe(true);

    const mon = currentMonday();
    asUser(owner);
    const planRes = await createPlanAction({
      scope: "room",
      weekStart: mon,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [],
    });
    if (!planRes.ok) throw new Error("plan failed");
    await setPlanStatusAction({ planId: planRes.data.planId, status: "approved" });

    const listRes = await createShoppingListAction({
      scope: "room",
      name: "Đi chợ chung",
      dateFrom: mon,
      dateTo: addDays(mon, 1),
    });
    if (!listRes.ok) throw new Error("list failed");

    const detail = await getShoppingList(owner.id, listRes.data.listId);
    expect(detail && detail.items.length > 0).toBe(true);
    const targetItem = detail!.items[0];

    // Chưa ai nhận -> không ai tick Đã mua được trong Phòng
    const tickUnclaimed = await toggleShoppingItemAction({
      itemId: targetItem.id,
      bought: true,
    });
    expect(tickUnclaimed.ok).toBe(false);
    if (!tickUnclaimed.ok) {
      expect(tickUnclaimed.error.message).toBe(t("meals.room.errors.notClaimer"));
    }

    // 2 người cùng bấm Để mình mua (gọi trực tiếp song song) -> chỉ 1 người thắng
    const [r1, r2] = await Promise.all([
      (async () => {
        asUser(member);
        return claimShoppingItemAction({ itemId: targetItem.id });
      })(),
      (async () => {
        asUser(owner);
        return claimShoppingItemAction({ itemId: targetItem.id });
      })(),
    ]);
    const okCount = [r1, r2].filter((r) => r.ok).length;
    expect(okCount).toBe(1);

    // Chủ phòng bỏ nhận thay (nếu member đang giữ) hoặc member nhận lại rồi thử tick
    const afterClaim = await getShoppingList(owner.id, listRes.data.listId);
    const claimedItem = afterClaim!.items.find((i) => i.id === targetItem.id)!;
    expect(claimedItem.claimedBy).not.toBeNull();
    expect(claimedItem.claimedByName).not.toBeNull();

    // Đảm bảo member đang giữ để test quyền tick & chủ phòng bỏ nhận thay
    asUser(owner);
    if (claimedItem.claimedBy === owner.id) {
      expect((await releaseShoppingItemAction({ itemId: targetItem.id })).ok).toBe(true);
      asUser(member);
      expect((await claimShoppingItemAction({ itemId: targetItem.id })).ok).toBe(true);
    }

    // Chủ phòng không thể tick mục do member nhận
    asUser(owner);
    expect(
      (await toggleShoppingItemAction({ itemId: targetItem.id, bought: true })).ok,
    ).toBe(false);

    // Chủ phòng có thể bỏ nhận thay khi chưa mua
    expect((await releaseShoppingItemAction({ itemId: targetItem.id })).ok).toBe(true);

    // Member nhận lại và tick Đã mua thành công
    asUser(member);
    expect((await claimShoppingItemAction({ itemId: targetItem.id })).ok).toBe(true);
    expect(
      (await toggleShoppingItemAction({ itemId: targetItem.id, bought: true })).ok,
    ).toBe(true);
  });

  it("listRoomMemberKcal chỉ trả tên và targetKcal (không lộ số đo sức khỏe) và chặn người ngoài", async () => {
    const created = await createRoomAction({ name: "Bếp Calo" });
    if (!created.ok) throw new Error("create room failed");

    await saveHealthProfileAction({
      mode: "computed",
      eligible: "no",
      birthYear: 1995,
      sex: "male",
      heightCm: 175,
      weightKg: 70,
      activityLevel: "moderate",
    });

    asUser(member);
    await joinRoomAction({ code: created.data.inviteCode });

    const cards = await listRoomMemberKcal(member.id, created.data.roomId);
    expect(cards).toHaveLength(2);
    for (const c of cards) {
      expect(Object.keys(c).sort()).toEqual(["name", "targetKcal", "userId"]);
    }
    const ownerCard = cards.find((c) => c.userId === owner.id);
    const memberCard = cards.find((c) => c.userId === member.id);
    expect(ownerCard?.targetKcal).toBeGreaterThan(1500);
    expect(memberCard?.targetKcal).toBeNull();

    // Người ngoài nhận mảng rỗng
    expect(await listRoomMemberKcal(outsider.id, created.data.roomId)).toEqual([]);
  });
});
