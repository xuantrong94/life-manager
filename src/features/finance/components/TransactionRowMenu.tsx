"use client";

import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { useTransition } from "react";
import {
  useOnline,
  useRequireOnline,
} from "@/components/shared/OnlineProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  deleteTransactionAction,
  restoreTransactionAction,
} from "@/features/finance/actions";
import type { TransactionRecord } from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";

type Props = {
  transaction: TransactionRecord;
  onEdit: (tx: TransactionRecord) => void;
};

/**
 * Nút menu `⋯` (44×44px) trên một dòng Giao dịch (Story 3.2, FR-18, UX-DR4, UX-DR9):
 * `aria-label` nêu tên Danh mục của Giao dịch; menu gồm `Sửa` và `Xóa` (danger);
 * Xóa mềm kèm toast `"Đã xóa giao dịch · Hoàn tác"` 6 giây gọi `restoreTransactionAction`.
 */
export function TransactionRowMenu({ transaction, onEdit }: Props) {
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  function handleDelete() {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await deleteTransactionAction(transaction.id);
      if (!res.ok) {
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }
      notifyUndo(t("finance.toasts.transactionDeleted"), () => {
        if (!navigator.onLine) {
          notifyOffline();
          return;
        }
        startTransition(async () => {
          const restored = await restoreTransactionAction(transaction.id);
          if (!restored.ok) {
            notifyError(
              restored.error.message || t("finance.toasts.restoreFailed"),
            );
          }
        });
      });
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("finance.menu.optionsFor").replace(
            "{name}",
            transaction.categoryName,
          )}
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
        <DropdownMenuItem onSelect={() => onEdit(transaction)}>
          <Pencil
            aria-hidden="true"
            className="size-[18px] text-ink-secondary"
            strokeWidth={1.75}
          />
          <span>{t("finance.menu.edit")}</span>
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
          <span>{t("common.delete")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
