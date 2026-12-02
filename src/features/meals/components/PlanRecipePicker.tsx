"use client";

import { useMemo, useState } from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { Sheet } from "@/components/shared/Sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DISH_TYPES,
  type DishType,
  toRecipeSearchKey,
} from "@/features/meals/logic";
import type { PlanRecipeOption } from "@/features/meals/queries";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

const KCAL_FMT = new Intl.NumberFormat("vi-VN");

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  recipes: readonly PlanRecipeOption[];
  initialDishType?: DishType | "all";
  disabled?: boolean;
  onSelect: (recipe: PlanRecipeOption) => void;
};

/** Sheet tìm và chọn Công thức cho một bữa (thêm mới hoặc đổi món). */
export function PlanRecipePicker({
  open,
  onOpenChange,
  title,
  recipes,
  initialDishType = "all",
  disabled = false,
  onSelect,
}: Props) {
  const [query, setQuery] = useState("");
  const [dishType, setDishType] = useState<DishType | "all">(initialDishType);

  const filtered = useMemo(() => {
    const key = toRecipeSearchKey(query);
    return recipes.filter((r) => {
      if (dishType !== "all" && r.dishType !== dishType) return false;
      if (key && !toRecipeSearchKey(r.name).includes(key)) return false;
      return true;
    });
  }, [recipes, query, dishType]);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      className="PlanRecipePicker"
    >
      <div className="flex flex-col gap-3 px-4 py-3">
        <div>
          <Label htmlFor="plan-recipe-search" className="mb-1.5 block">
            {t("meals.plan.picker.searchLabel")}
          </Label>
          <Input
            id="plan-recipe-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("meals.plan.picker.searchPlaceholder")}
            autoComplete="off"
            data-autofocus=""
          />
        </div>

        <ChipRow label={t("meals.filtersLabel")}>
          <Chip
            selected={dishType === "all"}
            onSelect={() => setDishType("all")}
            className="h-11 px-3.5 text-[0.9375rem] whitespace-nowrap before:inset-0"
          >
            {t("meals.plan.picker.allTypes")}
          </Chip>
          {DISH_TYPES.map((type) => (
            <Chip
              key={type}
              selected={dishType === type}
              onSelect={() => setDishType(type)}
              className="h-11 px-3.5 text-[0.9375rem] whitespace-nowrap before:inset-0"
            >
              {t(`meals.dishTypes.${type}` as const)}
            </Chip>
          ))}
        </ChipRow>

        <p className="text-[0.8125rem] text-ink-secondary">
          {t("meals.plan.picker.hint")}
        </p>

        {filtered.length === 0 ? (
          <p className="rounded-card border border-hairline bg-surface-subtle p-4 text-center text-sm text-ink-secondary">
            {t("meals.plan.picker.empty")}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {filtered.map((recipe) => {
              const kcalLabel =
                recipe.kcalPerServing !== null
                  ? t("meals.plan.picker.kcalPerServing").replace(
                      "{n}",
                      KCAL_FMT.format(recipe.kcalPerServing),
                    )
                  : t("meals.plan.picker.kcalUnknown");
              const meta = [
                t(`meals.efforts.${recipe.effort}` as const),
                t(`meals.keeps.${recipe.keeps}` as const),
                kcalLabel,
              ].join(" · ");
              return (
                <li key={recipe.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(recipe)}
                    className={cn(
                      "flex min-h-14 w-full cursor-pointer flex-col items-start gap-0.5 rounded-xl border border-hairline bg-surface-base px-3.5 py-2.5 text-left hover:bg-surface-subtle disabled:opacity-60",
                      FOCUS_RING_OFFSET,
                    )}
                  >
                    <span className="font-semibold wrap-anywhere text-ink-primary">
                      {recipe.name}
                    </span>
                    <span className="text-[0.8125rem] text-ink-secondary">
                      {meta}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Sheet>
  );
}
