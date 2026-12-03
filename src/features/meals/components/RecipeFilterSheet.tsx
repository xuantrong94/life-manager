"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Chip } from "@/components/shared/Chip";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  DISH_TYPES,
  type DishType,
  EFFORTS,
  type Effort,
  KEEPS,
  type Keeps,
} from "@/features/meals/logic";
import { t } from "@/lib/i18n/vi";

export type RecipeFilterSelection = {
  types: DishType[];
  efforts: Effort[];
  keeps: Keeps[];
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: RecipeFilterSelection;
  onApply: (next: RecipeFilterSelection) => void;
};

function toggleValue<T extends string>(list: T[], item: T, order: readonly T[]): T[] {
  const has = list.includes(item);
  const next = has ? list.filter((x) => x !== item) : [...list, item];
  return order.filter((x) => next.includes(x));
}

/** Bảng Bộ lọc thư viện Công thức: chọn nhiều Loại món, Công sức, Bảo quản; bấm Áp dụng mới lọc (Story 5.14). */
export function RecipeFilterSheet({
  open,
  onOpenChange,
  value,
  onApply,
}: Props) {
  const [draft, setDraft] = useState<RecipeFilterSelection>(value);

  const chipClass =
    "min-h-control h-auto py-1.5 px-3.5 text-sm whitespace-nowrap before:inset-0";

  const hasAny =
    draft.types.length > 0 ||
    draft.efforts.length > 0 ||
    draft.keeps.length > 0;

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("meals.filter.title")}
      className="RecipeFilterSheet md:w-[32.5rem]"
      footer={
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasAny}
            onClick={() => setDraft({ types: [], efforts: [], keeps: [] })}
            className="inline-flex min-h-control cursor-pointer items-center rounded-control px-1.5 text-sm font-semibold text-accent underline underline-offset-3 outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:text-ink-disabled disabled:no-underline"
          >
            {t("meals.filter.clearDraft")}
          </button>
          <Button
            type="button"
            onClick={() => onApply(draft)}
            className="flex-1 cursor-pointer sm:flex-none sm:min-w-36"
          >
            {t("meals.filter.apply")}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 px-4 py-3">
        <fieldset className="flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold text-ink-primary">
            {t("meals.filter.dishTypeGroup")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {DISH_TYPES.map((item) => {
              const selected = draft.types.includes(item);
              return (
                <Chip
                  key={item}
                  selected={selected}
                  onSelect={() =>
                    setDraft((prev) => ({
                      ...prev,
                      types: toggleValue(prev.types, item, DISH_TYPES),
                    }))
                  }
                  className={chipClass}
                >
                  {selected ? (
                    <Check
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                      strokeWidth={2.25}
                    />
                  ) : null}
                  <span>{t(`meals.dishTypes.${item}` as const)}</span>
                </Chip>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold text-ink-primary">
            {t("meals.filter.effortGroup")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {EFFORTS.map((item) => {
              const selected = draft.efforts.includes(item);
              return (
                <Chip
                  key={item}
                  selected={selected}
                  onSelect={() =>
                    setDraft((prev) => ({
                      ...prev,
                      efforts: toggleValue(prev.efforts, item, EFFORTS),
                    }))
                  }
                  className={chipClass}
                >
                  {selected ? (
                    <Check
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                      strokeWidth={2.25}
                    />
                  ) : null}
                  <span>{t(`meals.efforts.${item}` as const)}</span>
                </Chip>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold text-ink-primary">
            {t("meals.filter.keepsGroup")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {KEEPS.map((item) => {
              const selected = draft.keeps.includes(item);
              return (
                <Chip
                  key={item}
                  selected={selected}
                  onSelect={() =>
                    setDraft((prev) => ({
                      ...prev,
                      keeps: toggleValue(prev.keeps, item, KEEPS),
                    }))
                  }
                  className={chipClass}
                >
                  {selected ? (
                    <Check
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                      strokeWidth={2.25}
                    />
                  ) : null}
                  <span>{t(`meals.keeps.${item}` as const)}</span>
                </Chip>
              );
            })}
          </div>
        </fieldset>

        <p className="text-meta text-ink-secondary">
          {t("meals.filter.multiHint")}
        </p>
      </div>
    </Sheet>
  );
}
