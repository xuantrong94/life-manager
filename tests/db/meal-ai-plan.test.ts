import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

const ai = vi.hoisted(() => ({
  enabled: true,
  calls: 0,
  suggestOutcome: {
    kind: "ok",
    dishes: [{ name: "Trứng hấp", reason: "Nhẹ bụng", ingredients: ["trứng"] }],
  } as { kind: string; dishes?: unknown[] },
  planOutcome: { kind: "ok", slots: [] } as { kind: string; slots?: unknown[] },
}));

vi.mock("@/features/meals/ai", () => ({
  isAiEnabled: () => ai.enabled,
  suggestDishes: async () => {
    ai.calls += 1;
    return ai.suggestOutcome;
  },
  draftPlan: async () => {
    ai.calls += 1;
    return ai.planOutcome;
  },
}));

import {
  mealAiAttempts,
  mealPlanItems,
  mealPlans,
  mealRecipes,
} from "@/db/schema";
import {
  applyAiDraftAction,
  createPlanAction,
  createRecipeAction,
  deleteRecipeAction,
  draftPlanAction,
  restorePlanItemsAction,
  setPlanStatusAction,
  suggestDishesAction,
} from "@/features/meals/actions";
import { buildPlanSkeleton } from "@/features/meals/plan";
import { getAiQuota, getPlanForWeek } from "@/features/meals/queries";
import { MAX_AI_ASKS_PER_DAY } from "@/features/meals/suggest";
import { startOfWeek, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

const currentMonday = () => startOfWeek(toLocalDate(new Date()));

async function seedRecipes() {
  const specs = [
    { name: "Cơm trắng", dishType: "starch", effort: "quick", keeps: "keeps" },
    { name: "Thịt kho trứng", dishType: "savory", effort: "quick", keeps: "keeps" },
    { name: "Canh bí đỏ", dishType: "soup", effort: "quick", keeps: "keeps" },
    { name: "Cá chiên", dishType: "savory", effort: "quick", keeps: "eat_fresh" },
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
      steps: [{ title: "", text: "Nấu", imageIds: [] }],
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

function makeValidPicks(week: string, ids: Record<string, string>) {
  const skel = buildPlanSkeleton({
    weekStart: week,
    mode: "simple_dinner",
    weekendComplex: true,
    people: 2,
    busyDays: [1, 2, 3, 4, 5],
  });
  return skel.slots.map((s) => ({
    date: s.date,
    slot: s.slot,
    recipeIds: [ids["Cơm trắng"], ids["Thịt kho trứng"], ids["Canh bí đỏ"]],
  }));
}

beforeEach(async () => {
  await db.delete(mealPlanItems);
  await db.delete(mealPlans);
  await db.delete(mealAiAttempts);
  await db.delete(mealRecipes);
  ai.enabled = true;
  ai.calls = 0;
  A = await createUser("ai-plan-a");
  B = await createUser("ai-plan-b");
  asUser(A);
});

afterAll(() => asUser(null));

describe("hạn mức chung 10/24 giờ giữa 5.10 và 5.11 và gọi đồng thời", () => {
  it("dùng chung bộ đếm 10 lượt, thiếu khóa không trừ lượt, đồng thời ở lượt cuối chỉ 1 lọt", async () => {
    const ids = await seedRecipes();
    const week = currentMonday();
    const recipeIds = Object.values(ids);
    ai.planOutcome = { kind: "ok", slots: makeValidPicks(week, ids) };

    // Thiếu khóa không trừ lượt
    ai.enabled = false;
    const disabledRes = await draftPlanAction({
      weekStart: week,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      recipeIds,
    });
    expect(disabledRes).toEqual({ ok: true, data: { status: "disabled" } });
    expect(await getAiQuota(A.id)).toBe(MAX_AI_ASKS_PER_DAY);
    ai.enabled = true;

    // Gọi 5 lượt 5.10 (suggest) + 4 lượt 5.11 (plan) = 9 lượt
    for (let i = 0; i < 5; i += 1) {
      await suggestDishesAction({ goals: ["light"], otherGoal: "", ingredients: "" });
    }
    for (let i = 0; i < 4; i += 1) {
      const r = await draftPlanAction({
        weekStart: week,
        mode: "simple_dinner",
        weekendComplex: true,
        people: 2,
        busyDays: [1, 2, 3, 4, 5],
        recipeIds,
      });
      expect(r.ok).toBe(true);
    }
    expect(await getAiQuota(A.id)).toBe(1);

    // Gọi đồng thời ở lượt cuối cùng (mix 5.10 và 5.11) → chỉ 1 lọt
    const concurrent = await Promise.all([
      draftPlanAction({
        weekStart: week,
        mode: "simple_dinner",
        weekendComplex: true,
        people: 2,
        busyDays: [1, 2, 3, 4, 5],
        recipeIds,
      }),
      suggestDishesAction({ goals: ["quick"], otherGoal: "", ingredients: "" }),
      draftPlanAction({
        weekStart: week,
        mode: "simple_dinner",
        weekendComplex: true,
        people: 2,
        busyDays: [1, 2, 3, 4, 5],
        recipeIds,
      }),
    ]);
    const okCount = concurrent.filter((r) => r.ok && r.data.status === "ok").length;
    const quotaCount = concurrent.filter((r) => r.ok && r.data.status === "quota").length;
    expect(okCount).toBe(1);
    expect(quotaCount).toBe(2);

    const attempts = await db
      .select()
      .from(mealAiAttempts)
      .where(eq(mealAiAttempts.userId, A.id));
    expect(attempts).toHaveLength(MAX_AI_ASKS_PER_DAY);
    expect(attempts.some((a) => a.kind === "suggest")).toBe(true);
    expect(attempts.some((a) => a.kind === "plan")).toBe(true);

    // Lượt của B không bị ảnh hưởng
    asUser(B);
    expect(await getAiQuota(B.id)).toBe(MAX_AI_ASKS_PER_DAY);
  });
});

describe("draftPlanAction, applyAiDraftAction và restorePlanItemsAction", () => {
  it("dưới 50% hợp lệ báo lowQuality và không lưu; áp dụng bỏ món đã xóa, đưa về draft và Hoàn tác khôi phục", async () => {
    const ids = await seedRecipes();
    const week = currentMonday();
    const recipeIds = Object.values(ids);

    // Dưới 50% hợp lệ → lowQuality, chưa tạo plan trong DB
    ai.planOutcome = {
      kind: "ok",
      slots: [{ date: week, slot: "lunch", recipeIds: [ids["Cơm trắng"]] }],
    };
    const lowRes = await draftPlanAction({
      weekStart: week,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      recipeIds,
    });
    expect(lowRes.ok).toBe(true);
    if (lowRes.ok) expect(lowRes.data.status).toBe("lowQuality");
    expect(await getPlanForWeek(A.id, week)).toBeNull();

    // Tạo thực đơn cũ và duyệt (approved)
    const oldPlan = await createPlanAction({
      weekStart: week,
      mode: "complex",
      weekendComplex: true,
      people: 3,
      busyDays: [1, 2],
      seed: 1,
    });
    if (!oldPlan.ok) throw new Error(oldPlan.error.message);
    await setPlanStatusAction({ planId: oldPlan.data.planId, status: "approved" });
    const beforeCount = (await getPlanForWeek(A.id, week))!.items.length;

    // AI trả bản nháp hợp lệ
    ai.planOutcome = { kind: "ok", slots: makeValidPicks(week, ids) };
    const draftRes = await draftPlanAction({
      weekStart: week,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      recipeIds,
    });
    if (!draftRes.ok || draftRes.data.status !== "ok") {
      throw new Error("expected ok draft");
    }

    // Xóa mềm Canh bí đỏ trước khi bấm Áp dụng
    await deleteRecipeAction({ id: ids["Canh bí đỏ"] });

    // Không có overwrite → báo lỗi
    const noOverwrite = await applyAiDraftAction({
      weekStart: week,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      items: draftRes.data.items,
      overwrite: false,
    });
    expect(noOverwrite.ok).toBe(false);

    // Có overwrite → bỏ các món Canh bí đỏ đã xóa, đưa tuần về draft
    const applied = await applyAiDraftAction({
      weekStart: week,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
      items: draftRes.data.items,
      overwrite: true,
    });
    expect(applied.ok).toBe(true);
    if (!applied.ok) return;
    expect(applied.data.droppedDeletedCount).toBeGreaterThan(0);

    const afterApply = (await getPlanForWeek(A.id, week))!;
    expect(afterApply.status).toBe("draft");
    expect(
      afterApply.items.some((i) => i.recipeId === ids["Canh bí đỏ"]),
    ).toBe(false);

    // Hoàn tác → khôi phục trạng thái approved và các món cũ còn tồn tại
    const undone = await restorePlanItemsAction(applied.data.snapshot);
    expect(undone.ok).toBe(true);
    const restored = (await getPlanForWeek(A.id, week))!;
    expect(restored.status).toBe("approved");
    expect(restored.mode).toBe("complex");
    expect(restored.items.length).toBeGreaterThan(0);
    expect(restored.items.length).toBeLessThanOrEqual(beforeCount);

    // B không thấy thực đơn của A
    expect(await getPlanForWeek(B.id, week)).toBeNull();
  });
});
