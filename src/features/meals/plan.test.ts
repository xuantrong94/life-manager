import { describe, expect, it } from "vitest";
import {
  AI_PLAN_MAX_RECIPES,
  AI_PLAN_MIN_RECIPES,
  AI_PLAN_MIN_VALID_RATIO,
  buildPlanSkeleton,
  expandAiPlan,
  findRepeatedRecipes,
  isWeekEditable,
  PLAN_MODES,
  PLAN_PEOPLE_MAX,
  PLAN_SLOTS,
  planDayKcal,
  planWeek,
  type PlanRecipeCandidate,
  validateAiPlan,
} from "./plan";

const WEEK_START = "2026-11-30"; // Thứ Hai 30/11/2026

function buildLibrary(): PlanRecipeCandidate[] {
  const list: PlanRecipeCandidate[] = [
    { id: "st-1", dishType: "starch", effort: "quick", keeps: "keeps" },
    { id: "st-2", dishType: "starch", effort: "medium", keeps: "keeps" },
  ];
  for (let i = 1; i <= 10; i += 1) {
    list.push({
      id: `sav-q-${i}`,
      dishType: "savory",
      effort: "quick",
      keeps: i <= 8 ? "keeps" : "eat_fresh",
    });
  }
  for (let i = 1; i <= 6; i += 1) {
    list.push({
      id: `sav-e-${i}`,
      dishType: "savory",
      effort: i % 2 === 0 ? "medium" : "elaborate",
      keeps: "keeps",
    });
  }
  for (let i = 1; i <= 8; i += 1) {
    list.push({
      id: `soup-q-${i}`,
      dishType: i % 2 === 0 ? "soup" : "vegetable",
      effort: "quick",
      keeps: i <= 6 ? "keeps" : "eat_fresh",
    });
  }
  for (let i = 1; i <= 4; i += 1) {
    list.push({
      id: `bowl-q-${i}`,
      dishType: "one_bowl",
      effort: "quick",
      keeps: "keeps",
    });
  }
  list.push({ id: "sn-1", dishType: "snack", effort: "quick", keeps: "keeps" });
  return list;
}

