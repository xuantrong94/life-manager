// Ước tính calo của Công thức (Story 5.8, FR-44). Logic thuần (AD-6): không chạm DB, có Vitest.
// Số tính lúc hiển thị, không lưu; số liệu và phần ước lượng xem đầu file nutrition-data.ts.

import {
  canonicalSpoonUnit,
  normalizeRecipeText,
  type RecipeIngredient,
} from "./logic";
import { NUTRITION_FOODS, type NutritionFood } from "./nutrition-data";

export const INGREDIENT_GRAMS_MAX = 100_000;

const key = (value: string) =>
  normalizeRecipeText(value).toLocaleLowerCase("vi-VN");

const BY_ID = new Map(NUTRITION_FOODS.map((food) => [food.id, food]));

const BY_NAME = new Map<string, { food: NutritionFood; approx: boolean }>(
  NUTRITION_FOODS.flatMap((food) => [
    ...food.names.map((name) => [key(name), { food, approx: false }] as const),
    ...(food.approx ?? []).map(
      (name) => [key(name), { food, approx: true }] as const,
    ),
  ]),
);

/** Gam của một đơn vị khối lượng. */
const MASS_UNITS: Record<string, number> = {
  g: 1,
  gr: 1,
  gam: 1,
  gram: 1,
  kg: 1000,
  kí: 1000,
  ký: 1000,
  kilogam: 1000,
  kilogram: 1000,
};

/** Số ml của một đơn vị thể tích; `spoon` là đong bằng muỗng nên gam luôn là ước lượng. */
const VOLUME_UNITS: Record<string, { ml: number; spoon?: true }> = {
  ml: { ml: 1 },
  l: { ml: 1000 },
  lít: { ml: 1000 },
  "muỗng canh": { ml: 15, spoon: true },
  "thìa canh": { ml: 15, spoon: true },
  "muỗng cà phê": { ml: 5, spoon: true },
  "thìa cà phê": { ml: 5, spoon: true },
};

export function findNutritionFood(id: number): NutritionFood | null {
  return BY_ID.get(id) ?? null;
}

/** Nhận nguyên liệu theo tên: khớp đúng cả tên, không đoán theo một phần. */
export function matchFood(
  name: string,
): { food: NutritionFood; approx: boolean } | null {
  return BY_NAME.get(key(name)) ?? null;
}

export type GramsResult =
  | { grams: number; source: "manual" | "mass" }
  | { grams: number; source: "volume"; estimated: boolean }
  | { grams: number; source: "count"; perUnit: number; unit: string };

type Amount = Pick<RecipeIngredient, "qty" | "unit" | "toTaste" | "grams">;

/** Đổi lượng của một dòng ra gam lúc mua; không biết thì null. */
export function gramsForIngredient(
  item: Amount,
  food: NutritionFood,
): GramsResult | null {
  if (item.toTaste) return null;
  if (item.grams !== undefined) {
    return { grams: item.grams, source: "manual" };
  }
  const qty = item.qty;
  if (qty === null || !(qty > 0)) return null;
  const rawUnit = key(item.unit);
  const unit = canonicalSpoonUnit(rawUnit) ?? rawUnit;
  if (Object.hasOwn(MASS_UNITS, unit)) {
    return { grams: qty * MASS_UNITS[unit], source: "mass" };
  }
  if (Object.hasOwn(VOLUME_UNITS, unit)) {
    const { ml, spoon } = VOLUME_UNITS[unit];
    return {
      grams: qty * ml * (food.density ?? 1),
      source: "volume",
      estimated: Boolean(spoon) || food.density !== undefined,
    };
  }
  if (food.units && Object.hasOwn(food.units, unit)) {
    const perUnit = food.units[unit];
    return { grams: qty * perUnit, source: "count", perUnit, unit };
  }
  return null;
}

export type MissingReason = "to_taste" | "no_food" | "no_unit" | "excluded";

export type IngredientCalorieResult =
  | {
      status: "counted";
      food: NutritionFood;
      approx: boolean;
      grams: GramsResult;
      /** Chưa làm tròn. */
      kcal: number;
    }
  /** Gia vị không tính và không bị coi là thiếu. */
  | { status: "skipped" }
  | {
      status: "missing";
      reason: MissingReason;
      food: NutritionFood | null;
      approx: boolean;
    };

/** Tính một dòng. Lựa chọn của người tạo (`foodId`, 0 là không tính) thắng việc tự nhận theo tên. */
export function estimateIngredientCalories(
  item: RecipeIngredient,
): IngredientCalorieResult {
  if (item.foodId === 0) {
    return {
      status: "missing",
      reason: "excluded",
      food: null,
      approx: false,
    };
  }
  let food: NutritionFood | null;
  let approx = false;
  if (item.foodId !== undefined) {
    food = findNutritionFood(item.foodId);
  } else {
    const match = matchFood(item.name);
    food = match?.food ?? null;
    approx = match?.approx ?? false;
  }
  if (item.kind === "seasoning" && !food?.countsAsSeasoning) {
    return { status: "skipped" };
  }
  const missing = (reason: MissingReason) =>
    ({ status: "missing", reason, food, approx }) as const;
  if (item.toTaste) return missing("to_taste");
  if (!food) return missing("no_food");
  const grams = gramsForIngredient(item, food);
  if (!grams) return missing("no_unit");
  const kcal = (grams.grams * (1 - (food.waste ?? 0) / 100) * food.kcal) / 100;
  return { status: "counted", food, approx, grams, kcal };
}

export type CalorieEstimate = {
  /** null khi không dòng nào tính được. Chưa làm tròn. */
  total: number | null;
  perServing: number | null;
  /** Đúng thứ tự nguyên liệu của công thức. */
  lines: { item: RecipeIngredient; result: IngredientCalorieResult }[];
  missingCount: number;
};

export function estimateRecipeCalories(
  ingredients: readonly RecipeIngredient[],
  servings: number,
): CalorieEstimate {
  const lines = ingredients.map((item) => ({
    item,
    result: estimateIngredientCalories(item),
  }));
  let total: number | null = null;
  let missingCount = 0;
  for (const { result } of lines) {
    if (result.status === "counted") total = (total ?? 0) + result.kcal;
    if (result.status === "missing") missingCount += 1;
  }
  return {
    total,
    perServing: total === null || !(servings > 0) ? null : total / servings,
    lines,
    missingCount,
  };
}

/** Thực đơn không gồm bữa sáng nên mục tiêu là 80% mức khuyến nghị cả ngày; lệch trong 10% là đạt. */
export type DayCalorieVerdict = "unknown" | "under" | "ok" | "over";

export function compareDayCalories(
  /** Calo từng món đã lên cho ngày đó; null là món thiếu dữ liệu. */
  dishes: readonly (number | null)[],
  recommended: number | null,
): DayCalorieVerdict {
  if (recommended === null || !(recommended > 0) || dishes.length === 0) {
    return "unknown";
  }
  let total = 0;
  for (const kcal of dishes) {
    if (kcal === null) return "unknown";
    total += kcal;
  }
  // So bằng số nguyên theo phần vạn để hai biên 90% và 110% không lệch vì số lẻ nhị phân.
  const scaled = total * 10_000;
  if (scaled < recommended * 80 * 90) return "under";
  if (scaled > recommended * 80 * 110) return "over";
  return "ok";
}
