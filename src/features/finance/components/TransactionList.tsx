"use client";

import { Plus, Receipt, Sparkles } from "lucide-react";
import { useState } from "react";
import { useEditFromUrl } from "@/components/shared/useEditFromUrl";
import { EmptyState } from "@/components/shared/EmptyState";
import { StaggerItem } from "@/components/shared/StaggerItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  type CategoryRecord,
  groupTransactionsByDate,
  signedAmount,
  type TransactionRecord,
  type WalletRecord,
} from "@/features/finance/logic";
import { cn } from "@/lib/cn";
import { addDays, formatWeekdayShort } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import {
  CATEGORY_COLOR_BG_CLASSES,
  CATEGORY_ICON_COMPONENTS,
} from "./CategorySheet";
import { TransactionRowMenu } from "./TransactionRowMenu";
import { TransactionSheet } from "./TransactionSheet";
import { useRowFeedbackStates } from "@/lib/row-feedback-store";

type Props = {
  transactions: TransactionRecord[];
  wallets: WalletRecord[];
  categories: CategoryRecord[];
  today: string;
  month?: string;
  truncated?: boolean;
  /** Giao dịch nêu ở `?edit=`, đọc riêng để mở được cả khi nằm ngoài danh sách đã tải. */
  editTarget?: TransactionRecord | null;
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
 * Danh sách Giao dịch trên tab Giao dịch `/finance?tab=transactions` dựng trên shadcn Card và Button:
 * nhóm theo ngày giảm dần, hỗ trợ sửa nhanh khi chạm dòng, menu `⋯` xóa kèm hoàn tác 6 giây và thông báo cắt 500 dòng.
 */
export function TransactionList({
  transactions,
  wallets,
  categories,
  today,
  month,
  truncated = false,
  editTarget = null,
}: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<TransactionRecord | null>(null);
  const rowStates = useRowFeedbackStates();
  useEditFromUrl(
    (id) =>
      transactions.find((item) => item.id === id) ??
      (editTarget?.id === id ? editTarget : null),
    setEditing,
  );

  const groups = groupTransactionsByDate(transactions);
  const currentMonth = today.slice(0, 7);
  const defaultTxDate =
    month && month !== currentMonth ? `${month}-01` : today;

  return (
    <div
      data-transaction-list=""
      className="TransactionList flex flex-col gap-4"
    >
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
            {groups.map((group, idx) => (
              <StaggerItem key={group.date} index={idx}>
                <section data-transaction-day={group.date}>
                  <Card className="gap-0 overflow-hidden py-0">
                    <div className="border-b border-hairline bg-surface-subtle/60 px-4 py-2.5">
                      <h2 className="text-[0.8125rem] font-semibold tracking-wide text-ink-secondary">
                        {formatDayHeading(group.date, today)}
                      </h2>
                    </div>
                    <ul className="divide-y divide-hairline">
                      {group.items.map((item) => {
                        const IconComp =
                          CATEGORY_ICON_COMPONENTS[item.categoryIcon] ??
                          Sparkles;
                        const bgClass =
                          CATEGORY_COLOR_BG_CLASSES[item.categoryColor] ??
                          "bg-card-green";
                        const subline = [
                          item.time,
                          item.note,
                          item.accountName,
                        ]
                          .filter(Boolean)
                          .join(" · ");
                        const amountLabel = signedAmount(
                          item.kind,
                          item.amountVnd,
                        );

                        return (
                          <li
                            key={item.id}
                            data-transaction-row={item.id}
                            data-row-state={rowStates[item.id] ?? "idle"}
                            inert={
                              rowStates[item.id] === "removing" || undefined
                            }
                            className="flex min-h-[60px] items-center gap-3 py-2 pr-1.5 pl-4"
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

                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => setEditing(item)}
                              className="h-auto min-h-control min-w-0 flex-1 cursor-pointer justify-between gap-2 rounded-control px-2 py-1.5 text-left font-normal hover:bg-surface-subtle"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[0.9375rem] font-medium text-ink-primary">
                                  {item.categoryName}
                                </p>
                                <p className="mt-0.5 truncate text-meta text-ink-secondary">
                                  {subline}
                                </p>
                              </div>
                              <span
                                data-transaction-amount={item.kind}
                                className={cn(
                                  "shrink-0 pr-1 text-[0.9375rem] font-semibold tabular-nums",
                                  item.kind === "income"
                                    ? "text-accent"
                                    : "text-danger",
                                )}
                              >
                                {amountLabel}
                              </span>
                            </Button>

                            <TransactionRowMenu
                              transaction={item}
                              onEdit={(target) => setEditing(target)}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                </section>
              </StaggerItem>
            ))}
          </div>

          {truncated ? (
            <p
              data-transaction-truncated-notice=""
              className="text-center text-meta text-ink-secondary"
            >
              {t("finance.overview.truncatedNotice")}
            </p>
          ) : null}

          <Button
            type="button"
            variant="outline"
            requiresOnline
            onClick={() => setAddOpen(true)}
            className="h-control-lg w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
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
