"use client";

import {
  ChevronDown,
  ChevronUp,
  EllipsisVertical,
  Pencil,
  Trash2,
} from "lucide-react";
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
import { flashRow, runRowRemoval } from "@/lib/row-feedback-store";

type Props = {
  todo: TodoRecord;
  onEdit: (todo: TodoRecord) => void;
  /** Hiển thị mục "Chuyển lên" / "Chuyển xuống" khi đang ở danh sách theo ngày có ≥ 2 Việc (Story 2.3). */
  showMoveItems?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMove?: (direction: "up" | "down") => void;
};

/**
 * Nút menu "⋯" (44×44px) trên một hàng Việc (UX-DR4, UX-DR9, Story 2.3):
 * aria-label nêu tên việc; menu gồm Sửa, Chuyển lên / Chuyển xuống (khi `showMoveItems = true`) và Xóa (danger);
 * Xóa mềm kèm toast "Đã xóa · Hoàn tác" 6 giây gọi restoreTodoAction.
 */
export function TodoRowMenu({
  todo,
  onEdit,
  showMoveItems = false,
  canMoveUp = false,
  canMoveDown = false,
  onMove,
}: Props) {
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  function handleDelete() {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await runRowRemoval(todo.id, () => deleteTodoAction(todo.id));
      if (!res?.ok) {
        notifyError(res?.error.message || t("todo.toasts.saveFailed"));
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
            return;
          }
          flashRow(todo.id, "added");
        });
      });
    });
  }

  function handleMoveSelect(e: Event, direction: "up" | "down") {
    const allowed = direction === "up" ? canMoveUp : canMoveDown;
    if (blocked) {
      e.preventDefault();
      notifyOffline();
      return;
    }
    if (!allowed) {
      e.preventDefault();
      return;
    }
    onMove?.(direction);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-todo-menu-trigger={todo.id}
          aria-label={t("todo.menu.optionsFor").replace("{title}", todo.title)}
          className="grid size-control shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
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
        {showMoveItems ? (
          <>
            <DropdownMenuItem
              disabled={!canMoveUp && !blocked}
              aria-disabled={!canMoveUp || blocked || undefined}
              onSelect={(e) => handleMoveSelect(e, "up")}
            >
              <ChevronUp
                aria-hidden="true"
                className="size-[18px] text-ink-secondary"
                strokeWidth={1.75}
              />
              <span>{t("todo.menu.moveUp")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={!canMoveDown && !blocked}
              aria-disabled={!canMoveDown || blocked || undefined}
              onSelect={(e) => handleMoveSelect(e, "down")}
            >
              <ChevronDown
                aria-hidden="true"
                className="size-[18px] text-ink-secondary"
                strokeWidth={1.75}
              />
              <span>{t("todo.menu.moveDown")}</span>
            </DropdownMenuItem>
          </>
        ) : null}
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
