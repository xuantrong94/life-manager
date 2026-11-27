"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buildFinanceHref, shiftFinanceMonth } from "@/features/finance/logic";
import type { FinanceTab } from "@/features/finance/schema";
import { formatMonthYear } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type Props = {
  activeTab: Extract<FinanceTab, "overview" | "transactions" | "budgets">;
  month: string;
  currentMonth: string;
  categoryId?: string | null;
  walletId?: string | null;
};

/**
 * Thanh điều hướng tháng `‹ Tháng 11, 2026 ›` + liên kết `"Hôm nay"` trên hai tab Tổng quan và Giao dịch của `/finance` (Story 3.3, FR-21):
 * - Nút `‹` (`aria-label="Tháng trước"`) và `›` (`aria-label="Tháng sau"`) cao 44px, giữ nguyên bộ lọc `category` / `wallet`.
 * - Vô hiệu hóa (`aria-disabled="true"`) khi chạm biên `"2000-01"` hoặc `"2100-12"`.
 * - Nhãn tháng dùng `formatMonthYear("${month}-01")` kèm `aria-live="polite"`.
 */
export function FinanceMonthNav({
  activeTab,
  month,
  currentMonth,
  categoryId,
  walletId,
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

  const navBtnClass =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-field bg-surface-base text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent";
  const disabledBtnClass =
    "inline-flex size-11 shrink-0 cursor-not-allowed items-center justify-center rounded-full border border-field bg-surface-base text-ink-tertiary opacity-50";

  return (
    <div
      data-finance-month-nav=""
      className="FinanceMonthNav my-3 flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2">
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
          className="min-w-[min(140px,36vw)] text-center text-[1.125rem] font-semibold text-ink-primary"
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
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-pill border border-field bg-surface-base px-3.5 text-[0.9375rem] font-medium whitespace-nowrap text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent"
      >
        {t("finance.monthNav.today")}
      </Link>
    </div>
  );
}
