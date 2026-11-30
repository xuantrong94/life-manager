"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  estimateIngredientCalories,
  findNutritionFood,
  gramsForIngredient,
  type IngredientCalorieResult,
  matchFood,
} from "@/features/meals/calories";
import {
  normalizeRecipeText,
  type RecipeIngredient,
} from "@/features/meals/logic";
import { NUTRITION_FOODS } from "@/features/meals/nutrition-data";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

const decimal = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

const gramsText = (grams: number) =>
  t("meals.calories.grams").replace("{n}", decimal.format(grams));

const FOODS_BY_NAME = [...NUTRITION_FOODS].sort((a, b) =>
  a.name.localeCompare(b.name, "vi-VN"),
);

/** Dòng có cho người tạo chỉnh cách tính không: "vừa đủ" và gia vị app tự bỏ qua thì không. */
export function canAdjustCalories(item: RecipeIngredient): boolean {
  if (!normalizeRecipeText(item.name) || item.toTaste) return false;
  return !(
    item.foodId === undefined &&
    estimateIngredientCalories(item).status === "skipped"
  );
}

function statusText(item: RecipeIngredient, result: IngredientCalorieResult) {
  const wrap = (text: string) =>
    t("meals.calories.rowStatus").replace("{text}", text);
  if (result.status === "skipped") return t("meals.calories.rowSeasoning");
  if (result.status === "missing") {
    if (result.reason === "excluded") {
      return wrap(t("meals.calories.rowExcluded"));
    }
    if (item.toTaste) return t("meals.calories.rowToTaste");
    return result.reason === "no_unit" && result.food
      ? wrap(t("meals.calories.rowNoUnit").replace("{food}", result.food.name))
      : wrap(t("meals.calories.rowNoFood"));
  }
  const { food, approx, grams } = result;
  const estimated =
    grams.source === "count" || (grams.source === "volume" && grams.estimated);
  const weight = gramsText(grams.grams);
  return wrap(
    t("meals.calories.rowCounted")
      .replace(
        "{food}",
        approx ? `${food.name} ${t("meals.calories.approx")}` : food.name,
      )
      .replace(
        "{grams}",
        estimated
          ? t("meals.calories.rowAbout").replace("{grams}", weight)
          : weight,
      ),
  );
}

type Props = {
  /** Thứ tự dòng trên biểu mẫu, bắt đầu từ 1. */
  index: number;
  /** Dòng đang nhập; `grams` chỉ có khi số gõ vào đọc được. */
  item: RecipeIngredient;
  gramsInput: string;
  foodSelectId: string;
  gramsInputId: string;
  error?: string;
  onFood: (foodId: number | undefined) => void;
  onGrams: (value: string) => void;
};

/** Trạng thái calo dưới một dòng nguyên liệu trong biểu mẫu, kèm phần "Đổi" (Story 5.8). */
export function IngredientCalorie({
  index,
  item,
  gramsInput,
  foodSelectId,
  gramsInputId,
  error,
  onFood,
  onGrams,
}: Props) {
  const [open, setOpen] = useState(false);
  if (!normalizeRecipeText(item.name)) return null;
  const status = statusText(item, estimateIngredientCalories(item));
  const box =
    "IngredientCalorie border-t border-hairline pt-1 text-[0.8125rem]";

  if (!canAdjustCalories(item)) {
    return <p className={cn(box, "py-2 text-ink-secondary")}>{status}</p>;
  }

  const food =
    item.foodId === undefined
      ? (matchFood(item.name)?.food ?? null)
      : findNutritionFood(item.foodId);
  const auto = food
    ? gramsForIngredient({ ...item, grams: undefined }, food)
    : null;
  const unit = normalizeRecipeText(item.unit);
  // Thử với số lượng 1 để không báo "chưa biết đơn vị" khi chỉ còn thiếu số lượng.
  const unknownUnit =
    food !== null &&
    unit !== "" &&
    !gramsForIngredient({ ...item, qty: 1, grams: undefined }, food);
  const hint = auto
    ? t("meals.calories.gramsHint").replace("{grams}", gramsText(auto.grams))
    : unknownUnit
      ? t("meals.calories.gramsUnknown").replace("{unit}", unit)
      : null;
  // Có lỗi thì phải mở để thấy ô sai.
  const expanded = open || Boolean(error);
  const hintId = `${gramsInputId}-hint`;
  const errorId = `${gramsInputId}-error`;

  return (
    <details
      className={cn(box, "group")}
      open={expanded}
      onToggle={(e) => {
        // Đang có lỗi thì không cho đóng, kẻo lần Lưu sau ô sai vẫn bị giấu.
        if (error && !e.currentTarget.open) e.currentTarget.open = true;
        setOpen(e.currentTarget.open);
      }}
    >
      <summary
        aria-label={`${status}. ${t("meals.calories.changeLabel").replace("{n}", String(index))}`}
        className={cn(
          "flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-x-2 rounded-md [&::-webkit-details-marker]:hidden",
          FOCUS_RING_OFFSET,
        )}
      >
        <span className="min-w-0 flex-1 basis-40 font-semibold wrap-anywhere text-ink-primary">
          {status}
        </span>
        <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-accent">
          <ChevronRight
            aria-hidden="true"
            className="size-4 group-open:rotate-90"
          />
          <span className="underline underline-offset-2">
            {t("meals.calories.change")}
          </span>
        </span>
      </summary>
      {/* Chỉ dựng khi mở: mỗi danh sách có gần 200 mục, một công thức có tới 50 dòng. */}
      {expanded ? (
        <div className="flex flex-col gap-1.5 pb-1">
          <Label htmlFor={foodSelectId}>{t("meals.calories.foodLabel")}</Label>
          <select
            id={foodSelectId}
            value={item.foodId ?? ""}
            onChange={(e) =>
              onFood(e.target.value === "" ? undefined : Number(e.target.value))
            }
            className="h-12 w-full min-w-0 rounded-lg border border-field bg-surface-subtle px-3 text-base text-ink-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent"
          >
            <option value="">{t("meals.calories.auto")}</option>
            <option value={0}>{t("meals.calories.exclude")}</option>
            <optgroup label={t("meals.calories.tableGroup")}>
              {FOODS_BY_NAME.map((option) => (
                <option key={option.id} value={option.id}>
                  {t("meals.calories.option")
                    .replace("{food}", option.name)
                    .replace("{n}", decimal.format(option.kcal))}
                </option>
              ))}
            </optgroup>
          </select>
          {item.foodId === 0 ? null : (
            <>
              <Label htmlFor={gramsInputId} className="mt-1">
                {t("meals.calories.gramsLabel")}
              </Label>
              <Input
                id={gramsInputId}
                value={gramsInput}
                onChange={(e) => onGrams(e.target.value)}
                inputMode="decimal"
                autoComplete="off"
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={
                  [hint ? hintId : null, error ? errorId : null]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
              />
              {hint ? (
                <p id={hintId} className="text-ink-secondary">
                  {hint}
                </p>
              ) : null}
              {error ? (
                <p id={errorId} className="text-danger">
                  {error}
                </p>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </details>
  );
}
