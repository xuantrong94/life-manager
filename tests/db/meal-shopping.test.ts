import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import {
  mealPlanItems,
  mealPlans,
  mealRecipes,
  mealShoppingItems,
  mealShoppingLists,
} from "@/db/schema";
import {
  addPlanItemAction,
  createPlanAction,
  createRecipeAction,
  createShoppingListAction,
  deleteShoppingItemAction,
  deleteShoppingListAction,
  refreshShoppingListAction,
  removePlanItemAction,
  renameShoppingListAction,
  restoreShoppingListAction,
  saveShoppingItemAction,
  setPlanStatusAction,
  toggleShoppingItemAction,
} from "@/features/meals/actions";
import {
  getPlanForWeek,
  getShoppingList,
  listShoppingLists,
} from "@/features/meals/queries";
import { SHOPPING_MAX_LISTS } from "@/features/meals/shopping";
import { addDays, startOfWeek, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

const currentMonday = () => startOfWeek(toLocalDate(new Date()));

async function seedApprovedWeek() {
  const specs = [
    {
      name: "Cơm trắng",
      dishType: "starch",
      ingredients: [{ name: "Gạo trắng", qty: 200, unit: "g", toTaste: false, kind: "main" }],
    },
    {
      name: "Thịt kho trứng",
      dishType: "savory",
      ingredients: [
        { name: "Thịt ba chỉ", qty: 300, unit: "g", toTaste: false, kind: "main" },
        { name: "Nước mắm", qty: 2, unit: "thìa canh", toTaste: false, kind: "seasoning" },
      ],
    },
    {
      name: "Canh bí đỏ",
      dishType: "soup",
      ingredients: [{ name: "Bí đỏ", qty: 250, unit: "g", toTaste: false, kind: "main" }],
    },
  ] as const;
  const ids: Record<string, string> = {};
  for (const s of specs) {
    const res = await createRecipeAction({
      name: s.name,
      servings: 2,
      dishType: s.dishType,
      ingredients: [...s.ingredients],
      steps: [{ title: "", text: "Nấu", imageIds: [] }],
      totalMinutes: 20,
      activeMinutes: 10,
      effort: "quick",
      keeps: "keeps",
      tags: [],
      sourceUrl: "",
    });
    if (!res.ok || !res.data.saved) throw new Error("seed recipe failed");
    ids[s.name] = res.data.id;
  }

  const week = currentMonday();
  const planRes = await createPlanAction({
    weekStart: week,
    mode: "complex",
    weekendComplex: true,
    people: 2,
    busyDays: [1, 2, 3, 4, 5],
    seed: 1,
  });
  if (!planRes.ok) throw new Error(planRes.error.message);
  await setPlanStatusAction({ planId: planRes.data.planId, status: "approved" });
  return { week, planId: planRes.data.planId, ids };
}

beforeEach(async () => {
  await db.delete(mealShoppingItems);
  await db.delete(mealShoppingLists);
  await db.delete(mealPlanItems);
  await db.delete(mealPlans);
  await db.delete(mealRecipes);
  A = await createUser("shop-a");
  B = await createUser("shop-b");
  asUser(A);
});

afterAll(() => asUser(null));

describe("cách ly dữ liệu và chỉ lấy tuần đã duyệt, tối đa 14 ngày", () => {
  it("tuần chưa duyệt không tạo được; quá 14 ngày bị chặn; B không chạm được danh sách của A", async () => {
    const week = currentMonday();
    const rec = await createRecipeAction({
      name: "Thịt kho",
      servings: 2,
      dishType: "savory",
      ingredients: [{ name: "Thịt", qty: 200, unit: "g", toTaste: false, kind: "main" }],
      steps: [{ title: "", text: "Kho", imageIds: [] }],
      totalMinutes: 20,
      activeMinutes: 10,
      effort: "quick",
      keeps: "keeps",
      tags: [],
      sourceUrl: "",
    });
    if (!rec.ok || !rec.data.saved) throw new Error("seed");
    const draftPlan = await createPlanAction({
      weekStart: week,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [],
      seed: 1,
    });
    if (!draftPlan.ok) throw new Error("plan");

    // Quá 14 ngày (15 ngày gồm cả 2 đầu) → lỗi
    const tooLong = await createShoppingListAction({
      dateFrom: week,
      dateTo: addDays(week, 14),
    });
    expect(tooLong).toEqual({
      ok: false,
      error: { message: t("meals.shopping.errors.dateRange") },
    });

    // Tuần bản nháp → không có bữa đã duyệt
    const unapproved = await createShoppingListAction({
      dateFrom: week,
      dateTo: addDays(week, 6),
    });
    expect(unapproved).toEqual({
      ok: false,
      error: { message: t("meals.shopping.errors.noApprovedMeals") },
    });

    // Duyệt tuần rồi tạo thành công
    await setPlanStatusAction({ planId: draftPlan.data.planId, status: "approved" });
    const created = await createShoppingListAction({
      name: "Tuần này",
      dateFrom: week,
      dateTo: addDays(week, 6),
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const detailA = await getShoppingList(A.id, created.data.listId);
    expect(detailA).not.toBeNull();
    expect(detailA!.items.length).toBeGreaterThan(0);

    // B không xem hay sửa được
    asUser(B);
    expect(await listShoppingLists(B.id)).toEqual([]);
    expect(await getShoppingList(B.id, created.data.listId)).toBeNull();
    const notFound = { ok: false, error: { message: t("common.errors.notFound") } };
    expect(
      await renameShoppingListAction({ listId: created.data.listId, name: "Hack" }),
    ).toEqual(notFound);
    expect(
      await toggleShoppingItemAction({ itemId: detailA!.items[0].id, bought: true }),
    ).toEqual(notFound);
    expect(
      await deleteShoppingItemAction({ itemId: detailA!.items[0].id }),
    ).toEqual(notFound);
    expect(
      await deleteShoppingListAction({ listId: created.data.listId }),
    ).toEqual(notFound);
  });
});

describe("tối đa 10 danh sách và tạo đồng thời", () => {
  it("tạo đồng thời ở danh sách thứ 10 chỉ cho đúng 1 yêu cầu lọt", async () => {
    const { week } = await seedApprovedWeek();
    for (let i = 0; i < SHOPPING_MAX_LISTS - 1; i += 1) {
      const r = await createShoppingListAction({
        name: `List ${i + 1}`,
        dateFrom: week,
        dateTo: week,
      });
      expect(r.ok).toBe(true);
    }

    const concurrent = await Promise.all(
      [1, 2, 3].map((n) =>
        createShoppingListAction({
          name: `Race ${n}`,
          dateFrom: week,
          dateTo: week,
        }),
      ),
    );
    expect(concurrent.filter((r) => r.ok)).toHaveLength(1);
    expect(concurrent.filter((r) => !r.ok)).toHaveLength(2);
    expect(await listShoppingLists(A.id)).toHaveLength(SHOPPING_MAX_LISTS);
  });
});

describe("cập nhật từ thực đơn, giữ mục tay/đã mua, còn thiếu và Hoàn tác xóa danh sách", () => {
  it("refresh giữ mục tay & đã mua, tính boughtQty khi lượng tăng, hỏi xóa staleItems; xóa + Hoàn tác khôi phục", async () => {
    const { week, planId, ids } = await seedApprovedWeek();
    const created = await createShoppingListAction({
      name: "Đi chợ T2",
      dateFrom: week,
      dateTo: week,
    });
    if (!created.ok) throw new Error(created.error.message);
    const listId = created.data.listId;

    // Thêm 1 mục tay
    const manualRes = await saveShoppingItemAction({
      listId,
      name: "Nước mắm ngon",
      qty: 1,
      unit: "chai",
      group: "other",
    });
    expect(manualRes.ok).toBe(true);

    // Tick Đã mua cho Thịt ba chỉ
    const before = (await getShoppingList(A.id, listId))!;
    const pork = before.items.find((i) => i.nameKey === "thit ba chi")!;
    expect(pork).toBeDefined();
    await toggleShoppingItemAction({ itemId: pork.id, bought: true });

    // Sửa thực đơn T2: thêm thêm 1 bữa Thịt kho trứng (tăng lượng thịt) và bỏ Canh bí đỏ (tạo stale item)
    await addPlanItemAction({
      planId,
      date: week,
      slot: "snack",
      recipeId: ids["Thịt kho trứng"],
      servings: 2,
    });
    const plan = (await getPlanForWeek(A.id, week))!;
    const soupItems = plan.items.filter(
      (i) => i.date === week && i.recipeId === ids["Canh bí đỏ"],
    );
    for (const s of soupItems) {
      await removePlanItemAction({ itemId: s.id });
    }
    await setPlanStatusAction({ planId, status: "approved" });

    // Refresh lần 1 (removeStale=false) → cập nhật lượng thịt, giữ boughtQty cũ, giữ mục tay, báo Bí đỏ là stale
    const ref1 = await refreshShoppingListAction({ listId, removeStale: false });
    expect(ref1.ok).toBe(true);
    if (!ref1.ok) return;
    expect(ref1.data.staleItems.some((s) => s.name === "Bí đỏ")).toBe(true);

    const mid = (await getShoppingList(A.id, listId))!;
    const porkMid = mid.items.find((i) => i.nameKey === "thit ba chi")!;
    expect(porkMid.bought).toBe(true);
    expect(porkMid.boughtQty).toBe(pork.qty);
    expect(porkMid.qty!).toBeGreaterThan(pork.qty!);
    expect(mid.items.some((i) => i.source === "manual" && i.name === "Nước mắm ngon")).toBe(true);

    // Refresh lần 2 (removeStale=true) → xóa Bí đỏ
    const ref2 = await refreshShoppingListAction({ listId, removeStale: true });
    expect(ref2.ok).toBe(true);
    if (ref2.ok) expect(ref2.data.removedCount).toBeGreaterThan(0);

    // Xóa danh sách + Hoàn tác
    const del = await deleteShoppingListAction({ listId });
    expect(del.ok).toBe(true);
    if (!del.ok) return;
    expect(await listShoppingLists(A.id)).toHaveLength(0);

    const restored = await restoreShoppingListAction(del.data.snapshot);
    expect(restored.ok).toBe(true);
    expect(await listShoppingLists(A.id)).toHaveLength(1);
  });
});
