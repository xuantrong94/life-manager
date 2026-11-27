import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { BillList } from "@/features/finance/components/BillList";
import { BudgetList } from "@/features/finance/components/BudgetList";
import { CategoryList } from "@/features/finance/components/CategoryList";
import { FinanceFilters } from "@/features/finance/components/FinanceFilters";
import { FinanceMonthNav } from "@/features/finance/components/FinanceMonthNav";
import { FinanceOverview } from "@/features/finance/components/FinanceOverview";
import { FinanceTabs } from "@/features/finance/components/FinanceTabs";
import { GoalList } from "@/features/finance/components/GoalList";
import { TransactionList } from "@/features/finance/components/TransactionList";
import { WalletList } from "@/features/finance/components/WalletList";
import {
  ensureFinanceDefaults,
  getBudgetsForMonth,
  getExpenseByCategory,
  getMonthSummary,
  listBillPaymentsInMonth,
  listBills,
  listCategories,
  listSavingsGoals,
  listTransactionsInMonth,
  listWallets,
} from "@/features/finance/queries";
import {
  parseFinanceMonthView,
  parseFinanceTab,
} from "@/features/finance/schema";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function FinancePageSkeleton() {
  return (
    <div className="FinancePageSkeleton mx-auto w-full max-w-[640px]">
      <Skeleton className="mb-1 h-9 w-36 rounded-lg" />
      <div className="mt-1 mb-3 flex gap-2 overflow-hidden py-1.5">
        <Skeleton className="h-11 w-24 shrink-0 rounded-pill" />
        <Skeleton className="h-11 w-24 shrink-0 rounded-pill" />
        <Skeleton className="h-11 w-24 shrink-0 rounded-pill" />
        <Skeleton className="h-11 w-24 shrink-0 rounded-pill" />
        <Skeleton className="h-11 w-24 shrink-0 rounded-pill" />
        <Skeleton className="h-11 w-20 shrink-0 rounded-pill" />
        <Skeleton className="h-11 w-28 shrink-0 rounded-pill" />
      </div>
      <div className="my-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Skeleton className="size-11 rounded-full" />
          <Skeleton className="h-6 w-36 rounded-md" />
          <Skeleton className="size-11 rounded-full" />
        </div>
        <Skeleton className="h-11 w-24 rounded-pill" />
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2.5 md:grid-cols-3">
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="col-span-2 h-20 rounded-card md:col-span-1" />
      </div>
      <div className="overflow-hidden rounded-card border border-hairline">
        <div className="flex min-h-[60px] items-center gap-3 px-3 py-2">
          <Skeleton className="size-10 rounded-xl" />
          <div className="flex-1">
            <Skeleton className="h-4 w-36 rounded-md" />
            <Skeleton className="mt-1.5 h-3 w-20 rounded-md" />
          </div>
        </div>
        <div className="flex min-h-[60px] items-center gap-3 border-t border-hairline px-3 py-2">
          <Skeleton className="size-10 rounded-xl" />
          <div className="flex-1">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="mt-1.5 h-3 w-24 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

async function FinancePageContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [user, resolvedParams] = await Promise.all([
    requireUser(),
    searchParams,
  ]);
  const today = toLocalDate(new Date());
  const currentMonth = today.slice(0, 7);
  const activeTab = parseFinanceTab(resolvedParams);
  const monthView = parseFinanceMonthView(resolvedParams, today);

  await ensureFinanceDefaults(user.id);

  if (activeTab === "overview") {
    const filters = {
      categoryId: monthView.categoryId,
      walletId: monthView.walletId,
    };
    const [summary, breakdown, wallets, categories] = await Promise.all([
      getMonthSummary(user.id, monthView.month, filters),
      getExpenseByCategory(user.id, monthView.month, filters),
      listWallets(user.id),
      listCategories(user.id),
    ]);
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <FinanceTabs
          activeTab="overview"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <FinanceMonthNav
          activeTab="overview"
          month={monthView.month}
          currentMonth={currentMonth}
          categoryId={monthView.categoryId}
          walletId={monthView.walletId}
        />
        <FinanceFilters
          activeTab="overview"
          month={monthView.month}
          currentMonth={currentMonth}
          categoryId={monthView.categoryId}
          walletId={monthView.walletId}
          categories={categories}
          wallets={wallets}
        />
        <FinanceOverview
          month={monthView.month}
          currentMonth={currentMonth}
          today={today}
          walletId={monthView.walletId}
          summary={summary}
          breakdown={breakdown}
          wallets={wallets}
          categories={categories}
        />
      </div>
    );
  }

  if (activeTab === "transactions") {
    const filters = {
      categoryId: monthView.categoryId,
      walletId: monthView.walletId,
    };
    const [txResult, wallets, categories] = await Promise.all([
      listTransactionsInMonth(user.id, monthView.month, filters, 500),
      listWallets(user.id),
      listCategories(user.id),
    ]);
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <FinanceTabs
          activeTab="transactions"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <FinanceMonthNav
          activeTab="transactions"
          month={monthView.month}
          currentMonth={currentMonth}
          categoryId={monthView.categoryId}
          walletId={monthView.walletId}
        />
        <FinanceFilters
          activeTab="transactions"
          month={monthView.month}
          currentMonth={currentMonth}
          categoryId={monthView.categoryId}
          walletId={monthView.walletId}
          categories={categories}
          wallets={wallets}
        />
        <TransactionList
          transactions={txResult.items}
          wallets={wallets}
          categories={categories}
          today={today}
          month={monthView.month}
          truncated={txResult.truncated}
        />
      </div>
    );
  }

  if (activeTab === "budgets") {
    const [budgetsData, categories] = await Promise.all([
      getBudgetsForMonth(user.id, monthView.month),
      listCategories(user.id),
    ]);
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <FinanceTabs
          activeTab="budgets"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <FinanceMonthNav
          activeTab="budgets"
          month={monthView.month}
          currentMonth={currentMonth}
        />
        <BudgetList
          month={monthView.month}
          totalBudget={budgetsData.total}
          categoryBudgets={budgetsData.categories}
          previousHasBudgets={budgetsData.previousHasBudgets}
          categories={categories}
        />
      </div>
    );
  }

  if (activeTab === "bills") {
    const [bills, paymentsInMonth, wallets, categories] = await Promise.all([
      listBills(user.id),
      listBillPaymentsInMonth(user.id, currentMonth),
      listWallets(user.id),
      listCategories(user.id),
    ]);
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <FinanceTabs
          activeTab="bills"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <BillList
          bills={bills}
          paymentsInMonth={paymentsInMonth}
          wallets={wallets}
          categories={categories}
          today={today}
        />
      </div>
    );
  }

  if (activeTab === "savings") {
    const goals = await listSavingsGoals(user.id);
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <FinanceTabs
          activeTab="savings"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <GoalList goals={goals} today={today} />
      </div>
    );
  }

  if (activeTab === "categories") {
    const categories = await listCategories(user.id);
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <FinanceTabs
          activeTab="categories"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <CategoryList categories={categories} />
      </div>
    );
  }

  const wallets = await listWallets(user.id);
  return (
    <div className="mx-auto w-full max-w-[640px]">
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("finance.title")}
      </h1>
      <FinanceTabs
        activeTab="wallets"
        monthView={monthView}
        currentMonth={currentMonth}
      />
      <WalletList wallets={wallets} />
    </div>
  );
}

/**
 * Trang Thu chi `/finance` (Story 3.1..3.3, FR-18, FR-19, FR-21):
 * bọc `Suspense` quanh phần đọc `searchParams` (`?tab=overview|transactions|wallets|categories&month=YYYY-MM&category=<uuid>&wallet=<uuid>`),
 * gieo lười Ví `"Tiền mặt"` và 11 Danh mục mặc định qua `ensureFinanceDefaults(user.id)` và hiển thị 4 tab Tổng quan (mặc định), Giao dịch, Ví, Danh mục.
 */
export default function FinancePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<FinancePageSkeleton />}>
      <FinancePageContent searchParams={searchParams} />
    </Suspense>
  );
}
