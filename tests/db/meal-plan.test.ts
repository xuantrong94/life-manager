import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { mealPlanItems, mealPlans, mealRecipes } from "@/db/schema";
import {
  addPlanItemAction,
  createPlanAction,
  createRecipeAction,
  deletePlanAction,
  deleteRecipeAction,
  movePlanItemAction,
  removePlanItemAction,
  replacePlanItemAction,
  savePlanOptionsAction,
  setPlanServingsAction,
  setPlanStatusAction,
} from "@/features/meals/actions";
import { getPlanForWeek, listPlanRecipes } from "@/features/meals/queries";
import { addDays, startOfWeek, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

const currentMonday = () => startOfWeek(toLocalDate(new Date()));

async function seedRecipes() {
  const specs = [
    { name: "Cơm trắng", dishType: "starch", effort: "quick", keeps: "keeps" },
    { name: "Thịt kho trứng", dishType: "savory", effort: "quick", keeps: "keeps" },
    { name: "Cá chiên", dishType: "savory", effort: "quick", keeps: "eat_fresh" },
    { name: "Canh bí đỏ", dishType: "soup", effort: "quick", keeps: "keeps" },
    { name: "Rau muống xào", dishType: "vegetable", effort: "quick", keeps: "eat_fresh" },
    { name: "Phở bò", dishType: "one_bowl", effort: "quick", keeps: "keeps" },
  ] as const;
  const ids: Record<string, string> = {};
  for (const s of specs) {
    const res = await createRecipeAction({
      name: s.name,
      servings: 2,
      dishType: s.dishType,
      ingredients: [
        { name: "Thịt lợn nạc", qty: 200, unit: "g", toTaste: false, kind: "main" },
      ],
      steps: [{ title: "", text: "Nấu chín", imageIds: [] }],
      totalMinutes: 20,
      activeMinutes: 10,
      effort: s.effort,
      keeps: s.keeps,
      tags: [],
      sourceUrl: "",
    });
    if (!res.ok || !res.data.saved) throw new Error("seed recipe failed");
    ids[s.name] = res.data.id;
  }
  return ids;
}

beforeEach(async () => {
  await db.delete(mealPlanItems);
  await db.delete(mealPlans);
  await db.delete(mealRecipes);
  A = await createUser("plan-a");
  B = await createUser("plan-b");
  asUser(A);
});

afterAll(() => {
  asUser(null);
});

describe("cách ly dữ liệu Thực đơn tuần (AD-1)", () => {
  it("B không xem, sửa, duyệt hay xóa được thực đơn của A kể cả khi đoán id", async () => {
    const ids = await seedRecipes();
    const week = currentMonday();
    const created = await createPlanAction({
      weekStart: week,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      seed: 1,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const planA = await getPlanForWeek(A.id, week);
    expect(planA).not.toBeNull();
    expect(planA!.items.length).toBeGreaterThan(0);
    expect(JSON.stringify(planA)).not.toContain(A.id);

    // B không thấy thực đơn của A
    expect(await getPlanForWeek(B.id, week)).toBeNull();

    asUser(B);
    const notFound = { ok: false, error: { message: t("common.errors.notFound") } };
    const firstItem = planA!.items[0];
    expect(
      await savePlanOptionsAction({
        planId: planA!.id,
        mode: "complex",
        weekendComplex: false,
        people: 4,
        busyDays: [],
      }),
    ).toEqual(notFound);
    expect(
      await addPlanItemAction({
        planId: planA!.id,
        date: week,
        slot: "snack",
        recipeId: ids["Phở bò"],
      }),
    ).toEqual(notFound);
    expect(
      await replacePlanItemAction({
        itemId: firstItem.id,
        recipeId: ids["Cá chiên"],
      }),
    ).toEqual(notFound);
    expect(await removePlanItemAction({ itemId: firstItem.id })).toEqual(notFound);
    expect(
      await movePlanItemAction({
        itemId: firstItem.id,
        targetDate: week,
        targetSlot: "snack",
      }),
    ).toEqual(notFound);
    expect(
      await setPlanServingsAction({ itemId: firstItem.id, servings: 10 }),
    ).toEqual(notFound);
    expect(
      await setPlanStatusAction({ planId: planA!.id, status: "approved" }),
    ).toEqual(notFound);
    expect(await deletePlanAction({ planId: planA!.id })).toEqual(notFound);

    // Dữ liệu của A còn nguyên
    const stillA = await getPlanForWeek(A.id, week);
    expect(stillA!.items).toHaveLength(planA!.items.length);
  });
});

describe("một tuần một thực đơn, lập đồng thời và ghi đè", () => {
  it("hai lệnh createPlanAction đồng thời chỉ tạo đúng 1 thực đơn", async () => {
    await seedRecipes();
    const week = currentMonday();
    const payload = {
      weekStart: week,
      mode: "simple_dinner" as const,
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      seed: 10,
    };

    const [r1, r2] = await Promise.all([
      createPlanAction(payload),
      createPlanAction(payload),
    ]);
    const okCount = [r1, r2].filter((r) => r.ok).length;
    const failCount = [r1, r2].filter((r) => !r.ok).length;
    expect(okCount).toBe(1);
    expect(failCount).toBe(1);

    const rows = await db
      .select()
      .from(mealPlans)
      .where(eq(mealPlans.userId, A.id));
    expect(rows).toHaveLength(1);
  });

  it("overwrite=true thay toàn bộ món cũ và đưa về bản nháp", async () => {
    await seedRecipes();
    const week = currentMonday();
    const r1 = await createPlanAction({
      weekStart: week,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      seed: 1,
    });
    if (!r1.ok) throw new Error(r1.error.message);
    await setPlanStatusAction({ planId: r1.data.planId, status: "approved" });

    const r2 = await createPlanAction({
      weekStart: week,
      mode: "simple_morning",
      weekendComplex: false,
      people: 4,
      busyDays: [1, 2],
      seed: 2,
      overwrite: true,
    });
    expect(r2.ok).toBe(true);
    const plan = await getPlanForWeek(A.id, week);
    expect(plan!.id).toBe(r1.data.planId);
    expect(plan!.mode).toBe("simple_morning");
    expect(plan!.people).toBe(4);
    expect(plan!.status).toBe("draft");
  });

  it("chặn tuần quá khứ và tuần quá 8 tuần tới", async () => {
    await seedRecipes();
    const pastWeek = addDays(currentMonday(), -7);
    const farWeek = addDays(currentMonday(), 9 * 7);

    const pastRes = await createPlanAction({
      weekStart: pastWeek,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
    });
    expect(pastRes).toEqual({
      ok: false,
      error: { message: t("meals.plan.errors.pastWeek") },
    });

    const farRes = await createPlanAction({
      weekStart: farWeek,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
    });
    expect(farRes).toEqual({
      ok: false,
      error: { message: t("meals.plan.errors.tooFarAhead") },
    });
  });
});

describe("duyệt, tự về nháp, món dùng chung và công thức đã xóa", () => {
  it("duyệt rồi sửa món tự đưa về bản nháp; món dùng chung đổi/bỏ/suất theo cặp và không kéo được", async () => {
    const ids = await seedRecipes();
    const week = currentMonday();
    const created = await createPlanAction({
      weekStart: week,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      seed: 5,
    });
    if (!created.ok) throw new Error(created.error.message);

    // Duyệt
    const approved = await setPlanStatusAction({
      planId: created.data.planId,
      status: "approved",
    });
    expect(approved.ok).toBe(true);
    expect((await getPlanForWeek(A.id, week))!.status).toBe("approved");

    const plan = (await getPlanForWeek(A.id, week))!;
    const sharedItem = plan.items.find(
      (i) => i.cookGroup !== null && i.dishType === "savory",
    )!;
    expect(sharedItem).toBeDefined();

    // Món dùng chung không di chuyển được
    const moveShared = await movePlanItemAction({
      itemId: sharedItem.id,
      targetDate: week,
      targetSlot: "snack",
    });
    expect(moveShared).toEqual({
      ok: false,
      error: { message: t("meals.plan.errors.sharedCannotMove") },
    });

    // Đổi số suất món dùng chung → cập nhật cả cặp và tự đưa về draft
    const servRes = await setPlanServingsAction({
      itemId: sharedItem.id,
      servings: 6,
    });
    expect(servRes.ok).toBe(true);
    if (servRes.ok) {
      expect(servRes.data.updatedCount).toBe(2);
      expect(servRes.data.revertedToDraft).toBe(true);
    }
    expect((await getPlanForWeek(A.id, week))!.status).toBe("draft");

    // Đổi món dùng chung → đổi cả cặp
    const replaceRes = await replacePlanItemAction({
      itemId: sharedItem.id,
      recipeId: ids["Cá chiên"],
    });
    expect(replaceRes.ok).toBe(true);
    if (replaceRes.ok) expect(replaceRes.data.replacedCount).toBe(2);

    // Bỏ món dùng chung → bỏ cả cặp và trả snapshot để hoàn tác
    const removeRes = await removePlanItemAction({ itemId: sharedItem.id });
    expect(removeRes.ok).toBe(true);
    if (removeRes.ok) {
      expect(removeRes.data.removed).toHaveLength(2);
    }
  });

  it("công thức bị xóa mềm vẫn giữ chỗ với cờ recipeDeleted; không thêm được công thức đã xóa", async () => {
    const ids = await seedRecipes();
    const week = currentMonday();
    const created = await createPlanAction({
      weekStart: week,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      seed: 3,
    });
    if (!created.ok) throw new Error(created.error.message);

    // Xóa mềm Thịt kho trứng
    const delRes = await deleteRecipeAction({ id: ids["Thịt kho trứng"] });
    expect(delRes.ok).toBe(true);

    // Không còn trong listPlanRecipes
    const options = await listPlanRecipes();
    expect(options.find((r) => r.id === ids["Thịt kho trứng"])).toBeUndefined();

    // Nhưng vẫn giữ chỗ trong thực đơn tuần với recipeDeleted = true
    const plan = (await getPlanForWeek(A.id, week))!;
    const deletedItems = plan.items.filter(
      (i) => i.recipeId === ids["Thịt kho trứng"],
    );
    expect(deletedItems.length).toBeGreaterThan(0);
    expect(deletedItems.every((i) => i.recipeDeleted && i.kcalPerServing === null)).toBe(true);

    // Không thêm mới được công thức đã xóa
    const addDeleted = await addPlanItemAction({
      planId: plan.id,
      date: week,
      slot: "snack",
      recipeId: ids["Thịt kho trứng"],
    });
    expect(addDeleted).toEqual({
      ok: false,
      error: { message: t("meals.plan.errors.recipeNotFound") },
    });
  });
});
