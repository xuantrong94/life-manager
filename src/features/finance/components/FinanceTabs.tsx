"use client";

import {
  ArrowLeftRight,
  LayoutDashboard,
  PiggyBank,
  ReceiptText,
  Tags,
  Target,
  Wallet,
} from "lucide-react";
import { SegmentedNav } from "@/components/shared/Segmented";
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
  Icon: typeof Wallet;
}[] = [
  {
    key: "overview",
    labelKey: "finance.tabs.overview",
    Icon: LayoutDashboard,
  },
  {
    key: "transactions",
    labelKey: "finance.tabs.transactions",
    Icon: ArrowLeftRight,
  },
  {
    key: "budgets",
    labelKey: "finance.tabs.budgets",
    Icon: Target,
  },
  {
    key: "bills",
    labelKey: "finance.tabs.bills",
    Icon: ReceiptText,
  },
  {
    key: "savings",
    labelKey: "finance.tabs.savings",
    Icon: PiggyBank,
  },
  {
    key: "wallets",
    labelKey: "finance.tabs.wallets",
    Icon: Wallet,
  },
  {
    key: "categories",
    labelKey: "finance.tabs.categories",
    Icon: Tags,
  },
];

/**
 * Bảy mục của `/finance` theo URL `?tab=` (Story 3.1..3.7, FR-18..FR-24): dropdown ở màn nhỏ, tabs khi vừa một hàng.
 * Chuyển giữa Tổng quan, Giao dịch, Ngân sách giữ tham số `month` (và `category`, `wallet` giữa Tổng quan và Giao dịch).
 */
export function FinanceTabs({ activeTab, monthView, currentMonth }: Props) {
  return (
    <div data-finance-tabs="" className="FinanceTabs mt-1 mb-3">
      <SegmentedNav
        label={t("finance.tabs.groupLabel")}
        menuLabel={t("finance.tabs.menuLabel")}
        activeKey={activeTab}
        items={TABS.map(({ key, labelKey, Icon }) => ({
          key,
          label: t(labelKey),
          icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
          href: buildFinanceHref(key, {
            month: monthView?.month,
            currentMonth,
            categoryId: monthView?.categoryId,
            walletId: monthView?.walletId,
          }),
        }))}
      />
    </div>
  );
}
