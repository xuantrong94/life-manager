"use client";

import {
  CalendarClock,
  Check,
  EllipsisVertical,
  Pencil,
  Plus,
  Receipt,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useOnline,
  useRequireOnline,
} from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  createBillAction,
  deleteBillAction,
  undoBillPaymentAction,
} from "@/features/finance/actions";
import {
  type BillPaymentRow,
  type BillRow,
  type CategoryRecord,
  describeBill,
  describeBillPayment,
  groupBills,
  type WalletRecord,
} from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";
import { BillPaySheet } from "./BillPaySheet";
import { BillSheet } from "./BillSheet";

type Props = {
  bills: BillRow[];
  paymentsInMonth?: BillPaymentRow[];
  wallets?: readonly WalletRecord[];
  categories?: readonly CategoryRecord[];
  today: string;
};

function BillItemMenu({
  bill,
  onPay,
  onEdit,
}: {
  bill: BillRow;
  onPay: (target: BillRow) => void;
  onEdit: (target: BillRow) => void;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  function handleDelete() {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await deleteBillAction({ id: bill.id });
      if (!res.ok) {
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }
      router.refresh();
      notifyUndo(t("finance.bills.toasts.deleted"), () => {
        if (!navigator.onLine) {
          notifyOffline();
          return;
        }
        startTransition(async () => {
          const restored = await createBillAction({
            name: res.data.name,
            amountVnd: res.data.amountVnd,
            recurrence: res.data.recurrence,
            nextDue: res.data.nextDue,
            note: res.data.note,
          });
          if (!restored.ok) {
            notifyError(
              restored.error.message || t("finance.toasts.restoreFailed"),
            );
            return;
          }
          router.refresh();
        });
      });
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("finance.menu.optionsFor").replace("{name}", bill.name)}
          data-bill-menu={bill.id}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
        >
          <EllipsisVertical
            aria-hidden="true"
            className="size-5"
            strokeWidth={1.75}
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          aria-disabled={blocked || undefined}
          onSelect={(e) => {
            if (blocked) {
              e.preventDefault();
              notifyOffline();
              return;
            }
            onPay(bill);
          }}
        >
          <Check
            aria-hidden="true"
            className="size-[18px] text-accent"
            strokeWidth={2}
          />
          <span>{t("finance.bills.pay.button")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onEdit(bill)}>
          <Pencil
            aria-hidden="true"
            className="size-[18px] text-ink-secondary"
            strokeWidth={1.75}
          />
          <span>{t("finance.bills.editAction")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="danger"
          aria-disabled={blocked || undefined}
          onSelect={(e) => {
            if (blocked) {
              e.preventDefault();
              notifyOffline();
              return;
            }
            handleDelete();
          }}
        >
          <Trash2
            aria-hidden="true"
            className="size-[18px]"
            strokeWidth={1.75}
          />
          <span>{t("finance.bills.deleteAction")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BillGroupRows({
  items,
  today,
  onPay,
  onEdit,
}: {
  items: BillRow[];
  today: string;
  onPay: (target: BillRow) => void;
  onEdit: (target: BillRow) => void;
}) {
  const { blocked, guard } = useRequireOnline();

  return (
    <ul className="BillGroupRows overflow-hidden rounded-card border border-hairline">
      {items.map((bill) => {
        const desc = describeBill(bill, today);
        const subline = bill.note
          ? `${desc.subtitle} · ${bill.note}`
          : desc.subtitle;
        const payLabel = t("finance.bills.pay.markPaidFor").replace(
          "{name}",
          bill.name,
        );

        return (
          <li
            key={bill.id}
            data-bill-row={bill.id}
            className="flex flex-wrap items-center gap-3 border-t border-hairline pt-2.5 pr-1 pb-2 pl-3.5 first:border-t-0"
          >
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-card-green text-ink-primary"
            >
              <CalendarClock
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.75}
              />
            </span>

            <button
              type="button"
              onClick={() => onEdit(bill)}
              aria-label={desc.ariaLabel}
              className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-control py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-medium text-ink-primary">
                  {bill.name}
                </p>
                <p className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary">
                  {subline}
                </p>
              </div>

              <div className="shrink-0 pr-1 text-right">
                <p className="text-[0.9375rem] font-semibold tabular-nums text-ink-primary">
                  {desc.amountText}
                </p>
                <p
                  data-bill-status={desc.overdue ? "overdue" : "upcoming"}
                  className={`mt-0.5 text-[0.8125rem] ${
                    desc.overdue
                      ? "font-semibold text-danger"
                      : "font-normal text-ink-secondary"
                  }`}
                >
                  {desc.statusLabel}
                </p>
              </div>
            </button>

            <BillItemMenu bill={bill} onPay={onPay} onEdit={onEdit} />

            <div className="flex basis-full justify-end pr-2.5 pb-0.5">
              <button
                type="button"
                aria-label={payLabel}
                aria-disabled={blocked || undefined}
                data-bill-pay-btn={bill.id}
                onClick={guard(() => onPay(bill))}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-pill border border-accent bg-surface-base px-4 text-[0.9375rem] font-semibold whitespace-nowrap text-ink-primary outline-none hover:bg-card-green focus-visible:ring-2 focus-visible:ring-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-70"
              >
                <Check
                  aria-hidden="true"
                  className="size-[18px] text-accent"
                  strokeWidth={2}
                />
                <span>{t("finance.bills.pay.button")}</span>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Danh sách Hóa đơn định kỳ và các lần trả trong tháng trên `/finance?tab=bills` (Story 3.5 + 3.6, FR-22, FR-23):
 * - Chia thành 3 nhóm `Quá hạn` (`overdue`, đứng đầu khi có mục), `Sắp đến hạn` (`upcoming`) và `Đã trả` (`paid`, các lần trả có ngày trả trong tháng hiện tại theo múi giờ người dùng).
 * - Mỗi dòng Hóa đơn có nút `"Đã trả"` (cao ≥ 44px, `aria-label="Đánh dấu đã trả {name}"`) trên dòng và trong menu `⋯`, mở `BillPaySheet` (`"Ghi giao dịch chi … ?"`).
 * - Sau khi đánh dấu đã trả: thông báo qua vùng `aria-live="polite"` và hiện toast `"Đã đánh dấu đã trả {name} · Hoàn tác"` 6 giây gọi `undoBillPaymentAction`.
 */
export function BillList({
  bills,
  paymentsInMonth = [],
  wallets = [],
  categories = [],
  today,
}: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<BillRow | null>(null);
  const [paying, setPaying] = useState<BillRow | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const grouped = groupBills(bills, today, paymentsInMonth);
  const hasAnyContent = bills.length > 0 || grouped.paid.length > 0;

  function handlePaidResult(result: {
    bill: BillRow;
    payment: BillPaymentRow;
  }) {
    const toastMsg = t("finance.bills.pay.paidToast").replace(
      "{name}",
      result.payment.billName,
    );
    setLiveMessage(toastMsg);
    router.refresh();

    notifyUndo(toastMsg, () => {
      if (!navigator.onLine) {
        notifyOffline();
        return;
      }
      startTransition(async () => {
        const undone = await undoBillPaymentAction({
          paymentId: result.payment.id,
        });
        if (!undone.ok) {
          notifyError(
            undone.error.message || t("finance.bills.pay.cannotUndoError"),
          );
          return;
        }
        router.refresh();
      });
    });
  }

  return (
    <div data-bill-list="" className="BillList">
      <div aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {!hasAnyContent ? (
        <EmptyState
          icon={Receipt}
          title={t("finance.bills.emptyTitle")}
          message={t("finance.bills.emptyMessage")}
          titleAs="h2"
          action={
            <Button
              type="button"
              requiresOnline
              data-bill-add-btn=""
              onClick={() => setAddOpen(true)}
              className="cursor-pointer"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("finance.bills.addButton")}</span>
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {/* Nhóm 1: Quá hạn */}
            {grouped.overdue.length > 0 ? (
              <section data-bill-group="overdue">
                <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-danger">
                  <span>{t("finance.bills.groups.overdue")}</span>
                  <span className="font-normal text-ink-secondary">
                    · {grouped.overdue.length}
                  </span>
                </h2>
                <BillGroupRows
                  items={grouped.overdue}
                  today={today}
                  onPay={(target) => setPaying(target)}
                  onEdit={(target) => setEditing(target)}
                />
              </section>
            ) : null}

            {/* Nhóm 2: Sắp đến hạn */}
            {grouped.upcoming.length > 0 ? (
              <section data-bill-group="upcoming">
                <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                  <span>{t("finance.bills.groups.upcoming")}</span>
                  <span className="font-normal text-ink-secondary">
                    · {grouped.upcoming.length}
                  </span>
                </h2>
                <BillGroupRows
                  items={grouped.upcoming}
                  today={today}
                  onPay={(target) => setPaying(target)}
                  onEdit={(target) => setEditing(target)}
                />
              </section>
            ) : null}

            {/* Nhóm 3: Đã trả trong tháng này */}
            <section data-bill-group="paid">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                <span>{t("finance.bills.groups.paid")}</span>
                <span className="font-normal text-ink-secondary">
                  · {grouped.paid.length}{" "}
                  {grouped.paid.length > 0
                    ? t("finance.bills.groups.paidInMonthSuffix")
                    : ""}
                </span>
              </h2>
              {grouped.paid.length === 0 ? (
                <div className="rounded-card border border-dashed border-field p-4 text-center text-sm text-ink-secondary">
                  {t("finance.bills.groups.paidEmpty")}
                </div>
              ) : (
                <ul
                  data-bill-paid-list=""
                  className="overflow-hidden rounded-card border border-hairline"
                >
                  {grouped.paid.map((payment) => {
                    const desc = describeBillPayment(payment, today);
                    return (
                      <li
                        key={payment.id}
                        data-bill-payment-row={payment.id}
                        aria-label={desc.ariaLabel}
                        className="flex min-h-[60px] items-center gap-3 border-t border-hairline px-3.5 py-2.5 first:border-t-0"
                      >
                        <span
                          aria-hidden="true"
                          className="grid size-9 shrink-0 place-items-center rounded-full bg-card-green text-accent"
                        >
                          <Check
                            aria-hidden="true"
                            className="size-5"
                            strokeWidth={2}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-medium text-ink-primary">
                            {payment.billName}
                          </p>
                          <p
                            data-bill-payment-mode={
                              desc.recordedExpense ? "recorded" : "skipped"
                            }
                            className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary"
                          >
                            {desc.subtitle}
                          </p>
                        </div>

                        <p className="shrink-0 text-[0.9375rem] font-semibold tabular-nums text-ink-primary">
                          {desc.amountText}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <Button
            type="button"
            variant="outline"
            requiresOnline
            data-bill-add-btn=""
            onClick={() => setAddOpen(true)}
            className="mt-4 h-12 w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
          >
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("finance.bills.addButton")}</span>
          </Button>
        </>
      )}

      <BillSheet open={addOpen} onOpenChange={setAddOpen} today={today} />

      <BillSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        today={today}
        editingBill={editing}
      />

      <BillPaySheet
        open={Boolean(paying)}
        onOpenChange={(next) => {
          if (!next) setPaying(null);
        }}
        bill={paying}
        today={today}
        wallets={wallets}
        categories={categories}
        onPaid={handlePaidResult}
      />
    </div>
  );
}
