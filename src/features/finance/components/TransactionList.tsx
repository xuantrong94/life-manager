"use client";

import { Plus, Receipt, Sparkles } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  type CategoryRecord,
  groupTransactionsByDate,
  signedAmount,
  type TransactionRecord,
  type WalletRecord,
} from "@/features/finance/logic";
import { addDays, formatWeekdayShort } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import {
  CATEGORY_COLOR_BG_CLASSES,
  CATEGORY_ICON_COMPONENTS,
} from "./CategorySheet";
import { TransactionRowMenu } from "./TransactionRowMenu";
import { TransactionSheet } from "./TransactionSheet";

type Props = {
  transactions: TransactionRecord[];
  wallets: WalletRecord[];
  categories: CategoryRecord[];
  today: string;
  month?: string;
  truncated?: boolean;
};

function formatDayHeading(date: string, today: string): string {
  const shortText = formatWeekdayShort(date).toLocaleUpperCase("vi-VN");
  if (date === today) {
    return `${t("finance.transactions.dayTodayPrefix")}${shortText}`;
  }
  if (date === addDays(today, -1)) {
    return `${t("finance.transactions.dayYesterdayPrefix")}${shortText}`;
  }
  return shortText;
}

/**
 * Danh sách Giao dịch trên tab Giao dịch của `/finance?tab=transactions` (Story 3.2 + 3.3, FR-18, FR-21):
 * - Nhóm theo ngày giảm dần (`groupTransactionsByDate`), tiêu đề ngày in hoa (có tiền tố `"HÔM NAY · "` / `"HÔM QUA · "`)
 * - Mỗi dòng gồm ô biểu tượng Danh mục nền màu token (`card-*`), tên Danh mục, dòng phụ (`ghi chú · Ví` hoặc `Ví`),
 *   số tiền có dấu (`"-45.000đ"` cho chi, `"+17.600.000đ"` cho thu) và menu `⋯` (`TransactionRowMenu`)
 * - Khi `truncated = true`, hiện thông báo `"Hiển thị 500 giao dịch mới nhất của tháng."`
 * - Trạng thái rỗng có `EmptyState` (`"Tháng này chưa có giao dịch"`) + nút `"+ Thêm giao dịch"`.
 */
export function TransactionList({
  transactions,
  wallets,
  categories,
  today,
  month,
  truncated = false,
}: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<TransactionRecord | null>(null);

  const groups = groupTransactionsByDate(transactions);
  const currentMonth = today.slice(0, 7);
  const defaultTxDate =
    month && month !== currentMonth ? `${month}-01` : today;

  return (
    <div data-transaction-list="">
      {groups.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={t("finance.overview.emptyTitle")}
          message={t("finance.overview.emptyMessage")}
          titleAs="h2"
          action={
            <Button
              type="button"
              requiresOnline
              onClick={() => setAddOpen(true)}
              className="cursor-pointer"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("finance.transactions.addButton")}</span>
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {groups.map((group) => (
              <section key={group.date} data-transaction-day={group.date}>
                <h2 className="mb-2 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary">
                  {formatDayHeading(group.date, today)}
                </h2>
                <ul className="overflow-hidden rounded-card border border-hairline">
                  {group.items.map((item) => {
                    const IconComp =
                      CATEGORY_ICON_COMPONENTS[item.categoryIcon] ?? Sparkles;
                    const bgClass =
                      CATEGORY_COLOR_BG_CLASSES[item.categoryColor] ??
                      "bg-card-green";
                    const subline = item.note
                      ? `${item.note} · ${item.accountName}`
                      : item.accountName;
                    const amountLabel = signedAmount(
                      item.kind,
                      item.amountVnd,
                    );

                    return (
                      <li
                        key={item.id}
                        data-transaction-row={item.id}
                        className="flex min-h-[60px] items-center gap-3 border-t border-hairline py-2 pr-1 pl-3 first:border-t-0"
                      >
                        <span
                          aria-hidden="true"
                          className={`grid size-10 shrink-0 place-items-center rounded-xl text-ink-primary ${bgClass}`}
                        >
                          <IconComp
                            aria-hidden="true"
                            className="size-[22px]"
                            strokeWidth={1.75}
                          />
                        </span>

                        <button
                          type="button"
                          onClick={() => setEditing(item)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-control py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-base font-medium text-ink-primary">
                              {item.categoryName}
                            </p>
                            <p className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary">
                              {subline}
                            </p>
                          </div>
                          <span
                            data-transaction-amount={item.kind}
                            className={`shrink-0 pr-1 text-base font-semibold tabular-nums ${
                              item.kind === "income"
                                ? "text-accent"
                                : "text-ink-primary"
                            }`}
                          >
                            {amountLabel}
                          </span>
                        </button>

                        <TransactionRowMenu
                          transaction={item}
                          onEdit={(target) => setEditing(target)}
                        />
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          {truncated ? (
            <p
              data-transaction-truncated-notice=""
              className="mt-3 text-center text-[0.8125rem] text-ink-secondary"
            >
              {t("finance.overview.truncatedNotice")}
            </p>
          ) : null}

          <Button
            type="button"
            variant="outline"
            requiresOnline
            onClick={() => setAddOpen(true)}
            className="mt-4 h-12 w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
          >
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("finance.transactions.addButton")}</span>
          </Button>
        </>
      )}

      <TransactionSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultDate={defaultTxDate}
        wallets={wallets}
        categories={categories}
      />

      <TransactionSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        transaction={editing}
        defaultDate={defaultTxDate}
        wallets={wallets}
        categories={categories}
      />
    </div>
  );
}
