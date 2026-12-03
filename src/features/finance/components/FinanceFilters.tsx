"use client";

import { FilterX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildFinanceHref,
  type CategoryRecord,
  type WalletRecord,
} from "@/features/finance/logic";
import type { FinanceTab } from "@/features/finance/schema";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

const ALL_VALUE = "__all__";

type Props = {
  activeTab: Extract<FinanceTab, "overview" | "transactions">;
  month: string;
  currentMonth: string;
  categoryId: string | null;
  walletId: string | null;
  categories: CategoryRecord[];
  wallets: WalletRecord[];
  className?: string;
};

/**
 * Bộ lọc Danh mục và Ví dựng trên shadcn Select trong thẻ công cụ của `/finance`.
 * Ghi trực tiếp vào URL (`?category=<id>&wallet=<id>`); "Xóa lọc" chỉ hiện khi đang lọc.
 */
export function FinanceFilters({
  activeTab,
  month,
  currentMonth,
  categoryId,
  walletId,
  categories,
  wallets,
  className,
}: Props) {
  const router = useRouter();
  const baseId = useId();
  const categoryLabelId = `${baseId}-category-label`;
  const walletLabelId = `${baseId}-wallet-label`;

  const validCategoryId =
    categoryId && categories.some((c) => c.id === categoryId)
      ? categoryId
      : ALL_VALUE;
  const validWalletId =
    walletId && wallets.some((w) => w.id === walletId) ? walletId : ALL_VALUE;
  const hasFilter = validCategoryId !== ALL_VALUE || validWalletId !== ALL_VALUE;

  const clearHref = buildFinanceHref(activeTab, {
    month,
    currentMonth,
    categoryId: null,
    walletId: null,
  });

  function handleCategoryChange(nextValue: string) {
    const href = buildFinanceHref(activeTab, {
      month,
      currentMonth,
      categoryId: nextValue === ALL_VALUE ? null : nextValue,
      walletId: validWalletId === ALL_VALUE ? null : validWalletId,
    });
    router.push(href);
  }

  function handleWalletChange(nextValue: string) {
    const href = buildFinanceHref(activeTab, {
      month,
      currentMonth,
      categoryId: validCategoryId === ALL_VALUE ? null : validCategoryId,
      walletId: nextValue === ALL_VALUE ? null : nextValue,
    });
    router.push(href);
  }

  return (
    <div
      data-finance-filters=""
      className={cn(
        "FinanceFilters grid grid-cols-2 items-end gap-2.5 lg:flex lg:flex-wrap lg:items-center",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1 lg:flex-row lg:items-center lg:gap-2">
        <span
          id={categoryLabelId}
          className="text-[0.8125rem] font-medium whitespace-nowrap text-ink-secondary"
        >
          {t("finance.filters.categoryLabel")}
        </span>
        <Select value={validCategoryId} onValueChange={handleCategoryChange}>
          <SelectTrigger
            aria-labelledby={categoryLabelId}
            data-finance-filter-category=""
            className="w-full min-w-0 lg:w-[176px]"
          >
            <SelectValue placeholder={t("finance.filters.allCategories")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>
              {t("finance.filters.allCategories")}
            </SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
                {cat.archivedAt !== null
                  ? t("finance.filters.archivedSuffix")
                  : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-w-0 flex-col gap-1 lg:flex-row lg:items-center lg:gap-2">
        <span
          id={walletLabelId}
          className="text-[0.8125rem] font-medium whitespace-nowrap text-ink-secondary"
        >
          {t("finance.filters.walletLabel")}
        </span>
        <Select value={validWalletId} onValueChange={handleWalletChange}>
          <SelectTrigger
            aria-labelledby={walletLabelId}
            data-finance-filter-wallet=""
            className="w-full min-w-0 lg:w-[152px]"
          >
            <SelectValue placeholder={t("finance.filters.allWallets")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>
              {t("finance.filters.allWallets")}
            </SelectItem>
            {wallets.map((w) => (
              <SelectItem key={w.id} value={w.id}>
                {w.name}
                {w.archivedAt !== null
                  ? t("finance.filters.archivedSuffix")
                  : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasFilter ? (
        <Link
          href={clearHref}
          data-finance-filter-clear=""
          className={cn(
            "col-span-2 inline-flex h-control shrink-0 items-center justify-center gap-1.5 rounded-control border border-field bg-surface-subtle px-3.5 text-[0.875rem] font-medium whitespace-nowrap text-ink-primary transition-colors hover:bg-card-green/40 lg:col-span-1",
            FOCUS_RING_OFFSET,
          )}
        >
          <FilterX
            aria-hidden="true"
            className="size-4 shrink-0 text-ink-secondary"
            strokeWidth={1.75}
          />
          <span>{t("finance.filters.clear")}</span>
        </Link>
      ) : null}
    </div>
  );
}
