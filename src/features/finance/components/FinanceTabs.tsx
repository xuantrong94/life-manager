"use client";

import Link from "next/link";
import { ChipRow } from "@/components/shared/ChipRow";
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
    key: "budgets",
    labelKey: "finance.tabs.budgets",
  },
  {
    key: "bills",
    labelKey: "finance.tabs.bills",
  },
  {
    key: "savings",
    labelKey: "finance.tabs.savings",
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
 * Bảy tab chuyển đổi Tổng quan / Giao dịch / Ngân sách / Hóa đơn / Tiết kiệm / Ví / Danh mục theo URL (`?tab=overview|transactions|budgets|bills|savings|wallets|categories`) trên `/finance` (Story 3.1..3.7, FR-18..FR-24):
 * - Bọc trong `ChipRow` cuộn ngang để không xuống dòng trên màn hình hẹp 375px.
 * - Mỗi tab là liên kết cao 44px dùng style chip, tab đang chọn có `aria-current="page"`.
 * - Khi chuyển qua lại giữa các tab theo tháng (Tổng quan, Giao dịch, Ngân sách), giữ nguyên tham số `month` (và giữ `category`, `wallet` giữa Tổng quan và Giao dịch).
 */
export function FinanceTabs({ activeTab, monthView, currentMonth }: Props) {
  return (
    <nav
      aria-label={t("finance.tabs.groupLabel")}
      data-finance-tabs=""
      className="mt-1 mb-3"
    >
      <ChipRow label={t("finance.tabs.groupLabel")}>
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
              className={`relative inline-flex h-11 shrink-0 snap-start items-center justify-center rounded-pill border px-4 text-[0.9375rem] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                selected
                  ? "border-accent bg-card-green font-semibold text-ink-primary"
                  : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
              }`}
            >
              <span>{t(tab.labelKey)}</span>
            </Link>
          );
        })}
      </ChipRow>
    </nav>
  );
}
