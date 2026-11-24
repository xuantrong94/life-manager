"use client";

import { Plus, Receipt, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Button } from "@/components/ui/button";
import {
  buildFinanceHref,
  type CategoryBreakdown,
  type CategoryRecord,
  type MonthSummary,
  type WalletRecord,
} from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { formatVnd, formatVndShort } from "@/lib/money";
import {
  CATEGORY_COLOR_BG_CLASSES,
  CATEGORY_ICON_COMPONENTS,
} from "./CategorySheet";
import { TransactionSheet } from "./TransactionSheet";

type Props = {
  month: string;
  currentMonth: string;
  today: string;
  walletId: string | null;
  summary: MonthSummary;
  breakdown: CategoryBreakdown[];
  wallets: WalletRecord[];
  categories: CategoryRecord[];
};

/**
 * Nội dung tab Tổng quan trên `/finance` (Story 3.3, FR-21, UX-DR6):
 * - 3 thẻ chỉ số: Tổng thu (`bg-card-green`), Tổng chi (`bg-card-pink`), Còn lại (`bg-card-blue`).
 *   Trên màn hình hẹp hiển thị `formatVndShort`, trên `md:` hiển thị `formatVnd`, và luôn có `.sr-only` đọc số tiền đầy đủ.
 * - Khi `summary.balanceVnd < 0`, thẻ Còn lại hiển thị số âm màu `text-danger` kèm nhãn chữ `"Vượt thu"` (`border-danger text-danger`).
 * - Mục `"Chi theo danh mục"` hiển thị từng Danh mục chi tiêu có giao dịch trong tháng kèm `ProgressBar` và liên kết nhảy sang tab Giao dịch đã lọc theo danh mục đó.
 * - Khi tháng chưa có giao dịch nào (`summary.count === 0`), hiển thị `EmptyState` + nút `"+ Thêm giao dịch"`.
 */
