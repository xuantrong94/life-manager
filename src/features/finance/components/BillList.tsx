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
import { StaggerItem } from "@/components/shared/StaggerItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { cn } from "@/lib/cn";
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
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("finance.menu.optionsFor").replace("{name}", bill.name)}
          data-bill-menu={bill.id}
          className="size-control shrink-0 cursor-pointer rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
        >
          <EllipsisVertical
            aria-hidden="true"
            className="size-5"
            strokeWidth={1.75}
          />
        </Button>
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
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <ul className="BillGroupRows divide-y divide-hairline">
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
              className="flex flex-wrap items-center gap-3 pt-2.5 pr-1.5 pb-2.5 pl-4"
            >
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-xl bg-card-green text-ink-primary"
              >
                <CalendarClock
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={1.75}
                />
              </span>

              <Button
                type="button"
                variant="ghost"
                onClick={() => onEdit(bill)}
                aria-label={desc.ariaLabel}
                className="h-auto min-h-control min-w-0 flex-1 cursor-pointer justify-between gap-2 rounded-control px-2 py-1.5 text-left font-normal hover:bg-surface-subtle"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.9375rem] font-medium text-ink-primary">
                    {bill.name}
                  </p>
                  <p className="mt-0.5 truncate text-meta text-ink-secondary">
                    {subline}
                  </p>
                </div>

                <div className="shrink-0 pr-1 text-right">
                  <p className="text-[0.9375rem] font-semibold tabular-nums text-ink-primary">
                    {desc.amountText}
                  </p>
                  <p
                    data-bill-status={desc.overdue ? "overdue" : "upcoming"}
                    className={cn(
                      "mt-0.5 text-[0.8125rem]",
                      desc.overdue
                        ? "font-semibold text-danger"
                        : "font-normal text-ink-secondary",
                    )}
                  >
                    {desc.statusLabel}
                  </p>
                </div>
              </Button>

              <BillItemMenu bill={bill} onPay={onPay} onEdit={onEdit} />

              <div className="flex basis-full justify-end pr-2.5 pb-0.5">
                <Button
                  type="button"
                  variant="outline"
                  requiresOnline
                  aria-label={payLabel}
                  data-bill-pay-btn={bill.id}
                  onClick={() => onPay(bill)}
                  className="min-h-control cursor-pointer gap-1.5 rounded-pill border-accent bg-surface-base px-4 text-[0.9375rem] font-semibold text-ink-primary hover:bg-card-green"
                >
                  <Check
                    aria-hidden="true"
                    className="size-[18px] text-accent"
                    strokeWidth={2}
                  />
                  <span>{t("finance.bills.pay.button")}</span>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/**
 * Danh sách Hóa đơn định kỳ và các lần trả trong tháng trên `/finance?tab=bills` dựng trên shadcn Card và Button.
 * Chia 3 nhóm Quá hạn, Sắp đến hạn, Đã trả; giữ thanh toán nguyên tử và hoàn tác 6 giây.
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
    <div data-bill-list="" className="BillList flex flex-col gap-4">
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
            {grouped.overdue.length > 0 ? (
              <StaggerItem index={0}>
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
              </StaggerItem>
            ) : null}

            {grouped.upcoming.length > 0 ? (
              <StaggerItem index={1}>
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
              </StaggerItem>
            ) : null}

            <StaggerItem index={2}>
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
                  <Card className="border-dashed border-field py-5 text-center text-sm text-ink-secondary">
                    {t("finance.bills.groups.paidEmpty")}
                  </Card>
                ) : (
                  <Card className="gap-0 overflow-hidden py-0">
                    <ul
                      data-bill-paid-list=""
                      className="divide-y divide-hairline"
                    >
                      {grouped.paid.map((payment) => {
                        const desc = describeBillPayment(payment, today);
                        return (
                          <li
                            key={payment.id}
                            data-bill-payment-row={payment.id}
                            aria-label={desc.ariaLabel}
                            className="flex min-h-[60px] items-center gap-3 px-4 py-2.5"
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
                              <p className="truncate text-[0.9375rem] font-medium text-ink-primary">
                                {payment.billName}
                              </p>
                              <p
                                data-bill-payment-mode={
                                  desc.recordedExpense ? "recorded" : "skipped"
                                }
                                className="mt-0.5 truncate text-meta text-ink-secondary"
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
                  </Card>
                )}
              </section>
            </StaggerItem>
          </div>

          <Button
            type="button"
            variant="outline"
            requiresOnline
            data-bill-add-btn=""
            onClick={() => setAddOpen(true)}
            className="h-control-lg w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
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
