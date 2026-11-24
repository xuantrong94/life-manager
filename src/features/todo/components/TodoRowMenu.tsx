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
  deleteTodoAction,
  restoreTodoAction,
} from "@/features/todo/actions";
import type { TodoRecord } from "@/features/todo/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";

type Props = {
  todo: TodoRecord;
  onEdit: (todo: TodoRecord) => void;
};

/**
 * Nút menu "⋯" (44×44px) trên một hàng Việc (UX-DR4, UX-DR9):
 * aria-label nêu tên việc; menu gồm Sửa và Xóa (danger);
 * Xóa mềm kèm toast "Đã xóa · Hoàn tác" 6 giây gọi restoreTodoAction.
 */
export function TodoRowMenu({ todo, onEdit }: Props) {
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  function handleDelete() {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await deleteTodoAction(todo.id);
      if (!res.ok) {
        notifyError(res.error.message || t("todo.toasts.saveFailed"));
        return;
      }
      const toastMessage = todo.repeat
        ? t("todo.toasts.deletedSeries")
        : t("todo.toasts.deleted");
      notifyUndo(toastMessage, () => {
        if (!navigator.onLine) {
          notifyOffline();
          return;
        }
        startTransition(async () => {
          const restored = await restoreTodoAction(todo.id);
          if (!restored.ok) {
            notifyError(
              restored.error.message || t("todo.toasts.restoreFailed"),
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
          aria-label={t("todo.menu.optionsFor").replace("{title}", todo.title)}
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
          onSelect={() => {
            onEdit(todo);
          }}
        >
          <Pencil
            aria-hidden="true"
            className="size-[18px] text-ink-secondary"
            strokeWidth={1.75}
          />
          <span>{t("todo.menu.edit")}</span>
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
          <span>{t("todo.menu.delete")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
