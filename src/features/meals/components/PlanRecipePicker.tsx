"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { Sheet } from "@/components/shared/Sheet";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DISH_TYPES,
  type DishType,
} from "@/features/meals/logic";
import type { PlanRecipeOption } from "@/features/meals/queries";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { toSearchKey } from "@/lib/search-key";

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
    const key = toSearchKey(query);
    return recipes.filter((r) => {
      if (dishType !== "all" && r.dishType !== dishType) return false;
      if (key && !toSearchKey(r.name).includes(key)) return false;
      return true;
    });
  }, [recipes, query, dishType]);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      className="PlanRecipePicker md:w-[36rem]"
    >
      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="relative">
          <Label htmlFor="plan-recipe-search" className="sr-only">
            {t("meals.plan.picker.searchLabel")}
          </Label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-secondary"
            strokeWidth={1.75}
          />
          <Input
            id="plan-recipe-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("meals.plan.picker.searchPlaceholder")}
            autoComplete="off"
            data-autofocus=""
            className="min-h-control bg-surface-subtle pl-11"
          />
        </div>

        <ChipRow label={t("meals.filtersLabel")}>
          <Chip
            selected={dishType === "all"}
            onSelect={() => setDishType("all")}
            className="h-control px-3.5 text-[0.9375rem] whitespace-nowrap before:inset-0"
          >
            {t("meals.plan.picker.allTypes")}
          </Chip>
          {DISH_TYPES.map((type) => (
            <Chip
              key={type}
              selected={dishType === type}
              onSelect={() => setDishType(type)}
              className="h-control px-3.5 text-[0.9375rem] whitespace-nowrap before:inset-0"
            >
              {t(`meals.dishTypes.${type}` as const)}
            </Chip>
          ))}
        </ChipRow>

        <p className="text-meta text-ink-secondary">
          {t("meals.plan.picker.hint")}
        </p>

        {filtered.length === 0 ? (
          <p className="rounded-card border border-dashed border-field bg-surface-subtle p-6 text-center text-sm text-ink-secondary">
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
              ].join(" · ");
              return (
                <li key={recipe.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(recipe)}
                    className={cn(
                      "flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-control border border-hairline bg-surface-base px-4 py-3 text-left transition-colors hover:border-accent hover:bg-surface-subtle disabled:opacity-60",
                      FOCUS_RING_OFFSET,
                    )}
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-semibold wrap-anywhere text-ink-primary">
                        {recipe.name}
                      </span>
                      <span className="text-meta text-ink-secondary">
                        {meta}
                      </span>
                    </div>
                    <Badge className="shrink-0 bg-surface-subtle tabular-nums text-ink-secondary">
                      {kcalLabel}
                    </Badge>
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
