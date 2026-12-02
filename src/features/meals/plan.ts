// Logic thuần cho Thực đơn tuần (AD-6): không chạm DB, không gọi giờ hệ thống, có Vitest.

import { buildWeekDays } from "@/features/calendar/logic";
import { addDays, isoWeekday, startOfWeek } from "@/lib/dates";
import { compareDayCalories, type DayCalorieVerdict } from "./calories";
import type { DishType, Effort, Keeps } from "./logic";

export const PLAN_MODES = [
  "simple_dinner",
  "simple_morning",
  "complex",
] as const;
export type PlanMode = (typeof PLAN_MODES)[number];

export const PLAN_SLOTS = ["lunch", "dinner", "snack"] as const;
export type PlanSlot = (typeof PLAN_SLOTS)[number];

export const PLAN_TEMPLATES = ["full", "single"] as const;
export type PlanTemplate = (typeof PLAN_TEMPLATES)[number];

export const PLAN_STATUSES = ["draft", "approved"] as const;
export type PlanStatus = (typeof PLAN_STATUSES)[number];

export const PLAN_PEOPLE_MAX = 20;
export const PLAN_SERVINGS_MAX = 100;
export const PLAN_WEEKS_AHEAD_MAX = 8;

export const DEFAULT_BUSY_DAYS: readonly number[] = [1, 2, 3, 4, 5];

export type PlanRecipeCandidate = {
  id: string;
  dishType: DishType;
  effort: Effort;
  keeps: Keeps;
};

export type PlanSlotKey = `${string}:${"lunch" | "dinner"}`;

export type PlanWeekOptions = {
  /** Bất kỳ ngày nào trong tuần (YYYY-MM-DD); tự chuẩn hóa về Thứ Hai. */
  weekStart: string;
  mode: PlanMode;
  weekendComplex: boolean;
  people: number;
  /** Thứ ISO 1 (Thứ Hai) .. 7 (Chủ nhật) là ngày Bận. */
  busyDays: readonly number[];
  /** Khuôn mặc định cho các bữa tự xếp; mặc định "full" (Mâm cơm). */
  defaultTemplate?: PlanTemplate;
  /** Ghi đè khuôn cho từng bữa theo khóa `"YYYY-MM-DD:lunch"` hoặc `"YYYY-MM-DD:dinner"`. */
  slotTemplates?: Partial<Record<PlanSlotKey, PlanTemplate>>;
};

export type PlannedMealItem = {
  date: string;
  slot: "lunch" | "dinner";
  recipeId: string;
  servings: number;
  /** Khóa `"YYYY-MM-DD:lunch|dinner"` của bữa nấu khi hai bữa dùng chung; null nếu nấu riêng. */
  cookGroup: string | null;
  position: number;
};

export type MissingPlanSlot = {
  date: string;
  slot: "lunch" | "dinner";
  template: PlanTemplate;
  missingRoles: ("starch" | "savory" | "soup_or_veg" | "one_bowl")[];
};

export type PlanWeekResult = {
  weekStart: string;
  items: PlannedMealItem[];
  missingSlots: MissingPlanSlot[];
};

export type RepeatedRecipeInfo = {
  count: number;
  firstDate: string;
};

export type DayKcalSummary = {
  /** Calo ước tính mỗi người trong ngày (đã làm tròn); null khi chưa có món hoặc thiếu dữ liệu. */
  totalKcal: number | null;
  verdict: DayCalorieVerdict;
  missingCount: number;
};

/** PRNG tất định (mulberry32): cùng seed cho cùng thứ tự chọn món. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampServings(n: number): number {
  return Math.max(1, Math.min(PLAN_SERVINGS_MAX, Math.round(n)));
}

/**
 * Đề xuất bản nháp Thực đơn tuần (Trưa/Tối 7 ngày, không có bữa sáng, không tự xếp bữa phụ).
 * - Ngày Bận chỉ chọn món `effort === "quick"`; ngày Rảnh nhận mọi mức.
 * - Khuôn `full`: 1 `starch` + 1 `savory` + 1 (`soup` hoặc `vegetable`).
 * - Khuôn `single`: 1 `one_bowl`.
 * - `simple_dinner`: tối D nấu, trưa D+1 dùng chung các món `keeps` (món `eat_fresh` chỉ ở tối D); trưa Thứ Hai tự nấu.
 * - `simple_morning`: trưa D nấu, tối D dùng chung các món `keeps` (món `eat_fresh` chỉ ở trưa D).
 * - Cuối tuần (T7, CN) xếp theo `complex` khi `weekendComplex = true`.
 */
