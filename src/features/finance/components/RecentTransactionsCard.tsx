"use client";

import { ChevronRight, FilterX, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  buildFinanceHref,
  type TransactionRecord,
} from "@/features/finance/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";
import {
  CATEGORY_COLOR_BG_CLASSES,
  CATEGORY_ICON_COMPONENTS,
} from "./CategorySheet";

type Props = {
  transactions: TransactionRecord[];
  month: string;
  currentMonth: string;
  categoryId: string | null;
  walletId: string | null;
  onAddTransaction: () => void;
  className?: string;
};

function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

/**
 * Thẻ danh sách 5 giao dịch mới nhất trên tab Tổng quan `/finance`.
 * Có liên kết gọn "Thêm giao dịch" (chặn khi mất mạng) và "Xem tất cả" giữ nguyên tháng + bộ lọc.
 */
export function RecentTransactionsCard({
  transactions,
  month,
  currentMonth,
  categoryId,
  walletId,
  onAddTransaction,
  className,
}: Props) {
  const { blocked, guard } = useRequireOnline(true);
  const hasFilter = Boolean(categoryId || walletId);

  const allHref = buildFinanceHref("transactions", {
    month,
    currentMonth,
    categoryId,
    walletId,
  });

  const clearHref = buildFinanceHref("overview", {
    month,
    currentMonth,
    categoryId: null,
    walletId: null,
  });

  const handleAdd = guard(() => {
    onAddTransaction();
  });

  return (
    <Card
      data-recent-transactions-card=""
      className={cn("RecentTransactionsCard gap-0 py-0", className)}
    >
      <CardHeader className="items-center gap-y-0.5 px-5 py-4">
        <CardTitle className="text-[1.0625rem]">
          {t("finance.overview.recentTitle")}
        </CardTitle>
        <CardDescription>
          {t("finance.overview.recentCount").replace(
            "{count}",
            String(transactions.length),
          )}
        </CardDescription>
        <CardAction className="self-center">
          <button
            type="button"
            aria-disabled={blocked || undefined}
            onClick={handleAdd}
            data-recent-add-tx=""
            className={cn(
              "inline-flex min-h-control cursor-pointer items-center gap-1 rounded-control px-2.5 text-[0.9375rem] font-medium whitespace-nowrap text-accent transition-colors hover:bg-card-green/50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
              FOCUS_RING_OFFSET,
            )}
          >
            <Plus aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
            <span>{t("finance.transactions.addButton")}</span>
          </button>
        </CardAction>
      </CardHeader>

      <CardContent className="px-5 pt-0 pb-2">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 border-t border-hairline py-8 text-center">
            <p className="text-base font-medium text-ink-primary">
              {hasFilter
                ? t("finance.overview.filteredEmptyTitle")
                : t("finance.overview.emptyTitle")}
            </p>
            <p className="text-meta text-ink-secondary">
              {hasFilter
                ? t("finance.overview.filteredEmptyMessage")
                : t("finance.overview.emptyMessage")}
            </p>
            {hasFilter ? (
              <Link
                href={clearHref}
                className={cn(
                  "mt-1 inline-flex min-h-control items-center gap-1.5 rounded-control px-3 text-[0.9375rem] font-medium text-accent hover:bg-card-green/50",
                  FOCUS_RING_OFFSET,
                )}
              >
                <FilterX aria-hidden="true" className="size-4" strokeWidth={1.75} />
                <span>{t("finance.filters.clear")}</span>
              </Link>
            ) : null}
          </div>
        ) : (
          <ul className="divide-y divide-hairline border-t border-hairline">
            {transactions.map((tx) => {
              const IconComp =
                CATEGORY_ICON_COMPONENTS[tx.categoryIcon] ?? Sparkles;
              const bgClass =
                CATEGORY_COLOR_BG_CLASSES[tx.categoryColor] ?? "bg-card-green";
              const isIncome = tx.kind === "income";
              const sign = isIncome ? "+" : "-";
              const title = tx.note?.trim() || tx.categoryName;

              return (
                <li
                  key={tx.id}
                  data-recent-tx-row={tx.id}
                  className="flex min-h-[60px] items-center gap-3 py-3"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl text-ink-primary",
                      bgClass,
                    )}
                  >
                    <IconComp
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={1.75}
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.9375rem] font-medium text-ink-primary">
                      {title}
                    </p>
                    <p className="truncate text-meta text-ink-secondary">
                      {[
                        formatShortDate(tx.date),
                        tx.time,
                        tx.categoryName,
                        tx.accountName,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>

                  <p
                    className={cn(
                      "shrink-0 text-[0.9375rem] font-semibold tabular-nums",
                      isIncome ? "text-accent" : "text-danger",
                    )}
                  >
                    {sign}
                    {formatVnd(tx.amountVnd)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      {transactions.length > 0 ? (
        <CardFooter className="border-t border-hairline px-5 py-2">
          <Link
            href={allHref}
            data-recent-view-all=""
            className={cn(
              "inline-flex min-h-control items-center gap-1 rounded-control px-1 text-[0.9375rem] font-medium text-accent hover:underline",
              FOCUS_RING_OFFSET,
            )}
          >
            <span>{t("finance.overview.viewAll")}</span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0"
              strokeWidth={2}
            />
          </Link>
        </CardFooter>
      ) : null}
    </Card>
  );
}
