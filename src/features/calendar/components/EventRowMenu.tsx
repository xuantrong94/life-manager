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
  deleteEventAction,
  restoreEventAction,
} from "@/features/calendar/actions";
import type { EventRecord } from "@/features/calendar/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";

type Props = {
  event: EventRecord;
  onEdit: (event: EventRecord) => void;
};

/**
 * Nút menu "⋯" (44×44px) trên một hàng Sự kiện (UX-DR4, UX-DR9, Story 2.7):
 * aria-label nêu tên sự kiện; với sự kiện đơn hiện "Sửa" / "Xóa", với sự kiện lặp hiện "Sửa cả chuỗi" / "Xóa cả chuỗi";
 * Xóa mềm kèm toast ("Đã xóa sự kiện" hoặc "Đã xóa cả chuỗi sự kiện lặp") + nút Hoàn tác 6 giây gọi restoreEventAction.
 */
export function EventRowMenu({ event, onEdit }: Props) {
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();
  const isSeries = Boolean(event.repeat);

  function handleDelete() {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await deleteEventAction(event.id);
      if (!res.ok) {
        notifyError(res.error.message || t("calendar.toasts.saveFailed"));
        return;
      }
      const deletedToast = isSeries
        ? t("calendar.toasts.deletedSeries")
        : t("calendar.toasts.deleted");
      notifyUndo(deletedToast, () => {
        if (!navigator.onLine) {
          notifyOffline();
          return;
        }
        startTransition(async () => {
          const restored = await restoreEventAction(event.id);
          if (!restored.ok) {
            notifyError(
              restored.error.message || t("calendar.toasts.restoreFailed"),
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
          aria-label={t("calendar.menu.optionsFor").replace(
            "{title}",
            event.title,
          )}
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
            onEdit(event);
          }}
        >
          <Pencil
            aria-hidden="true"
            className="size-[18px] text-ink-secondary"
            strokeWidth={1.75}
          />
          <span>
            {isSeries ? t("calendar.menu.editSeries") : t("calendar.menu.edit")}
          </span>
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
          <span>
            {isSeries
              ? t("calendar.menu.deleteSeries")
              : t("calendar.menu.delete")}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
