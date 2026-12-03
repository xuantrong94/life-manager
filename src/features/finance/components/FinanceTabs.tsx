"use client";

import {
  Check,
  ChevronDown,
  PiggyBank,
  ReceiptText,
  Tags,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildFinanceHref } from "@/features/finance/logic";
import type { FinanceMonthView, FinanceTab } from "@/features/finance/schema";
import { SEGMENT_TRACK, segmentStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t, type ViKey } from "@/lib/i18n/vi";

type Props = {
  activeTab: FinanceTab;
  monthView?: FinanceMonthView;
  currentMonth?: string;
  className?: string;
};

const PRIMARY_TABS: readonly {
  key: FinanceTab;
  labelKey: ViKey;
}[] = [
  { key: "overview", labelKey: "finance.tabs.overview" },
  { key: "transactions", labelKey: "finance.tabs.transactions" },
  { key: "budgets", labelKey: "finance.tabs.budgets" },
];

const MORE_TABS: readonly {
  key: FinanceTab;
  labelKey: ViKey;
  Icon: typeof Wallet;
}[] = [
  { key: "bills", labelKey: "finance.tabs.bills", Icon: ReceiptText },
  { key: "savings", labelKey: "finance.tabs.savings", Icon: PiggyBank },
  { key: "wallets", labelKey: "finance.tabs.wallets", Icon: Wallet },
  { key: "categories", labelKey: "finance.tabs.categories", Icon: Tags },
];

/**
 * Ba tab chính (Tổng quan, Giao dịch, Ngân sách) cùng menu "Khác" cho 4 mục phụ (Hóa đơn, Tiết kiệm, Ví, Danh mục).
 * Mọi mục đều là liên kết URL `?tab=`, giữ nguyên tháng và bộ lọc tương ứng.
 */
export function FinanceTabs({
  activeTab,
  monthView,
  currentMonth,
  className,
}: Props) {
  const activeMore = MORE_TABS.find((item) => item.key === activeTab) ?? null;

  const hrefFor = (key: FinanceTab) =>
    buildFinanceHref(key, {
      month: monthView?.month,
      currentMonth,
      categoryId: monthView?.categoryId,
      walletId: monthView?.walletId,
    });

  return (
    <nav
      aria-label={t("finance.tabs.groupLabel")}
      data-finance-tabs=""
      className={cn(
        "FinanceTabs inline-flex max-w-full flex-wrap items-center rounded-[1.375rem] sm:rounded-[1.75rem]",
        SEGMENT_TRACK,
        className,
      )}
    >
      {PRIMARY_TABS.map(({ key, labelKey }) => {
        const active = activeTab === key;
        return (
          <Link
            key={key}
            href={hrefFor(key)}
            aria-current={active ? "page" : undefined}
            data-finance-tab={key}
            className={cn(
              "inline-flex min-h-control flex-1 items-center justify-center rounded-pill px-3.5 text-[0.9375rem] whitespace-nowrap transition-colors sm:flex-initial",
              segmentStateClass(active),
            )}
          >
            {t(labelKey)}
          </Link>
        );
      })}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-finance-tabs-more=""
            aria-label={t("finance.tabs.menuLabel")}
            className={cn(
              "inline-flex min-h-control flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-pill px-3.5 text-[0.9375rem] whitespace-nowrap transition-colors sm:flex-initial",
              segmentStateClass(Boolean(activeMore)),
            )}
          >
            <span>
              {activeMore ? t(activeMore.labelKey) : t("finance.tabs.more")}
            </span>
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0"
              strokeWidth={2}
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {MORE_TABS.map(({ key, labelKey, Icon }) => {
            const active = activeTab === key;
            return (
              <DropdownMenuItem key={key} asChild>
                <Link
                  href={hrefFor(key)}
                  aria-current={active ? "page" : undefined}
                  data-finance-tab={key}
                  className="flex min-h-control items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-accent" : "text-ink-secondary",
                      )}
                      strokeWidth={1.75}
                    />
                    <span>{t(labelKey)}</span>
                  </span>
                  {active ? (
                    <Check
                      aria-hidden="true"
                      className="size-4 shrink-0 text-accent"
                      strokeWidth={2.25}
                    />
                  ) : null}
                </Link>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