describe("planWeek", () => {
  it("hằng số khớp đặc tả", () => {
    expect(PLAN_MODES).toEqual(["simple_dinner", "simple_morning", "complex"]);
    expect(PLAN_SLOTS).toEqual(["lunch", "dinner", "snack"]);
    expect(PLAN_PEOPLE_MAX).toBe(20);
  });

  it("Đơn giản nấu tối (weekendComplex=true): tối D nối trưa D+1, trưa T2 tự nấu, cuối tuần độc lập", () => {
    const recipes = buildLibrary();
    const res = planWeek(
      recipes,
      {
        weekStart: "2026-12-02", // Thứ Tư → chuẩn hóa về 2026-11-30
        mode: "simple_dinner",
        weekendComplex: true,
        people: 2,
        busyDays: [1, 2, 3, 4, 5],
      },
      42,
    );

    expect(res.weekStart).toBe(WEEK_START);
    expect(res.missingSlots).toEqual([]);
    // Không có bữa phụ hay bữa sáng
    expect(res.items.every((it) => it.slot === "lunch" || it.slot === "dinner")).toBe(true);

    // Trưa Thứ Hai tự nấu, 2 suất, cookGroup = null
    const monLunch = res.items.filter(
      (it) => it.date === "2026-11-30" && it.slot === "lunch",
    );
    expect(monLunch).toHaveLength(3);
    expect(monLunch.every((it) => it.cookGroup === null && it.servings === 2)).toBe(true);

    // Tối T2 và Trưa T3 cùng cookGroup = "2026-11-30:dinner", 4 suất
    const monDinner = res.items.filter(
      (it) => it.date === "2026-11-30" && it.slot === "dinner",
    );
    const tueLunch = res.items.filter(
      (it) => it.date === "2026-12-01" && it.slot === "lunch",
    );
    expect(monDinner).toHaveLength(3);
    expect(tueLunch).toHaveLength(3);
    expect(monDinner.map((i) => i.recipeId)).toEqual(tueLunch.map((i) => i.recipeId));
    expect(monDinner.every((i) => i.cookGroup === "2026-11-30:dinner" && i.servings === 4)).toBe(true);
    expect(tueLunch.every((i) => i.cookGroup === "2026-11-30:dinner" && i.servings === 4)).toBe(true);

    // Tối T6 không nối Trưa T7 vì cuối tuần Phức tạp
    const friDinner = res.items.filter(
      (it) => it.date === "2026-12-04" && it.slot === "dinner",
    );
    const satLunch = res.items.filter(
      (it) => it.date === "2026-12-05" && it.slot === "lunch",
    );
    expect(friDinner.every((i) => i.cookGroup === null && i.servings === 2)).toBe(true);
    expect(satLunch.every((i) => i.cookGroup === null && i.servings === 2)).toBe(true);
  });

  it("Đơn giản nấu tối (weekendComplex=false): nối cả T6→T7 và T7→CN, tối CN độc lập", () => {
    const recipes = buildLibrary();
    const res = planWeek(
      recipes,
      {
        weekStart: WEEK_START,
        mode: "simple_dinner",
        weekendComplex: false,
        people: 3,
        busyDays: [1, 2, 3, 4, 5],
      },
      7,
    );

    const satDinner = res.items.filter(
      (it) => it.date === "2026-12-05" && it.slot === "dinner",
    );
    const sunLunch = res.items.filter(
      (it) => it.date === "2026-12-06" && it.slot === "lunch",
    );
    const sunDinner = res.items.filter(
      (it) => it.date === "2026-12-06" && it.slot === "dinner",
    );
    expect(satDinner.every((i) => i.cookGroup === "2026-12-05:dinner" && i.servings === 6)).toBe(true);
    expect(sunLunch.every((i) => i.cookGroup === "2026-12-05:dinner" && i.servings === 6)).toBe(true);
    expect(sunDinner.every((i) => i.cookGroup === null && i.servings === 3)).toBe(true);
  });

  it("Đơn giản nấu tối: món Nên ăn ngay (eat_fresh) chỉ ở tối D, không vào trưa D+1", () => {
    const recipes: PlanRecipeCandidate[] = [
      { id: "st", dishType: "starch", effort: "quick", keeps: "keeps" },
      { id: "sav-fresh", dishType: "savory", effort: "quick", keeps: "eat_fresh" },
      { id: "soup-keep", dishType: "soup", effort: "quick", keeps: "keeps" },
    ];
    const res = planWeek(
      recipes,
      {
        weekStart: WEEK_START,
        mode: "simple_dinner",
        weekendComplex: true,
        people: 2,
        busyDays: [1, 2, 3, 4, 5],
      },
      1,
    );

    const monDinner = res.items.filter(
      (it) => it.date === "2026-11-30" && it.slot === "dinner",
    );
    const tueLunch = res.items.filter(
      (it) => it.date === "2026-12-01" && it.slot === "lunch",
    );
    const freshInDinner = monDinner.find((i) => i.recipeId === "sav-fresh");
    expect(freshInDinner).toBeDefined();
    expect(freshInDinner?.cookGroup).toBeNull();
    expect(freshInDinner?.servings).toBe(2);
    expect(tueLunch.find((i) => i.recipeId === "sav-fresh")).toBeUndefined();
    expect(tueLunch.map((i) => i.recipeId)).toEqual(["st", "soup-keep"]);
  });

  it("Đơn giản nấu sáng: trưa D và tối D cùng cookGroup và số suất = người × 2", () => {
    const recipes = buildLibrary();
    const res = planWeek(
      recipes,
      {
        weekStart: WEEK_START,
        mode: "simple_morning",
        weekendComplex: true,
        people: 4,
        busyDays: [1, 2, 3, 4, 5],
      },
      12,
    );

    const monLunch = res.items.filter(
      (it) => it.date === "2026-11-30" && it.slot === "lunch",
    );
    const monDinner = res.items.filter(
      (it) => it.date === "2026-11-30" && it.slot === "dinner",
    );
    expect(monLunch.map((i) => i.recipeId)).toEqual(monDinner.map((i) => i.recipeId));
    expect(monLunch.every((i) => i.cookGroup === "2026-11-30:lunch" && i.servings === 8)).toBe(true);
    expect(monDinner.every((i) => i.cookGroup === "2026-11-30:lunch" && i.servings === 8)).toBe(true);
  });

  it("Phức tạp: mọi bữa độc lập, cookGroup = null, số suất = số người", () => {
    const recipes = buildLibrary();
    const res = planWeek(
      recipes,
      {
        weekStart: WEEK_START,
        mode: "complex",
        weekendComplex: true,
        people: 3,
        busyDays: [],
      },
      5,
    );

    expect(res.items).toHaveLength(14 * 3);
    expect(res.items.every((i) => i.cookGroup === null && i.servings === 3)).toBe(true);
  });

  it("Ngày Bận chỉ chọn món Nhanh; ngày Rảnh có thể chọn món Vừa/Cầu kỳ", () => {
    const recipes: PlanRecipeCandidate[] = [
      { id: "st-q", dishType: "starch", effort: "quick", keeps: "keeps" },
      { id: "sav-q", dishType: "savory", effort: "quick", keeps: "keeps" },
      { id: "sav-el", dishType: "savory", effort: "elaborate", keeps: "keeps" },
      { id: "soup-el", dishType: "soup", effort: "elaborate", keeps: "keeps" },
    ];
    const byId = new Map(recipes.map((r) => [r.id, r]));
    const res = planWeek(
      recipes,
      {
        weekStart: WEEK_START,
        mode: "complex",
        weekendComplex: true,
        people: 2,
        busyDays: [1, 2, 3, 4, 5],
      },
      3,
    );

    const monItems = res.items.filter((i) => i.date === "2026-11-30");
    expect(monItems.every((i) => byId.get(i.recipeId)?.effort === "quick")).toBe(true);
    // Thứ Hai thiếu canh/rau Nhanh → ghi vào missingSlots
    expect(res.missingSlots.some((m) => m.date === "2026-11-30" && m.missingRoles.includes("soup_or_veg"))).toBe(true);

    // Thứ Bảy (Rảnh) chọn được món Cầu kỳ
    const satItems = res.items.filter((i) => i.date === "2026-12-05");
    expect(satItems.some((i) => byId.get(i.recipeId)?.effort === "elaborate")).toBe(true);
  });

  it("Khuôn Một món (single) và ghi đè từng bữa bằng slotTemplates", () => {
    const recipes = buildLibrary();
    const res = planWeek(
      recipes,
      {
        weekStart: WEEK_START,
        mode: "complex",
        weekendComplex: true,
        people: 2,
        busyDays: [1, 2, 3, 4, 5],
        defaultTemplate: "full",
        slotTemplates: {
          "2026-11-30:lunch": "single",
        },
      },
      9,
    );

    const monLunch = res.items.filter(
      (i) => i.date === "2026-11-30" && i.slot === "lunch",
    );
    expect(monLunch).toHaveLength(1);
    expect(monLunch[0].recipeId.startsWith("bowl-")).toBe(true);
  });

  it("Cùng seed cho cùng kết quả; seed khác cho thứ tự khác", () => {
    const recipes = buildLibrary();
    const opts = {
      weekStart: WEEK_START,
      mode: "complex" as const,
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
    };
    const a = planWeek(recipes, opts, 12345);
    const b = planWeek(recipes, opts, 12345);
    const c = planWeek(recipes, opts, 99999);
    expect(a.items).toEqual(b.items);
    expect(a.items.map((i) => i.recipeId)).not.toEqual(c.items.map((i) => i.recipeId));
  });
});

