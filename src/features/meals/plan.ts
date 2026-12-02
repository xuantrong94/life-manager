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

export const AI_PLAN_MIN_RECIPES = 3;
export const AI_PLAN_MAX_RECIPES = 60;
export const AI_PLAN_MIN_VALID_RATIO = 0.5;

export const DEFAULT_BUSY_DAYS: readonly number[] = [1, 2, 3, 4, 5];

export type PlanDishRole = "starch" | "savory" | "soup_or_veg" | "one_bowl";

export type PlanSkeletonSlot = {
  date: string;
  slot: "lunch" | "dinner";
  template: PlanTemplate;
  requiredRoles: readonly PlanDishRole[];
  busy: boolean;
  pairedTarget: { date: string; slot: "lunch" | "dinner" } | null;
};

export type PlanSkeleton = {
  weekStart: string;
  people: number;
  slots: PlanSkeletonSlot[];
};

export type AiSlotPick = {
  date: string;
  slot: "lunch" | "dinner";
  recipeIds: string[];
};

export type AiDropReason =
  | "missing"
  | "unknown_recipe"
  | "busy_effort"
  | "wrong_role"
  | "duplicate_in_slot";

export type AiDroppedSlot = {
  date: string;
  slot: "lunch" | "dinner";
  reason: AiDropReason;
  recipeId?: string;
};

export type ValidAiSlot = {
  slot: PlanSkeletonSlot;
  recipes: PlanRecipeCandidate[];
};

export type AiPlanValidation = {
  validSlots: ValidAiSlot[];
  droppedSlots: AiDroppedSlot[];
  items: PlannedMealItem[];
  validCount: number;
  totalSlots: number;
  validRatio: number;
};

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

function rolesForTemplate(template: PlanTemplate): readonly PlanDishRole[] {
  return template === "single"
    ? ["one_bowl"]
    : ["starch", "savory", "soup_or_veg"];
}

function dishTypeToRole(dishType: DishType): PlanDishRole | null {
  switch (dishType) {
    case "starch":
      return "starch";
    case "savory":
      return "savory";
    case "soup":
    case "vegetable":
      return "soup_or_veg";
    case "one_bowl":
      return "one_bowl";
    default:
      return null;
  }
}

/**
 * Dựng khung các bữa cần nấu trong tuần (Trưa/Tối 7 ngày, không có bữa sáng, không tự xếp bữa phụ).
 * Dùng chung cho cả `planWeek` (luật) và luồng AI lập bản nháp (Story 5.11).
 */
export function buildPlanSkeleton(options: PlanWeekOptions): PlanSkeleton {
  const weekStart = startOfWeek(options.weekStart);
  const days = buildWeekDays(weekStart).map((c) => c.date);
  const busySet = new Set(options.busyDays);
  const people = Math.max(
    1,
    Math.min(PLAN_PEOPLE_MAX, Math.round(options.people)),
  );
  const defaultTemplate: PlanTemplate = options.defaultTemplate ?? "full";
  const slotTemplates = options.slotTemplates ?? {};

  const templateOf = (date: string, slot: "lunch" | "dinner"): PlanTemplate =>
    slotTemplates[`${date}:${slot}`] ?? defaultTemplate;

  const isComplexDay = (date: string): boolean => {
    if (options.mode === "complex") return true;
    if (!options.weekendComplex) return false;
    const wd = isoWeekday(date);
    return wd === 6 || wd === 7;
  };

  const slots: PlanSkeletonSlot[] = [];

  const pushSlot = (
    date: string,
    slot: "lunch" | "dinner",
    pairedTarget: { date: string; slot: "lunch" | "dinner" } | null,
  ) => {
    const template = templateOf(date, slot);
    slots.push({
      date,
      slot,
      template,
      requiredRoles: rolesForTemplate(template),
      busy: busySet.has(isoWeekday(date)),
      pairedTarget,
    });
  };

  for (let i = 0; i < days.length; i += 1) {
    const date = days[i];
    const nextDate = i + 1 < days.length ? days[i + 1] : null;

    if (isComplexDay(date)) {
      pushSlot(date, "lunch", null);
      pushSlot(date, "dinner", null);
      continue;
    }

    if (options.mode === "simple_morning") {
      pushSlot(date, "lunch", { date, slot: "dinner" });
      continue;
    }

    // simple_dinner: trưa Thứ Hai tự nấu; tối D nối sang trưa D+1 khi D+1 không phải Phức tạp.
    if (i === 0) {
      pushSlot(date, "lunch", null);
    }
    const pairNextLunch =
      nextDate !== null && !isComplexDay(nextDate)
        ? { date: nextDate, slot: "lunch" as const }
        : null;
    pushSlot(date, "dinner", pairNextLunch);
  }

  return { weekStart, people, slots };
}

