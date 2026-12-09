"use client";

import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { useTransition } from "react";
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
  deleteTransactionAction,
  restoreTransactionAction,
} from "@/features/finance/actions";
import type { TransactionRecord } from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";
import { flashRow, runRowRemoval } from "@/lib/row-feedback-store";

type Props = {
  transaction: TransactionRecord;
  onEdit: (tx: TransactionRecord) => void;
};

/**
 * Nút menu `⋯` (44×44px) dựng trên shadcn Button + DropdownMenu cho mỗi dòng Giao dịch.
 * Xóa mềm kèm toast hoàn tác 6 giây gọi `restoreTransactionAction`.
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
      const res = await runRowRemoval(transaction.id, () =>
        deleteTransactionAction(transaction.id),
      );
      if (!res?.ok) {
        notifyError(res?.error.message || t("finance.toasts.saveFailed"));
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
            return;
          }
          flashRow(transaction.id, "added");
        });
      });
    });
  }

  return (
    <div className="TransactionRowMenu shrink-0">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("finance.menu.optionsFor").replace(
              "{name}",
              transaction.categoryName,
            )}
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
    </div>
  );
}
