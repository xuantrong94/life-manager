"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { AreaTone } from "@/components/shared/ProgressBar";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  type BudgetRow,
  buildFinanceHref,
  type CategoryBreakdown,
  describeBudget,
} from "@/features/finance/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { formatVnd, formatVndShort } from "@/lib/money";

const TONE_FILL: Record<AreaTone, string> = {
  blue: "bg-ink-blue",
  green: "bg-ink-green",
  purple: "bg-ink-purple",
  orange: "bg-ink-orange",
  yellow: "bg-ink-yellow",
  pink: "bg-ink-pink",
};

type Props = {
  month: string;
  currentMonth: string;
  totalBudget: BudgetRow | null;
  categoryBudgets: BudgetRow[];
  breakdown: CategoryBreakdown[];
  className?: string;
};

/**
 * Thẻ tóm tắt Ngân sách tháng (chỉ đọc) trên tab Tổng quan `/finance`.
 * Tính trên cả tháng (không theo bộ lọc Danh mục/Ví); chưa có hạn mức tổng vẫn hiện chi theo danh mục và liên kết "Đặt ngân sách".
 */
export function MonthBudgetCard({
  month,
  currentMonth,
  totalBudget,
  categoryBudgets,
  breakdown,
  className,
}: Props) {
  const monthNumber = String(Number(month.slice(5, 7)) || 1);
  const totalDesc = totalBudget ? describeBudget(totalBudget) : null;
  const budgetByCategoryId = new Map(
    categoryBudgets
      .filter((b) => b.categoryId !== null)
      .map((b) => [b.categoryId as string, b]),
  );

  const budgetsHref = buildFinanceHref("budgets", {
    month,
    currentMonth,
  });

  const topCategories = breakdown.slice(0, 6);

  return (
    <Card
      data-month-budget-card=""
      className={cn("MonthBudgetCard gap-0 py-0", className)}
    >
      <CardHeader className="gap-y-1 px-5 py-4">
        <CardTitle className="text-[1.0625rem]">
          {totalBudget
            ? t("finance.overview.budgetCardTitle").replace(
                "{month}",
                monthNumber,
              )
            : t("finance.overview.budgetCardTitleNoLimit")}
        </CardTitle>
        <CardDescription className="tabular-nums">
          {totalBudget
            ? t("finance.overview.budgetRatio")
                .replace("{spent}", formatVnd(totalBudget.spentVnd))
                .replace("{limit}", formatVnd(totalBudget.limitVnd))
            : t("finance.overview.budgetNoLimitHint")}
        </CardDescription>
        {totalDesc ? (
          <CardAction>
            {totalDesc.over ? (
              <span
                data-budget-over-badge=""
                className="inline-flex items-center rounded-pill border border-danger px-2 py-0.5 text-[0.75rem] font-semibold whitespace-nowrap text-danger"
              >
                <span aria-hidden="true">{totalDesc.statusShortText}</span>
                <span className="sr-only">{totalDesc.statusFullText}</span>
              </span>
            ) : (
              <span className="text-[1.125rem] font-semibold tabular-nums text-accent">
                {totalDesc.percent}%
              </span>
            )}
          </CardAction>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-5 pt-0 pb-4">
        {totalDesc ? (
          <Progress
            value={totalDesc.percent}
            max={100}
            aria-label={totalDesc.ariaLabel}
            aria-valuetext={totalDesc.ariaLabel}
            className="h-2"
            indicatorClassName={totalDesc.over ? "bg-danger" : "bg-accent"}
          />
        ) : null}

        {topCategories.length > 0 ? (
          <ul
            className={cn(
              "flex flex-col gap-1",
              totalDesc && "border-t border-hairline pt-3",
            )}
          >
            {topCategories.map((item) => {
              const catBudget = budgetByCategoryId.get(item.categoryId);
              const catDesc = catBudget ? describeBudget(catBudget) : null;
              const barPercent = catDesc ? catDesc.percent : item.percent;
              const isOver = catDesc?.over ?? false;
              const fillClass = isOver
                ? "bg-danger"
                : TONE_FILL[item.color] ?? "bg-accent";
              const targetHref = buildFinanceHref("transactions", {
                month,
                currentMonth,
                categoryId: item.categoryId,
                walletId: null,
              });
              const ariaLabel = catDesc
                ? catDesc.ariaLabel
                : `${item.name}: ${formatVnd(item.totalVnd)} (${item.percent}%)`;

              return (
                <li key={item.categoryId} data-budget-category-row={item.categoryId}>
                  <Link
                    href={targetHref}
                    className={cn(
                      "flex min-h-control flex-col justify-center gap-1.5 rounded-control px-2 py-1.5 transition-colors hover:bg-surface-subtle",
                      FOCUS_RING_OFFSET,
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-2 text-[0.875rem]">
                      <span className="truncate font-medium text-ink-primary">
                        {item.name}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 tabular-nums",
                          isOver
                            ? "font-semibold text-danger"
                            : "text-ink-secondary",
                        )}
                      >
                        {isOver && catDesc ? (
                          <>
                            <span aria-hidden="true">
                              {t("finance.budgets.overBy").replace(
                                "{amount}",
                                formatVndShort(catDesc.overBy),
                              )}
                            </span>
                            <span className="sr-only">
                              {catDesc.statusFullText}
                            </span>
                          </>
                        ) : (
                          formatVnd(item.totalVnd)
                        )}
                      </span>
                    </div>
                    <Progress
                      value={barPercent}
                      max={100}
                      aria-label={ariaLabel}
                      aria-valuetext={ariaLabel}
                      indicatorClassName={fillClass}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="border-t border-hairline pt-3 text-meta text-ink-secondary">
            {t("finance.overview.budgetNoExpense")}
          </p>
        )}
      </CardContent>

      <CardFooter className="border-t border-hairline px-5 py-2">
        <Link
          href={budgetsHref}
          data-month-budget-link=""
          className={cn(
            "inline-flex min-h-control items-center gap-1 rounded-control px-1 text-[0.9375rem] font-medium text-accent hover:underline",
            FOCUS_RING_OFFSET,
          )}
        >
          <span>
            {totalBudget
              ? t("finance.tabs.budgets")
              : t("finance.budgets.setButton")}
          </span>
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0"
            strokeWidth={2}
          />
        </Link>
      </CardFooter>
    </Card>
  );
}