describe("findRepeatedRecipes", () => {
  it("không gắn nhãn món tinh bột và cặp bữa dùng chung; gắn nhãn món nấu lặp", () => {
    const repeats = findRepeatedRecipes([
      { recipeId: "rice", dishType: "starch", date: "2026-11-30", cookGroup: null },
      { recipeId: "rice", dishType: "starch", date: "2026-12-01", cookGroup: null },
      { recipeId: "pork", dishType: "savory", date: "2026-11-30", cookGroup: "2026-11-30:dinner" },
      { recipeId: "pork", dishType: "savory", date: "2026-12-01", cookGroup: "2026-11-30:dinner" },
      { recipeId: "fish", dishType: "savory", date: "2026-11-30", cookGroup: null },
      { recipeId: "fish", dishType: "savory", date: "2026-12-03", cookGroup: null },
    ]);

    expect(repeats.rice).toBeUndefined();
    expect(repeats.pork).toBeUndefined();
    expect(repeats.fish).toEqual({ count: 2, firstDate: "2026-11-30" });
  });
});

describe("planDayKcal", () => {
  it("tính đúng tổng calo ngày và đánh giá theo compareDayCalories", () => {
    // Mục tiêu 2000 kcal/ngày → 80% = 1600, khoảng đạt [1440, 1760]
    const okRes = planDayKcal(
      [{ recipeId: "a" }, { recipeId: "b" }],
      { a: 800, b: 750 },
      2000,
    );
    expect(okRes).toEqual({ totalKcal: 1550, verdict: "ok", missingCount: 0 });

    const underRes = planDayKcal(
      [{ recipeId: "a" }],
      { a: 900 },
      2000,
    );
    expect(underRes).toEqual({ totalKcal: 900, verdict: "under", missingCount: 0 });

    const missingRes = planDayKcal(
      [{ recipeId: "a" }, { recipeId: "b" }],
      { a: 800, b: null },
      2000,
    );
    expect(missingRes).toEqual({ totalKcal: null, verdict: "unknown", missingCount: 1 });

    const deletedRes = planDayKcal(
      [{ recipeId: "a", deleted: true }],
      { a: 800 },
      2000,
    );
    expect(deletedRes).toEqual({ totalKcal: null, verdict: "unknown", missingCount: 1 });
  });
});

