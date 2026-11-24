"use client";

import Link from "next/link";
import { buildFinanceHref } from "@/features/finance/logic";
import type { FinanceMonthView, FinanceTab } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";

type Props = {
  activeTab: FinanceTab;
  monthView?: FinanceMonthView;
  currentMonth?: string;
};

const TABS: readonly {
  key: FinanceTab;
  labelKey: ViKey;
}[] = [
  {
    key: "overview",
    labelKey: "finance.tabs.overview",
  },
  {
    key: "transactions",
    labelKey: "finance.tabs.transactions",
  },
  {
    key: "wallets",
    labelKey: "finance.tabs.wallets",
  },
  {
    key: "categories",
    labelKey: "finance.tabs.categories",
  },
];

/**
 * Bốn tab chuyển đổi Tổng quan / Giao dịch / Ví / Danh mục theo URL (`?tab=overview|transactions|wallets|categories`) trên `/finance` (Story 3.1..3.3, FR-18, FR-19, FR-21):
 * - Mỗi tab là liên kết cao 44px dùng style chip, tab đang chọn có `aria-current="page"`.
 * - Khi chuyển qua lại giữa Tổng quan và Giao dịch, giữ nguyên tham số `month`, `category`, `wallet`.
 */
export function FinanceTabs({ activeTab, monthView, currentMonth }: Props) {
  return (
    <nav
      aria-label={t("finance.tabs.groupLabel")}
      data-finance-tabs=""
      className="mt-2 mb-4 flex flex-wrap gap-2"
    >
      {TABS.map((tab) => {
        const selected = activeTab === tab.key;
        const href = buildFinanceHref(tab.key, {
          month: monthView?.month,
          currentMonth,
          categoryId: monthView?.categoryId,
          walletId: monthView?.walletId,
        });
        return (
          <Link
            key={tab.key}
            href={href}
            aria-current={selected ? "page" : undefined}
            className={`relative inline-flex h-11 shrink-0 items-center justify-center rounded-pill border px-4 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              selected
                ? "border-accent bg-card-green font-semibold text-ink-primary"
                : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
            }`}
          >
            <span>{t(tab.labelKey)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
