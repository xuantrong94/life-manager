import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { Card } from "@/components/ui/card";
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
  getTransaction,
  listTransactionsInMonth,
  listWallets,
} from "@/features/finance/queries";
import {
  type FinanceMonthView,
  type FinanceTab,
  parseFinanceMonthView,
  parseFinanceTab,
} from "@/features/finance/schema";
import { parseEditParam } from "@/lib/edit-param";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type ResolvedSearchParams = Record<string, string | string[] | undefined>;
type SearchParams = Promise<ResolvedSearchParams>;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function FinancePageHeader({
  activeTab,
  monthView,
  currentMonth,
}: {
  activeTab: FinanceTab;
  monthView: FinanceMonthView;
  currentMonth: string;
}) {
  return (
    <header className="FinancePageHeader flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <p className="mt-0.5 text-meta text-ink-secondary">
          {t("finance.subtitle")}
        </p>
        <FeedbackSlot className="mt-1" />
      </div>
      <FinanceTabs
        activeTab={activeTab}
        monthView={monthView}
        currentMonth={currentMonth}
      />
    </header>
  );
}

function FinancePageSkeleton() {
  return (
    <div className="FinancePageSkeleton flex w-full flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Skeleton className="h-8 w-32 rounded-lg" />
          <Skeleton className="mt-1.5 h-4 w-64 rounded-md" />
          <div aria-hidden="true" className="mt-1 h-9" />
        </div>
        <Skeleton className="h-11 w-full max-w-[360px] rounded-[1.375rem] sm:h-13 sm:rounded-[1.75rem]" />
      </div>

      <Skeleton className="h-[76px] w-full rounded-card" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Skeleton className="h-[88px] rounded-card" />
        <Skeleton className="h-[88px] rounded-card" />
        <Skeleton className="col-span-2 h-[88px] rounded-card lg:col-span-1" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-[340px] rounded-card lg:col-span-8" />
        <Skeleton className="h-[280px] rounded-card lg:col-span-4" />
      </div>
    </div>
  );
}

async function FinancePageContent({
  activeTab,
  resolvedParams,
}: {
  activeTab: FinanceTab;
  resolvedParams: ResolvedSearchParams;
}) {
  const user = await requireUser();
  const today = toLocalDate(new Date());
  const currentMonth = today.slice(0, 7);
  const monthView = parseFinanceMonthView(resolvedParams, today);

  await ensureFinanceDefaults(user.id);

  if (activeTab === "overview") {
    const filters = {
      categoryId: monthView.categoryId,
      walletId: monthView.walletId,
    };
    const [summary, recentTx, budgetsData, monthBreakdown, wallets, categories] =
      await Promise.all([
        getMonthSummary(user.id, monthView.month, filters),
        listTransactionsInMonth(user.id, monthView.month, filters, 5),
        getBudgetsForMonth(user.id, monthView.month),
        getExpenseByCategory(user.id, monthView.month),
        listWallets(user.id),
        listCategories(user.id),
      ]);
    return (
      <div className="flex w-full flex-col gap-5">
        <FinancePageHeader
          activeTab="overview"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <Card className="flex flex-col gap-3 px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between">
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
        </Card>
        <FinanceOverview
          month={monthView.month}
          currentMonth={currentMonth}
          today={today}
          categoryId={monthView.categoryId}
          walletId={monthView.walletId}
          summary={summary}
          recentTransactions={recentTx.items}
          totalBudget={budgetsData.total}
          categoryBudgets={budgetsData.categories}
          monthBreakdown={monthBreakdown}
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
    const editId = parseEditParam(firstParam(resolvedParams.edit));
    const [txResult, wallets, categories, editTarget] = await Promise.all([
      listTransactionsInMonth(user.id, monthView.month, filters, 500),
      listWallets(user.id),
      listCategories(user.id),
      editId ? getTransaction(user.id, editId) : null,
    ]);
    return (
      <div className="flex w-full flex-col gap-5">
        <FinancePageHeader
          activeTab="transactions"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <Card className="flex flex-col gap-3 px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between">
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
        </Card>
        <TransactionList
          transactions={txResult.items}
          wallets={wallets}
          categories={categories}
          today={today}
          month={monthView.month}
          truncated={txResult.truncated}
          editTarget={editTarget}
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
      <div className="flex w-full flex-col gap-5">
        <FinancePageHeader
          activeTab="budgets"
          monthView={monthView}
          currentMonth={currentMonth}
        />
        <Card className="px-4 py-3.5">
          <FinanceMonthNav
            activeTab="budgets"
            month={monthView.month}
            currentMonth={currentMonth}
          />
        </Card>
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
      <div className="flex w-full flex-col gap-5">
        <FinancePageHeader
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
      <div className="flex w-full flex-col gap-5">
        <FinancePageHeader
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
      <div className="flex w-full flex-col gap-5">
        <FinancePageHeader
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
    <div className="flex w-full flex-col gap-5">
      <FinancePageHeader
        activeTab="wallets"
        monthView={monthView}
        currentMonth={currentMonth}
      />
      <WalletList wallets={wallets} />
    </div>
  );
}

async function FinanceRouteView({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const resolvedParams = await searchParams;
  const activeTab = parseFinanceTab(resolvedParams);
  const suspenseKey = [
    activeTab,
    firstParam(resolvedParams.month),
    firstParam(resolvedParams.category),
    firstParam(resolvedParams.wallet),
  ].join(":");

  return (
    <Suspense key={suspenseKey} fallback={<FinancePageSkeleton />}>
      <FinancePageContent
        activeTab={activeTab}
        resolvedParams={resolvedParams}
      />
    </Suspense>
  );
}

/**
 * Trang Thu chi `/finance`: bọc `Suspense` quanh phần đọc `searchParams` và gắn `key` theo tab/tháng/bộ lọc
 * để hiện ngay `FinancePageSkeleton` khi chuyển, gieo lười Ví & Danh mục mặc định qua `ensureFinanceDefaults(user.id)`.
 */
export default function FinancePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<FinancePageSkeleton />}>
      <FinanceRouteView searchParams={searchParams} />
    </Suspense>
  );
}
