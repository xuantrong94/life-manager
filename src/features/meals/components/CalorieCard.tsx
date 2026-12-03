import { ChevronDown, Flame } from "lucide-react";
import {
  type CalorieEstimate,
  type IngredientCalorieResult,
} from "@/features/meals/calories";
import type { RecipeIngredient } from "@/features/meals/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

const decimal = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

/** Tổng và mỗi suất làm tròn đến 10 kcal để không gợi độ chính xác không có thật. */
const rounded = (kcal: number) =>
  t("meals.calories.value").replace(
    "{n}",
    decimal.format(Math.round(kcal / 10) * 10),
  );

type Counted = Extract<IngredientCalorieResult, { status: "counted" }>;

/** Mục đã dùng, số gam và tỷ lệ thải bỏ đã trừ của một dòng. */
function explain({ food, approx, grams }: Counted) {
  const g = decimal.format(grams.grams);
  const weight =
    grams.source === "count"
      ? t("meals.calories.gramsCount")
          .replace("{n}", g)
          .replace("{each}", decimal.format(grams.perUnit))
          .replace("{unit}", grams.unit)
      : t(
          grams.source === "volume" && grams.estimated
            ? "meals.calories.gramsVolume"
            : "meals.calories.grams",
        ).replace("{n}", g);
  return [
    approx ? `${food.name} ${t("meals.calories.approx")}` : food.name,
    weight,
    food.waste
      ? t("meals.calories.waste").replace("{n}", decimal.format(food.waste))
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

const ROW =
  "flex flex-wrap justify-between gap-x-3 border-t border-hairline py-2.5 text-sm text-ink-primary";

type Props = {
  estimate: CalorieEstimate;
  servings: number;
  /** Cách viết lượng của một nguyên liệu, giống danh sách nguyên liệu. */
  amountText: (item: RecipeIngredient) => string;
};

/** Thẻ "Calo ước tính" ở trang chi tiết Công thức. */
export function CalorieCard({ estimate, servings, amountText }: Props) {
  const { total, perServing, lines, missingCount } = estimate;
  return (
    <section
      aria-labelledby="calorie-card-title"
      className="CalorieCard flex flex-col gap-3.5 rounded-card border border-hairline bg-surface-base p-5 text-ink-primary"
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-control bg-card-orange text-ink-orange">
          <Flame aria-hidden="true" className="size-4" strokeWidth={1.75} />
        </span>
        <h2 id="calorie-card-title" className="text-title text-ink-primary">
          {t("meals.calories.title")}
        </h2>
      </div>

      {total === null || perServing === null ? (
        <div className="rounded-control bg-surface-subtle p-3.5">
          <p className="text-sm font-medium text-ink-primary">
            {t("meals.calories.none")}
          </p>
          <p className="mt-1 text-meta text-ink-secondary">
            {t("meals.calories.noneHint")}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-control bg-surface-subtle p-3.5">
              <span className="block text-meta text-ink-secondary">
                {t("meals.calories.whole")}
              </span>
              <p className="mt-0.5 text-number wrap-anywhere tabular-nums text-ink-primary">
                {rounded(total)}
              </p>
            </div>
            <div className="rounded-control bg-card-green p-3.5">
              <span className="block text-meta text-ink-green">
                {t("meals.calories.perServing").replace(
                  "{n}",
                  String(servings),
                )}
              </span>
              <p className="mt-0.5 text-number wrap-anywhere tabular-nums text-ink-green">
                {rounded(perServing)}
              </p>
            </div>
          </div>

          {missingCount > 0 ? (
            <div className="rounded-control border border-hairline bg-surface-subtle p-3">
              <p className="text-meta font-semibold text-ink-primary">
                {t("meals.calories.missing").replace(
                  "{n}",
                  String(missingCount),
                )}
              </p>
              <ul className="mt-2">
                {lines.map(({ item, result }, i) =>
                  result.status === "missing" ? (
                    <li key={i} className={ROW}>
                      <span className="min-w-0 wrap-anywhere">{item.name}</span>
                      <span className="ml-auto tabular-nums wrap-anywhere text-ink-secondary">
                        {amountText(item)}
                      </span>
                      <span className="basis-full text-meta text-ink-secondary">
                        {t(`meals.calories.reasons.${result.reason}` as const)}
                      </span>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          ) : null}

          <details className="group">
            <summary
              className={cn(
                "flex min-h-control w-full cursor-pointer list-none items-center justify-between gap-2 rounded-control bg-surface-subtle px-3.5 text-[0.9375rem] font-medium text-accent transition-colors hover:bg-hairline [&::-webkit-details-marker]:hidden",
                FOCUS_RING_OFFSET,
              )}
            >
              <span>{t("meals.calories.breakdown")}</span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform group-open:rotate-180"
              />
            </summary>
            <ul className="mt-2">
              {lines.map(({ item, result }, i) =>
                result.status === "counted" ? (
                  <li key={i} className={ROW}>
                    <span className="min-w-0 wrap-anywhere">
                      {item.name} · {amountText(item)}
                    </span>
                    <span className="ml-auto font-medium tabular-nums">
                      {t("meals.calories.lineValue").replace(
                        "{n}",
                        decimal.format(Math.round(result.kcal)),
                      )}
                    </span>
                    <span className="basis-full text-meta wrap-anywhere text-ink-secondary">
                      {explain(result)}
                    </span>
                  </li>
                ) : null,
              )}
            </ul>
          </details>
        </>
      )}

      {total === null ? null : (
        <p className="text-meta text-ink-secondary">
          {t("meals.calories.note")}
        </p>
      )}
    </section>
  );
}