/**
 * Mở rộng danh sách bữa hợp lệ thành các dòng món đầy đủ (gồm cả bữa dùng chung `keeps` và số suất × 2).
 */
export function expandAiPlan(
  skeleton: PlanSkeleton,
  validSlots: readonly ValidAiSlot[],
): PlannedMealItem[] {
  const items: PlannedMealItem[] = [];
  for (const { slot, recipes } of validSlots) {
    const cookGroupKey = slot.pairedTarget ? `${slot.date}:${slot.slot}` : null;
    let cookPos = 0;
    let pairedPos = 0;

    for (const chosen of recipes) {
      const sharesWithPair =
        slot.pairedTarget !== null && chosen.keeps === "keeps";
      const servings = clampServings(
        sharesWithPair ? skeleton.people * 2 : skeleton.people,
      );
      const group = sharesWithPair ? cookGroupKey : null;

      items.push({
        date: slot.date,
        slot: slot.slot,
        recipeId: chosen.id,
        servings,
        cookGroup: group,
        position: cookPos,
      });
      cookPos += 1;

      if (sharesWithPair && slot.pairedTarget) {
        items.push({
          date: slot.pairedTarget.date,
          slot: slot.pairedTarget.slot,
          recipeId: chosen.id,
          servings,
          cookGroup: group,
          position: pairedPos,
        });
        pairedPos += 1;
      }
    }
  }

  const slotRank = { lunch: 0, dinner: 1 } as const;
  items.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.slot !== b.slot) return slotRank[a.slot] - slotRank[b.slot];
    return a.position - b.position;
  });
  return items;
}

/**
 * Kiểm luật từng bữa AI đề xuất theo khung của Story 5.2:
 * - Mọi `recipeId` phải thuộc danh sách Công thức người dùng đã chọn.
 * - Không trùng `recipeId` trong cùng một bữa.
 * - Ngày Bận chỉ nhận món `effort === "quick"`.
 * - Mỗi món phải khớp vai trò của khuôn bữa và không lặp vai trò trong cùng một bữa.
 * Bữa sai bị bỏ kèm lý do; phần đúng được mở rộng thành `items` qua `expandAiPlan`.
 */
