"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buildFinanceHref, shiftFinanceMonth } from "@/features/finance/logic";
import type { FinanceTab } from "@/features/finance/schema";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { formatMonthYear } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type Props = {
  activeTab: Extract<FinanceTab, "overview" | "transactions" | "budgets">;
  month: string;
  currentMonth: string;
  categoryId?: string | null;
  walletId?: string | null;
  className?: string;
};

/**
 * Thanh điều hướng tháng `‹ Tháng 12, 2026 ›` + liên kết `"Hôm nay"` trong thẻ công cụ của `/finance`.
 * Giữ nguyên bộ lọc `category` / `wallet` và vô hiệu hóa tại biên `2000-01` / `2100-12`.
 */
export function FinanceMonthNav({
  activeTab,
  month,
  currentMonth,
  categoryId,
  walletId,
  className,
}: Props) {
  const prevMonth = shiftFinanceMonth(month, -1);
  const nextMonth = shiftFinanceMonth(month, 1);
  const monthLabel = formatMonthYear(`${month}-01`);

  const prevHref = prevMonth
    ? buildFinanceHref(activeTab, {
        month: prevMonth,
        currentMonth,
        categoryId,
        walletId,
      })
    : undefined;
  const nextHref = nextMonth
    ? buildFinanceHref(activeTab, {
        month: nextMonth,
        currentMonth,
        categoryId,
        walletId,
      })
    : undefined;
  const todayHref = buildFinanceHref(activeTab, {
    month: currentMonth,
    currentMonth,
    categoryId,
    walletId,
  });

  const navBtnClass = cn(
    "inline-flex size-control shrink-0 items-center justify-center rounded-full border border-field bg-surface-subtle text-ink-primary transition-colors hover:bg-card-green/40",
    FOCUS_RING_OFFSET,
  );
  const disabledBtnClass =
    "inline-flex size-control shrink-0 cursor-not-allowed items-center justify-center rounded-full border border-field bg-surface-subtle text-ink-tertiary opacity-50";

  return (
    <div
      data-finance-month-nav=""
      className={cn(
        "FinanceMonthNav flex flex-wrap items-center justify-between gap-2 sm:justify-start",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 sm:gap-2">
        {prevHref ? (
          <Link
            href={prevHref}
            aria-label={t("finance.monthNav.prevMonth")}
            data-finance-month-prev=""
            className={navBtnClass}
          >
            <ChevronLeft
              aria-hidden="true"
              className="size-5"
              strokeWidth={2}
            />
          </Link>
        ) : (
          <span
            role="link"
            aria-label={t("finance.monthNav.prevMonth")}
            aria-disabled="true"
            data-finance-month-prev=""
            className={disabledBtnClass}
          >
            <ChevronLeft
              aria-hidden="true"
              className="size-5"
              strokeWidth={2}
            />
          </span>
        )}

        <p
          aria-live="polite"
          data-finance-month-title=""
          className="px-1 text-center text-[1rem] font-semibold whitespace-nowrap text-ink-primary sm:min-w-[144px] sm:text-[1.125rem]"
        >
          {monthLabel}
        </p>

        {nextHref ? (
          <Link
            href={nextHref}
            aria-label={t("finance.monthNav.nextMonth")}
            data-finance-month-next=""
            className={navBtnClass}
          >
            <ChevronRight
              aria-hidden="true"
              className="size-5"
              strokeWidth={2}
            />
          </Link>
        ) : (
          <span
            role="link"
            aria-label={t("finance.monthNav.nextMonth")}
            aria-disabled="true"
            data-finance-month-next=""
            className={disabledBtnClass}
          >
            <ChevronRight
              aria-hidden="true"
              className="size-5"
              strokeWidth={2}
            />
          </span>
        )}
      </div>

      <Link
        href={todayHref}
        data-finance-month-today=""
        className={cn(
          "inline-flex h-control shrink-0 items-center justify-center rounded-pill border border-field bg-surface-subtle px-4 text-[0.9375rem] font-medium whitespace-nowrap text-ink-primary transition-colors hover:bg-card-green/40",
          FOCUS_RING_OFFSET,
        )}
      >
        {t("finance.monthNav.today")}
      </Link>
    </div>
  );
}