describe("isWeekEditable", () => {
  it("chỉ cho phép từ tuần hiện tại tới tối đa 8 tuần tới", () => {
    const today = "2026-12-02"; // tuần 2026-11-30
    expect(isWeekEditable("2026-11-23", today)).toBe(false);
    expect(isWeekEditable("2026-11-30", today)).toBe(true);
    expect(isWeekEditable("2027-01-25", today)).toBe(true); // +8 tuần
    expect(isWeekEditable("2027-02-01", today)).toBe(false); // +9 tuần
  });
});

describe("buildPlanSkeleton, validateAiPlan và expandAiPlan", () => {
  it("hằng AI khớp đặc tả và dựng đúng số bữa cần nấu theo phương án", () => {
    expect(AI_PLAN_MIN_RECIPES).toBe(3);
    expect(AI_PLAN_MAX_RECIPES).toBe(60);
    expect(AI_PLAN_MIN_VALID_RATIO).toBe(0.5);

    // simple_dinner + weekendComplex: T2 trưa + T2..T6 tối (6) + T7/CN trưa+tối (4) = 10 bữa nấu
    const skelDinner = buildPlanSkeleton({
      weekStart: WEEK_START,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
    });
    expect(skelDinner.slots).toHaveLength(10);
    expect(skelDinner.slots[0]).toMatchObject({
      date: "2026-11-30",
      slot: "lunch",
      pairedTarget: null,
      busy: true,
    });
    expect(skelDinner.slots[1]).toMatchObject({
      date: "2026-11-30",
      slot: "dinner",
      pairedTarget: { date: "2026-12-01", slot: "lunch" },
    });

    // complex: 14 bữa nấu độc lập
    const skelComplex = buildPlanSkeleton({
      weekStart: WEEK_START,
      mode: "complex",
      weekendComplex: true,
      people: 3,
      busyDays: [],
    });
    expect(skelComplex.slots).toHaveLength(14);
  });

  it("validateAiPlan bỏ bữa sai luật kèm lý do và giữ bữa đúng; mở rộng bữa dùng chung", () => {
    const recipes: PlanRecipeCandidate[] = [
      { id: "st-q", dishType: "starch", effort: "quick", keeps: "keeps" },
      { id: "sav-q", dishType: "savory", effort: "quick", keeps: "keeps" },
      { id: "sav-el", dishType: "savory", effort: "elaborate", keeps: "keeps" },
      { id: "soup-f", dishType: "soup", effort: "quick", keeps: "eat_fresh" },
      { id: "bowl-q", dishType: "one_bowl", effort: "quick", keeps: "keeps" },
    ];
    const skel = buildPlanSkeleton({
      weekStart: WEEK_START,
      mode: "simple_dinner",
      weekendComplex: true,
      people: 2,
      busyDays: [1, 2, 3, 4, 5],
    });

    const validation = validateAiPlan(skel, recipes, [
      // T2 trưa: hợp lệ
      { date: "2026-11-30", slot: "lunch", recipeIds: ["st-q", "sav-q"] },
      // T2 tối (nối T3 trưa): hợp lệ, gồm 1 món keeps và 1 món eat_fresh
      { date: "2026-11-30", slot: "dinner", recipeIds: ["sav-q", "soup-f"] },
      // T3 tối (Bận): món elaborate → bỏ (busy_effort)
      { date: "2026-12-01", slot: "dinner", recipeIds: ["sav-el"] },
      // T4 tối: id ngoài danh sách → bỏ (unknown_recipe)
      { date: "2026-12-02", slot: "dinner", recipeIds: ["khong-ton-tai"] },
      // T5 tối: one_bowl trong khuôn full → bỏ (wrong_role)
      { date: "2026-12-03", slot: "dinner", recipeIds: ["bowl-q"] },
      // T6 tối: trùng món trong bữa → bỏ (duplicate_in_slot)
      { date: "2026-12-04", slot: "dinner", recipeIds: ["sav-q", "sav-q"] },
    ]);

    expect(validation.validCount).toBe(2);
    expect(validation.totalSlots).toBe(10);
    expect(validation.validRatio).toBeCloseTo(0.2);
    expect(validation.droppedSlots).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ date: "2026-12-01", slot: "dinner", reason: "busy_effort" }),
        expect.objectContaining({ date: "2026-12-02", slot: "dinner", reason: "unknown_recipe" }),
        expect.objectContaining({ date: "2026-12-03", slot: "dinner", reason: "wrong_role" }),
        expect.objectContaining({ date: "2026-12-04", slot: "dinner", reason: "duplicate_in_slot" }),
        expect.objectContaining({ date: "2026-12-05", slot: "lunch", reason: "missing" }),
      ]),
    );

    // Mở rộng T2 tối: sav-q (keeps) nhân đôi suất và có ở T3 trưa; soup-f (eat_fresh) chỉ ở T2 tối
    const expanded = expandAiPlan(skel, validation.validSlots);
    const tueLunch = expanded.filter(
      (i) => i.date === "2026-12-01" && i.slot === "lunch",
    );
    expect(tueLunch).toHaveLength(1);
    expect(tueLunch[0]).toMatchObject({
      recipeId: "sav-q",
      servings: 4,
      cookGroup: "2026-11-30:dinner",
    });
  });
});