export function validateAiPlan(
  skeleton: PlanSkeleton,
  recipes: readonly PlanRecipeCandidate[],
  picks: readonly AiSlotPick[],
): AiPlanValidation {
  const recipeById = new Map(recipes.map((r) => [r.id, r]));
  const pickByKey = new Map<string, AiSlotPick>();
  for (const pick of picks) {
    const k = `${pick.date}:${pick.slot}`;
    if (!pickByKey.has(k)) pickByKey.set(k, pick);
  }

  const validSlots: ValidAiSlot[] = [];
  const droppedSlots: AiDroppedSlot[] = [];

  for (const skelSlot of skeleton.slots) {
    const pick = pickByKey.get(`${skelSlot.date}:${skelSlot.slot}`);
    if (!pick || pick.recipeIds.length === 0) {
      droppedSlots.push({
        date: skelSlot.date,
        slot: skelSlot.slot,
        reason: "missing",
      });
      continue;
    }

    const seenIds = new Set<string>();
    const seenRoles = new Set<PlanDishRole>();
    const allowedRoles = new Set(skelSlot.requiredRoles);
    const chosen: PlanRecipeCandidate[] = [];
    let drop: AiDroppedSlot | null = null;

    for (const id of pick.recipeIds) {
      const recipe = recipeById.get(id);
      if (!recipe) {
        drop = {
          date: skelSlot.date,
          slot: skelSlot.slot,
          reason: "unknown_recipe",
          recipeId: id,
        };
        break;
      }
      if (seenIds.has(id)) {
        drop = {
          date: skelSlot.date,
          slot: skelSlot.slot,
          reason: "duplicate_in_slot",
          recipeId: id,
        };
        break;
      }
      seenIds.add(id);

      if (skelSlot.busy && recipe.effort !== "quick") {
        drop = {
          date: skelSlot.date,
          slot: skelSlot.slot,
          reason: "busy_effort",
          recipeId: id,
        };
        break;
      }

      const role = dishTypeToRole(recipe.dishType);
      if (!role || !allowedRoles.has(role) || seenRoles.has(role)) {
        drop = {
          date: skelSlot.date,
          slot: skelSlot.slot,
          reason: "wrong_role",
          recipeId: id,
        };
        break;
      }
      seenRoles.add(role);
      chosen.push(recipe);
    }

    if (drop) {
      droppedSlots.push(drop);
    } else {
      validSlots.push({ slot: skelSlot, recipes: chosen });
    }
  }

  const totalSlots = skeleton.slots.length;
  const validCount = validSlots.length;
  const validRatio = totalSlots === 0 ? 0 : validCount / totalSlots;
  const items = expandAiPlan(skeleton, validSlots);

  return {
    validSlots,
    droppedSlots,
    items,
    validCount,
    totalSlots,
    validRatio,
  };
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
  const skeleton = buildPlanSkeleton(options);
  const rng = createRng(seed);

  // Xáo trộn cố định theo seed để chọn đa dạng khi người dùng bấm "Lập lại".
  const shuffled = [...recipes];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const usedCount = new Map<string, number>();
  const validSlots: ValidAiSlot[] = [];
  const missingSlots: MissingPlanSlot[] = [];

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
      return keepsPenalty * 1000 + count * 10;
    }
  }

  for (const skelSlot of skeleton.slots) {
    const preferKeeps = skelSlot.pairedTarget !== null;
    const pickedInMeal = new Set<string>();
    const chosen: PlanRecipeCandidate[] = [];
    const missingRoles: MissingPlanSlot["missingRoles"] = [];

    const roleTypes: Record<PlanDishRole, readonly DishType[]> = {
      starch: ["starch"],
      savory: ["savory"],
      soup_or_veg: ["soup", "vegetable"],
      one_bowl: ["one_bowl"],
    };

    let pairedCount = 0;
    for (const role of skelSlot.requiredRoles) {
      const recipe = pickOne(
        roleTypes[role],
        skelSlot.busy,
        preferKeeps,
        pickedInMeal,
      );
      if (!recipe) {
        missingRoles.push(role);
        continue;
      }
      pickedInMeal.add(recipe.id);
      if (recipe.dishType !== "starch") {
        usedCount.set(recipe.id, (usedCount.get(recipe.id) ?? 0) + 1);
      }
      chosen.push(recipe);
      if (skelSlot.pairedTarget && recipe.keeps === "keeps") {
        pairedCount += 1;
      }
    }

    if (chosen.length > 0) {
      validSlots.push({ slot: skelSlot, recipes: chosen });
    }
    if (missingRoles.length > 0) {
      missingSlots.push({
        date: skelSlot.date,
        slot: skelSlot.slot,
        template: skelSlot.template,
        missingRoles,
      });
    }
    if (skelSlot.pairedTarget && pairedCount === 0) {
      missingSlots.push({
        date: skelSlot.pairedTarget.date,
        slot: skelSlot.pairedTarget.slot,
        template: skelSlot.template,
        missingRoles: [...skelSlot.requiredRoles],
      });
    }
  }

  return {
    weekStart: skeleton.weekStart,
    items: expandAiPlan(skeleton, validSlots),
    missingSlots,
  };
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
