import { ChevronRight } from "lucide-react";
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
  "flex flex-wrap justify-between gap-x-3 border-t border-hairline py-2 text-sm text-ink-primary";

type Props = {
  estimate: CalorieEstimate;
  servings: number;
  /** Cách viết lượng của một nguyên liệu, giống danh sách nguyên liệu. */
  amountText: (item: RecipeIngredient) => string;
};

/** Thẻ "Calo ước tính" ở trang chi tiết Công thức (Story 5.8). */
export function CalorieCard({ estimate, servings, amountText }: Props) {
  const { total, perServing, lines, missingCount } = estimate;
  return (
    <section
      aria-labelledby="calorie-card-title"
      className="CalorieCard flex flex-col gap-2 rounded-card border border-hairline bg-card-orange p-3.5 text-ink-primary"
    >
      <h2 id="calorie-card-title" className="text-lg font-semibold">
        {t("meals.calories.title")}
      </h2>
      {total === null || perServing === null ? (
        <>
          <p>{t("meals.calories.none")}</p>
          <p className="text-[0.8125rem]">{t("meals.calories.noneHint")}</p>
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {[
              { value: total, label: t("meals.calories.whole") },
              {
                value: perServing,
                label: t("meals.calories.perServing").replace(
                  "{n}",
                  String(servings),
                ),
              },
            ].map(({ value, label }) => (
              <p key={label}>
                <span className="block text-[1.625rem] font-semibold wrap-anywhere tabular-nums">
                  {rounded(value)}
                </span>
                <span className="text-[0.8125rem]">{label}</span>
              </p>
            ))}
          </div>
          {missingCount > 0 ? (
            <>
              <p className="text-[0.8125rem] font-semibold">
                {t("meals.calories.missing").replace(
                  "{n}",
                  String(missingCount),
                )}
              </p>
              <ul>
                {lines.map(({ item, result }, i) =>
                  result.status === "missing" ? (
                    <li key={i} className={ROW}>
                      <span className="min-w-0 wrap-anywhere">{item.name}</span>
                      <span className="ml-auto tabular-nums wrap-anywhere">
                        {amountText(item)}
                      </span>
                      <span className="basis-full text-[0.8125rem]">
                        {t(`meals.calories.reasons.${result.reason}` as const)}
                      </span>
                    </li>
                  ) : null,
                )}
              </ul>
            </>
          ) : null}
          <details className="group">
            <summary
              className={cn(
                "flex min-h-11 w-fit cursor-pointer list-none items-center gap-1 rounded-md text-[0.9375rem] underline underline-offset-3 [&::-webkit-details-marker]:hidden",
                FOCUS_RING_OFFSET,
              )}
            >
              <ChevronRight
                aria-hidden="true"
                className="size-4 shrink-0 group-open:rotate-90"
              />
              {t("meals.calories.breakdown")}
            </summary>
            <ul>
              {lines.map(({ item, result }, i) =>
                result.status === "counted" ? (
                  <li key={i} className={ROW}>
                    <span className="min-w-0 wrap-anywhere">
                      {item.name} · {amountText(item)}
                    </span>
                    <span className="ml-auto tabular-nums">
                      {t("meals.calories.lineValue").replace(
                        "{n}",
                        decimal.format(Math.round(result.kcal)),
                      )}
                    </span>
                    <span className="basis-full text-[0.8125rem] wrap-anywhere">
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
        <p className="text-[0.8125rem]">{t("meals.calories.note")}</p>
      )}
    </section>
  );
}