export function planWeek(
  recipes: readonly PlanRecipeCandidate[],
  options: PlanWeekOptions,
  seed: number,
): PlanWeekResult {
  const weekStart = startOfWeek(options.weekStart);
  const days = buildWeekDays(weekStart).map((c) => c.date);
  const busySet = new Set(options.busyDays);
  const people = Math.max(1, Math.min(PLAN_PEOPLE_MAX, Math.round(options.people)));
  const defaultTemplate: PlanTemplate = options.defaultTemplate ?? "full";
  const slotTemplates = options.slotTemplates ?? {};
  const rng = createRng(seed);

  // Xáo trộn cố định theo seed để chọn đa dạng khi người dùng bấm "Lập lại".
  const shuffled = [...recipes];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const usedCount = new Map<string, number>();
  const items: PlannedMealItem[] = [];
  const missingSlots: MissingPlanSlot[] = [];

  const templateOf = (date: string, slot: "lunch" | "dinner"): PlanTemplate =>
    slotTemplates[`${date}:${slot}`] ?? defaultTemplate;

  const isComplexDay = (date: string): boolean => {
    if (options.mode === "complex") return true;
    if (!options.weekendComplex) return false;
    const wd = isoWeekday(date);
    return wd === 6 || wd === 7;
  };

  function pickOne(
    types: readonly DishType[],
    busy: boolean,
    preferKeeps: boolean,
    excludeIds: Set<string>,
  ): PlanRecipeCandidate | null {
    const pool = shuffled.filter(
      (r) =>
        types.includes(r.dishType) &&
        (!busy || r.effort === "quick") &&
        !excludeIds.has(r.id),
    );
    if (pool.length === 0) return null;

    let best = pool[0];
    let bestScore = score(best);
    for (let i = 1; i < pool.length; i += 1) {
      const candidate = pool[i];
      const s = score(candidate);
      if (s < bestScore) {
        best = candidate;
        bestScore = s;
      }
    }
    return best;

    function score(r: PlanRecipeCandidate): number {
      const count = usedCount.get(r.id) ?? 0;
      const keepsPenalty = preferKeeps && r.keeps !== "keeps" ? 1 : 0;
      // Ưu tiên món để dành được cho bữa nấu chung, đồng thời tránh lặp trong tuần.
      return keepsPenalty * 1000 + count * 10;
    }
  }

  function cookMeal(
    date: string,
    slot: "lunch" | "dinner",
    pairedTarget: { date: string; slot: "lunch" | "dinner" } | null,
  ) {
    const template = templateOf(date, slot);
    const busy = busySet.has(isoWeekday(date));
    const preferKeeps = pairedTarget !== null;
    const cookGroupKey = pairedTarget ? `${date}:${slot}` : null;
    const pickedInMeal = new Set<string>();
    const missingRoles: MissingPlanSlot["missingRoles"] = [];

    const roles: {
      role: MissingPlanSlot["missingRoles"][number];
      types: readonly DishType[];
    }[] =
      template === "single"
        ? [{ role: "one_bowl", types: ["one_bowl"] }]
        : [
            { role: "starch", types: ["starch"] },
            { role: "savory", types: ["savory"] },
            { role: "soup_or_veg", types: ["soup", "vegetable"] },
          ];

    let cookPos = 0;
    let pairedPos = 0;

    for (const { role, types } of roles) {
      const chosen = pickOne(types, busy, preferKeeps, pickedInMeal);
      if (!chosen) {
        missingRoles.push(role);
        continue;
      }
      pickedInMeal.add(chosen.id);
      if (chosen.dishType !== "starch") {
        usedCount.set(chosen.id, (usedCount.get(chosen.id) ?? 0) + 1);
      }

      const sharesWithPair = pairedTarget !== null && chosen.keeps === "keeps";
      const servings = clampServings(sharesWithPair ? people * 2 : people);
      const group = sharesWithPair ? cookGroupKey : null;

      items.push({
        date,
        slot,
        recipeId: chosen.id,
        servings,
        cookGroup: group,
        position: cookPos,
      });
      cookPos += 1;

      if (sharesWithPair && pairedTarget) {
        items.push({
          date: pairedTarget.date,
          slot: pairedTarget.slot,
          recipeId: chosen.id,
          servings,
          cookGroup: group,
          position: pairedPos,
        });
        pairedPos += 1;
      }
    }

    if (missingRoles.length > 0) {
      missingSlots.push({ date, slot, template, missingRoles });
    }
    if (pairedTarget && pairedPos === 0) {
      missingSlots.push({
        date: pairedTarget.date,
        slot: pairedTarget.slot,
        template,
        missingRoles:
          template === "single"
            ? ["one_bowl"]
            : ["starch", "savory", "soup_or_veg"],
      });
    }
  }

  for (let i = 0; i < days.length; i += 1) {
    const date = days[i];
    const nextDate = i + 1 < days.length ? days[i + 1] : null;

    if (isComplexDay(date)) {
      cookMeal(date, "lunch", null);
      cookMeal(date, "dinner", null);
      continue;
    }

    if (options.mode === "simple_morning") {
      // Trưa nấu, tối cùng ngày dùng chung các món để dành được.
      cookMeal(date, "lunch", { date, slot: "dinner" });
      continue;
    }

    // simple_dinner:
    // - Trưa Thứ Hai tự nấu (không nối tuần trước).
    // - Trưa các ngày khác nhận phần dùng chung từ tối hôm trước (đã xếp ở lượt i - 1).
    if (i === 0) {
      cookMeal(date, "lunch", null);
    }

    // Tối D nối sang trưa D+1 khi D+1 nằm trong tuần và D+1 không phải ngày Phức tạp.
    const pairNextLunch =
      nextDate !== null && !isComplexDay(nextDate)
        ? { date: nextDate, slot: "lunch" as const }
        : null;
    cookMeal(date, "dinner", pairNextLunch);
  }

  // Sắp xếp ổn định theo ngày → bữa → thứ tự món.
  const slotRank = { lunch: 0, dinner: 1 } as const;
  items.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.slot !== b.slot) return slotRank[a.slot] - slotRank[b.slot];
    return a.position - b.position;
  });

  return { weekStart, items, missingSlots };
}

