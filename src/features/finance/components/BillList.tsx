"use client";

import {
  CalendarClock,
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
} from "@/features/finance/actions";
import {
  type BillRow,
  describeBill,
  groupBills,
} from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";
import { BillSheet } from "./BillSheet";

type Props = {
  bills: BillRow[];
  today: string;
};

function BillItemMenu({
  bill,
  onEdit,
}: {
  bill: BillRow;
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
  onEdit,
}: {
  items: BillRow[];
  today: string;
  onEdit: (target: BillRow) => void;
}) {
  return (
    <ul className="overflow-hidden rounded-card border border-hairline">
      {items.map((bill) => {
        const desc = describeBill(bill, today);
        const subline = bill.note
          ? `${desc.subtitle} · ${bill.note}`
          : desc.subtitle;

        return (
          <li
            key={bill.id}
            data-bill-row={bill.id}
            className="flex min-h-16 items-center gap-3 border-t border-hairline py-2.5 pr-1 pl-3.5 first:border-t-0"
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

            <BillItemMenu bill={bill} onEdit={onEdit} />
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Danh sách Hóa đơn định kỳ trên `/finance?tab=bills` (Story 3.5, FR-22):
 * - Chia thành 3 nhóm `Quá hạn` (`overdue`, đứng đầu khi có mục), `Sắp đến hạn` (`upcoming`) và `Đã trả` (`paid`, trống đến Story 3.6);
 *   mỗi nhóm có tiêu đề cấp 2 kèm số lượng (`· N`).
 * - Mỗi dòng hiển thị tên Hóa đơn, chu kỳ & hạn kế tiếp, số tiền VND, nhãn trạng thái chữ (`"Trễ n ngày"` màu `text-danger font-semibold`, `"Hôm nay"` hoặc `"Còn n ngày"`) và menu `⋯` (`Sửa hóa đơn` / `Xóa hóa đơn` + Hoàn tác 6 giây).
 * - Khi chưa có Hóa đơn nào, hiển thị `EmptyState` `"Chưa có hóa đơn nào"` + nút `"+ Thêm hóa đơn"`.
 */
export function BillList({ bills, today }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<BillRow | null>(null);

  const grouped = groupBills(bills, today);

  return (
    <div data-bill-list="">
      {bills.length === 0 ? (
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
                  onEdit={(target) => setEditing(target)}
                />
              </section>
            ) : null}

            {/* Nhóm 3: Đã trả */}
            <section data-bill-group="paid">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                <span>{t("finance.bills.groups.paid")}</span>
                <span className="font-normal text-ink-secondary">
                  · {grouped.paid.length}
                </span>
              </h2>
              <div className="rounded-card border border-dashed border-field p-4 text-center text-sm text-ink-secondary">
                {t("finance.bills.groups.paidEmpty")}
              </div>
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

      <BillSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        today={today}
      />

      <BillSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        today={today}
        editingBill={editing}
      />
    </div>
  );
}
