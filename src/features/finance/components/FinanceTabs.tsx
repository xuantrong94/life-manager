"use client";

import Link from "next/link";
import type { FinanceTab } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";

type Props = {
  activeTab: FinanceTab;
};

const TABS: readonly {
  key: FinanceTab;
  href: string;
  labelKey: ViKey;
}[] = [
  {
    key: "wallets",
    href: "/finance",
    labelKey: "finance.tabs.wallets",
  },
  {
    key: "categories",
    href: "/finance?tab=categories",
    labelKey: "finance.tabs.categories",
  },
  {
    key: "transactions",
    href: "/finance?tab=transactions",
    labelKey: "finance.tabs.transactions",
  },
];

/**
 * Ba tab chuyển đổi Ví / Danh mục / Giao dịch theo URL (`?tab=wallets|categories|transactions`) trên `/finance` (Story 3.1 + 3.2, FR-18, FR-19):
 * mỗi tab là liên kết cao 44px dùng style chip, tab đang chọn có `aria-current="page"`.
 */
export function FinanceTabs({ activeTab }: Props) {
  return (
    <nav
      aria-label={t("finance.tabs.groupLabel")}
      data-finance-tabs=""
      className="mt-2 mb-4 flex flex-wrap gap-2"
    >
      {TABS.map((tab) => {
        const selected = activeTab === tab.key;
        return (
          <Link
            key={tab.key}
            href={tab.href}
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
