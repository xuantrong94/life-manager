"use client";

import { Plus, Receipt, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { StaggerItem } from "@/components/shared/StaggerItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  type BudgetRow,
  budgetStatus,
  type CategoryBreakdown,
  type CategoryRecord,
  type MonthSummary,
  type TransactionRecord,
  type WalletRecord,
} from "@/features/finance/logic";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { formatVnd, formatVndFit } from "@/lib/money";
import { MonthBudgetCard } from "./MonthBudgetCard";
import { RecentTransactionsCard } from "./RecentTransactionsCard";
import { TransactionSheet } from "./TransactionSheet";

type Props = {
  month: string;
  currentMonth: string;
  today: string;
  categoryId: string | null;
  walletId: string | null;
  summary: MonthSummary;
  recentTransactions: TransactionRecord[];
  totalBudget: BudgetRow | null;
  categoryBudgets: BudgetRow[];
  monthBreakdown: CategoryBreakdown[];
  wallets: WalletRecord[];
  categories: CategoryRecord[];
};

/**
 * Nội dung tab Tổng quan trên `/finance`:
 * - Ba thẻ chỉ số (Tổng thu, Tổng chi, Còn lại) dùng shadcn Card + `formatVndFit` kèm `.sr-only` số đầy đủ.
 * - Trên điện thoại: Tổng thu & Tổng chi cạnh nhau, Còn lại cả hàng kèm gợi ý % ngân sách đã dùng khi có ngân sách tổng.
 * - Trên desktop: lưới 8/4 gồm `RecentTransactionsCard` (5 giao dịch mới nhất) cạnh `MonthBudgetCard` (ngân sách cả tháng).
 */
export function FinanceOverview({
  month,
  currentMonth,
  today,
  categoryId,
  walletId,
  summary,
  recentTransactions,
  totalBudget,
  categoryBudgets,
  monthBreakdown,
  wallets,
  categories,
}: Props) {
  const [addOpen, setAddOpen] = useState(false);

  const isNegativeBalance = summary.balanceVnd < 0;
  const hasFilter = Boolean(categoryId || walletId);
  const defaultTxDate = month === currentMonth ? today : `${month}-01`;
  const totalBudgetPercent = totalBudget
    ? budgetStatus(totalBudget.spentVnd, totalBudget.limitVnd).percent
    : null;

  return (
    <div data-finance-overview="" className="FinanceOverview flex flex-col gap-5">
      <section
        aria-label={t("finance.tabs.overview")}
        data-finance-summary-cards=""
        className="grid grid-cols-2 gap-3 lg:grid-cols-3"
      >
        {/* Thẻ Tổng thu */}
        <StaggerItem index={0}>
          <Card
            data-summary-card="income"
            className="h-full gap-2 px-3.5 py-3.5 sm:px-4 sm:py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-3"
          >
            <div className="flex items-center justify-between gap-2 lg:contents">
              <div className="min-w-0 lg:flex-1">
                <p className="text-[0.875rem] font-medium text-ink-secondary">
                  {t("finance.overview.totalIncome")}
                </p>
                <p className="mt-1 hidden truncate text-[1.375rem] leading-[1.3] font-semibold tabular-nums text-accent lg:block">
                  <span aria-hidden="true">
                    {formatVndFit(summary.incomeVnd)}
                  </span>
                </p>
              </div>
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-xl bg-card-green text-ink-green lg:size-10"
              >
                <TrendingUp className="size-4.5 lg:size-5" strokeWidth={2} />
              </span>
            </div>
            <p className="truncate text-[1.125rem] leading-[1.3] font-semibold tabular-nums text-accent sm:text-[1.25rem] lg:hidden">
              <span aria-hidden="true">{formatVndFit(summary.incomeVnd)}</span>
            </p>
            <span className="sr-only">{formatVnd(summary.incomeVnd)}</span>
          </Card>
        </StaggerItem>

        {/* Thẻ Tổng chi */}
        <StaggerItem index={1}>
          <Card
            data-summary-card="expense"
            className="h-full gap-2 px-3.5 py-3.5 sm:px-4 sm:py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-3"
          >
            <div className="flex items-center justify-between gap-2 lg:contents">
              <div className="min-w-0 lg:flex-1">
                <p className="text-[0.875rem] font-medium text-ink-secondary">
                  {t("finance.overview.totalExpense")}
                </p>
                <p className="mt-1 hidden truncate text-[1.375rem] leading-[1.3] font-semibold tabular-nums text-danger lg:block">
                  <span aria-hidden="true">
                    {formatVndFit(summary.expenseVnd)}
                  </span>
                </p>
              </div>
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-xl bg-card-pink text-ink-pink lg:size-10"
              >
                <TrendingDown className="size-4.5 lg:size-5" strokeWidth={2} />
              </span>
            </div>
            <p className="truncate text-[1.125rem] leading-[1.3] font-semibold tabular-nums text-danger sm:text-[1.25rem] lg:hidden">
              <span aria-hidden="true">
                {formatVndFit(summary.expenseVnd)}
              </span>
            </p>
            <span className="sr-only">{formatVnd(summary.expenseVnd)}</span>
          </Card>
        </StaggerItem>

        {/* Thẻ Còn lại */}
        <StaggerItem index={2} className="col-span-2 lg:col-span-1">
          <Card
            data-summary-card="balance"
            className="h-full flex-row items-center justify-between gap-3 px-4 py-4"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[0.875rem] font-medium text-ink-secondary">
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
                className={cn(
                  "mt-1 truncate text-[1.25rem] leading-[1.3] font-semibold tabular-nums sm:text-[1.375rem]",
                  isNegativeBalance ? "text-danger" : "text-ink-primary",
                )}
              >
                <span aria-hidden="true">
                  {formatVndFit(summary.balanceVnd)}
                </span>
                <span className="sr-only">{formatVnd(summary.balanceVnd)}</span>
              </p>
              {totalBudgetPercent !== null ? (
                <p className="mt-0.5 text-meta text-ink-secondary lg:hidden">
                  {t("finance.overview.budgetUsedHint").replace(
                    "{percent}",
                    String(totalBudgetPercent),
                  )}
                </p>
              ) : null}
            </div>
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-card-blue text-ink-blue"
            >
              <Wallet className="size-5" strokeWidth={2} />
            </span>
          </Card>
        </StaggerItem>
      </section>

      {!hasFilter && summary.count === 0 ? (
        <StaggerItem index={3}>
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
        </StaggerItem>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <StaggerItem index={3} className="lg:col-span-8">
            <RecentTransactionsCard
              transactions={recentTransactions}
              month={month}
              currentMonth={currentMonth}
              categoryId={categoryId}
              walletId={walletId}
              onAddTransaction={() => setAddOpen(true)}
            />
          </StaggerItem>
          <StaggerItem index={4} className="lg:col-span-4">
            <MonthBudgetCard
              month={month}
              currentMonth={currentMonth}
              totalBudget={totalBudget}
              categoryBudgets={categoryBudgets}
              breakdown={monthBreakdown}
            />
          </StaggerItem>
        </div>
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
