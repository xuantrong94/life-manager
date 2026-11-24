import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { CategoryList } from "@/features/finance/components/CategoryList";
import { FinanceTabs } from "@/features/finance/components/FinanceTabs";
import { TransactionList } from "@/features/finance/components/TransactionList";
import { WalletList } from "@/features/finance/components/WalletList";
import {
  ensureFinanceDefaults,
  listCategories,
  listTransactions,
  listWallets,
} from "@/features/finance/queries";
import { parseFinanceTab } from "@/features/finance/schema";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function FinancePageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[640px]">
      <Skeleton className="mb-2 h-9 w-36 rounded-lg" />
      <div className="mt-2 mb-4 flex gap-2">
        <Skeleton className="h-11 w-20 rounded-pill" />
        <Skeleton className="h-11 w-28 rounded-pill" />
        <Skeleton className="h-11 w-28 rounded-pill" />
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
  const activeTab = parseFinanceTab(resolvedParams);

  await ensureFinanceDefaults(user.id);

  if (activeTab === "transactions") {
    const today = toLocalDate(new Date());
    const [transactions, wallets, categories] = await Promise.all([
      listTransactions(user.id, 50),
      listWallets(user.id),
      listCategories(user.id),
    ]);
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("finance.title")}
        </h1>
        <FinanceTabs activeTab="transactions" />
        <TransactionList
          transactions={transactions}
          wallets={wallets}
          categories={categories}
          today={today}
        />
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
        <FinanceTabs activeTab="categories" />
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
      <FinanceTabs activeTab="wallets" />
      <WalletList wallets={wallets} />
    </div>
  );
}

/**
 * Trang Thu chi `/finance` (Story 3.1 + 3.2, FR-18, FR-19):
 * bọc `Suspense` quanh phần đọc `searchParams` (`?tab=wallets|categories|transactions`),
 * gieo lười Ví `"Tiền mặt"` và 11 Danh mục mặc định qua `ensureFinanceDefaults(user.id)` và hiển thị tab Ví, Danh mục hoặc Giao dịch.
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