export function FinanceOverview({
  month,
  currentMonth,
  today,
  walletId,
  summary,
  breakdown,
  wallets,
  categories,
}: Props) {
  const [addOpen, setAddOpen] = useState(false);

  const isNegativeBalance = summary.balanceVnd < 0;
  const defaultTxDate = month === currentMonth ? today : `${month}-01`;

  return (
    <div data-finance-overview="">
      <section
        aria-label={t("finance.tabs.overview")}
        data-finance-summary-cards=""
        className="mb-5 grid grid-cols-2 gap-2.5 md:grid-cols-3"
      >
        {/* Thẻ Tổng thu */}
        <div
          data-summary-card="income"
          className="rounded-card border border-hairline bg-card-green p-3.5"
        >
          <p className="text-[0.8125rem] font-medium text-ink-secondary">
            {t("finance.overview.totalIncome")}
          </p>
          <p className="mt-1 text-[1.25rem] leading-[1.3] font-semibold tabular-nums text-ink-primary">
            <span aria-hidden="true" className="md:hidden">
              {formatVndShort(summary.incomeVnd)}
            </span>
            <span aria-hidden="true" className="hidden md:inline">
              {formatVnd(summary.incomeVnd)}
            </span>
            <span className="sr-only">{formatVnd(summary.incomeVnd)}</span>
          </p>
        </div>

        {/* Thẻ Tổng chi */}
        <div
          data-summary-card="expense"
          className="rounded-card border border-hairline bg-card-pink p-3.5"
        >
          <p className="text-[0.8125rem] font-medium text-ink-secondary">
            {t("finance.overview.totalExpense")}
          </p>
          <p className="mt-1 text-[1.25rem] leading-[1.3] font-semibold tabular-nums text-ink-primary">
            <span aria-hidden="true" className="md:hidden">
              {formatVndShort(summary.expenseVnd)}
            </span>
            <span aria-hidden="true" className="hidden md:inline">
              {formatVnd(summary.expenseVnd)}
            </span>
            <span className="sr-only">{formatVnd(summary.expenseVnd)}</span>
          </p>
        </div>

        {/* Thẻ Còn lại */}
        <div
          data-summary-card="balance"
          className="col-span-2 rounded-card border border-hairline bg-card-blue p-3.5 md:col-span-1"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[0.8125rem] font-medium text-ink-secondary">
              {t("finance.overview.balance")}
            </p>
            {isNegativeBalance ? (
              <span
                data-over-income-badge=""
                className="inline-flex items-center rounded-pill border border-danger px-2 py-0.5 text-[0.75rem] font-semibold text-danger"
              >
                {t("finance.overview.overIncome")}
              </span>
            ) : null}
          </div>
          <p
            className={`mt-1 text-[1.25rem] leading-[1.3] font-semibold tabular-nums ${
              isNegativeBalance ? "text-danger" : "text-ink-primary"
            }`}
          >
            <span aria-hidden="true" className="md:hidden">
              {formatVndShort(summary.balanceVnd)}
            </span>
            <span aria-hidden="true" className="hidden md:inline">
              {formatVnd(summary.balanceVnd)}
            </span>
            <span className="sr-only">{formatVnd(summary.balanceVnd)}</span>
          </p>
        </div>
      </section>

      {summary.count === 0 ? (
        <EmptyState
          icon={Receipt}
          title={t("finance.overview.emptyTitle")}
          message={t("finance.overview.emptyMessage")}
          titleAs="h2"
          action={
            <Button
              type="button"
              requiresOnline
              onClick={() => setAddOpen(true)}
              className="cursor-pointer"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("finance.transactions.addButton")}</span>
            </Button>
          }
        />
      ) : (
        <>
          {breakdown.length > 0 ? (
            <section data-finance-expense-breakdown="">
              <h2 className="mb-2.5 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary uppercase">
                {t("finance.overview.expenseByCategory")}
              </h2>
              <ul className="overflow-hidden rounded-card border border-hairline">
                {breakdown.map((item) => {
                  const IconComp =
                    CATEGORY_ICON_COMPONENTS[item.icon] ?? Sparkles;
                  const bgClass =
                    CATEGORY_COLOR_BG_CLASSES[item.color] ?? "bg-card-green";
                  const targetHref = buildFinanceHref("transactions", {
                    month,
                    currentMonth,
                    categoryId: item.categoryId,
                    walletId,
                  });
                  const progressLabel = `${formatVnd(item.totalVnd)} · ${item.percent}%`;

                  return (
                    <li
                      key={item.categoryId}
                      data-breakdown-row={item.categoryId}
                      className="border-t border-hairline first:border-t-0"
                    >
                      <Link
                        href={targetHref}
                        className="flex min-h-[64px] items-center gap-3 px-3.5 py-3 outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <span
                          aria-hidden="true"
                          className={`grid size-10 shrink-0 place-items-center rounded-xl text-ink-primary ${bgClass}`}
                        >
                          <IconComp
                            aria-hidden="true"
                            className="size-[22px]"
                            strokeWidth={1.75}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="truncate text-base font-medium text-ink-primary">
                              {item.name}
                              {item.archived ? (
                                <span className="ml-1.5 text-[0.8125rem] font-normal text-ink-secondary">
                                  ({t("finance.transactions.archivedBadge")})
                                </span>
                              ) : null}
                            </span>
                          </div>
                          <ProgressBar
                            value={item.percent}
                            max={100}
                            label={progressLabel}
                            tone={item.color}
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <Button
            type="button"
            variant="outline"
            requiresOnline
            onClick={() => setAddOpen(true)}
            className="mt-4 h-12 w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
          >
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("finance.transactions.addButton")}</span>
          </Button>
        </>
      )}

      <TransactionSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultDate={defaultTxDate}
        wallets={wallets}
        categories={categories}
      />
    </div>
  );
}