/**
 * Tìm các công thức bị lặp trong tuần.
 * - Món tinh bột (`starch`) không tính là lặp.
 * - Hai bữa dùng chung một lần nấu (cùng `cookGroup !== null`) chỉ tính là 1 lần.
 */
export function findRepeatedRecipes(
  items: readonly {
    recipeId: string;
    dishType: DishType;
    date: string;
    cookGroup: string | null;
  }[],
): Record<string, RepeatedRecipeInfo> {
  const occurrences = new Map<
    string,
    { keys: Set<string>; firstDate: string }
  >();

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (item.dishType === "starch") continue;
    const occKey = item.cookGroup ? `group:${item.cookGroup}` : `single:${i}`;
    const entry = occurrences.get(item.recipeId);
    if (!entry) {
      occurrences.set(item.recipeId, {
        keys: new Set([occKey]),
        firstDate: item.date,
      });
    } else {
      entry.keys.add(occKey);
      if (item.date < entry.firstDate) entry.firstDate = item.date;
    }
  }

  const repeated: Record<string, RepeatedRecipeInfo> = {};
  for (const [recipeId, entry] of occurrences) {
    if (entry.keys.size >= 2) {
      repeated[recipeId] = {
        count: entry.keys.size,
        firstDate: entry.firstDate,
      };
    }
  }
  return repeated;
}

/**
 * Tổng hợp calo ước tính mỗi người trong một ngày từ danh sách món của ngày đó.
 * Gọi lại `compareDayCalories` của `calories.ts` để giữ cùng ngưỡng 80% ± 10%.
 */
export function planDayKcal(
  items: readonly { recipeId: string; deleted?: boolean }[],
  kcalByRecipe: Record<string, number | null>,
  recommended: number | null = null,
): DayKcalSummary {
  if (items.length === 0) {
    return { totalKcal: null, verdict: "unknown", missingCount: 0 };
  }
  const dishes: (number | null)[] = [];
  let missingCount = 0;
  let sum = 0;
  for (const item of items) {
    const kcal = item.deleted ? null : (kcalByRecipe[item.recipeId] ?? null);
    dishes.push(kcal);
    if (kcal === null) {
      missingCount += 1;
    } else {
      sum += kcal;
    }
  }
  const verdict = compareDayCalories(dishes, recommended);
  return {
    totalKcal: missingCount === 0 ? Math.round(sum) : null,
    verdict,
    missingCount,
  };
}

/** Kiểm tra một tuần có nằm trong giới hạn lập mới (từ tuần hiện tại tới tối đa 8 tuần tới). */
export function isWeekEditable(weekStart: string, today: string): boolean {
  const currentMonday = startOfWeek(today);
  const maxMonday = addDays(currentMonday, PLAN_WEEKS_AHEAD_MAX * 7);
  const normalized = startOfWeek(weekStart);
  return normalized >= currentMonday && normalized <= maxMonday;
}
