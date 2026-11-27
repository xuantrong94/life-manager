"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import {
  buildFinanceHref,
  type CategoryRecord,
  type WalletRecord,
} from "@/features/finance/logic";
import type { FinanceTab } from "@/features/finance/schema";
import { t } from "@/lib/i18n/vi";

type Props = {
  activeTab: Extract<FinanceTab, "overview" | "transactions">;
  month: string;
  currentMonth: string;
  categoryId: string | null;
  walletId: string | null;
  categories: CategoryRecord[];
  wallets: WalletRecord[];
};

/**
 * Hàng bộ lọc Danh mục và Ví trên hai tab Tổng quan và Giao dịch của `/finance` (Story 3.3, FR-21):
 * - Hai `<select>` có `<label>` rõ ràng, chiều cao 44px (`h-11`), ghi lại bộ lọc vào URL (`?category=<id>&wallet=<id>`).
 * - Hiển thị cả Danh mục / Ví đã ẩn với hậu tố `" (đã ẩn)"` để người dùng vẫn lọc được dữ liệu lịch sử.
 * - Khi có ít nhất một bộ lọc đang bật, hiện liên kết `"Xóa lọc"` (`h-11`) giữ nguyên tab và tháng.
 */
export function FinanceFilters({
  activeTab,
  month,
  currentMonth,
  categoryId,
  walletId,
  categories,
  wallets,
}: Props) {
  const router = useRouter();
  const baseId = useId();
  const categorySelectId = `${baseId}-category`;
  const walletSelectId = `${baseId}-wallet`;

  const validCategoryId =
    categoryId && categories.some((c) => c.id === categoryId) ? categoryId : "";
  const validWalletId =
    walletId && wallets.some((w) => w.id === walletId) ? walletId : "";
  const hasFilter = Boolean(validCategoryId || validWalletId);

  const clearHref = buildFinanceHref(activeTab, {
    month,
    currentMonth,
    categoryId: null,
    walletId: null,
  });

  function handleCategoryChange(nextCategoryId: string) {
    const href = buildFinanceHref(activeTab, {
      month,
      currentMonth,
      categoryId: nextCategoryId || null,
      walletId: validWalletId || null,
    });
    router.push(href);
  }

  function handleWalletChange(nextWalletId: string) {
    const href = buildFinanceHref(activeTab, {
      month,
      currentMonth,
      categoryId: validCategoryId || null,
      walletId: nextWalletId || null,
    });
    router.push(href);
  }

  return (
    <div
      data-finance-filters=""
      className="FinanceFilters mb-4 flex flex-wrap items-end gap-2.5"
    >
      <div className="flex min-w-[160px] flex-1 flex-col gap-1">
        <label
          htmlFor={categorySelectId}
          className="text-[0.8125rem] font-medium text-ink-secondary"
        >
          {t("finance.filters.categoryLabel")}
        </label>
        <select
          id={categorySelectId}
          data-finance-filter-category=""
          value={validCategoryId}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="h-11 w-full cursor-pointer rounded-control border border-field bg-surface-base px-3 text-[0.9375rem] text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <option value="">{t("finance.filters.allCategories")}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
              {cat.archivedAt !== null
                ? t("finance.filters.archivedSuffix")
                : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-w-[160px] flex-1 flex-col gap-1">
        <label
          htmlFor={walletSelectId}
          className="text-[0.8125rem] font-medium text-ink-secondary"
        >
          {t("finance.filters.walletLabel")}
        </label>
        <select
          id={walletSelectId}
          data-finance-filter-wallet=""
          value={validWalletId}
          onChange={(e) => handleWalletChange(e.target.value)}
          className="h-11 w-full cursor-pointer rounded-control border border-field bg-surface-base px-3 text-[0.9375rem] text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <option value="">{t("finance.filters.allWallets")}</option>
          {wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
              {w.archivedAt !== null ? t("finance.filters.archivedSuffix") : ""}
            </option>
          ))}
        </select>
      </div>

      {hasFilter ? (
        <Link
          href={clearHref}
          data-finance-filter-clear=""
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-pill border border-field bg-surface-base px-3.5 text-[0.875rem] font-medium whitespace-nowrap text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("finance.filters.clear")}
        </Link>
      ) : null}
    </div>
  );
}
