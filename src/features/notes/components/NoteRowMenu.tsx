"use client";

import { MoreHorizontal, Pin, PinOff, Trash2 } from "lucide-react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyOffline } from "@/lib/notify";

type Props = {
  pinned: boolean;
  onTogglePin: () => void;
  /** Bỏ trống khi ghi chú chưa được lưu. */
  onDelete?: () => void;
  disabled?: boolean;
  triggerClassName?: string;
  menuLabel?: string;
};

/** Menu "⋯" cho từng thẻ ghi chú và thanh đầu trình soạn: Ghim/Bỏ ghim và Xóa; mất mạng thì khóa. */
export function NoteRowMenu({
  pinned,
  onTogglePin,
  onDelete,
  disabled = false,
  triggerClassName,
  menuLabel = t("notes.menuLabel"),
}: Props) {
  const { blocked } = useRequireOnline();
  const PinIcon = pinned ? PinOff : Pin;

  const run = (action: () => void) => () => {
    if (blocked) {
      notifyOffline();
      return;
    }
    action();
  };

  return (
    <div className="NoteRowMenu shrink-0">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-label={menuLabel}
            className={cn(
              "inline-flex size-control cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink-primary disabled:pointer-events-none disabled:opacity-50",
              FOCUS_RING_OFFSET,
              triggerClassName,
            )}
          >
            <MoreHorizontal
              aria-hidden="true"
              className="size-5"
              strokeWidth={1.75}
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            disabled={disabled || blocked}
            onSelect={run(onTogglePin)}
          >
            <PinIcon
              aria-hidden="true"
              className="size-[18px]"
              strokeWidth={1.75}
            />
            <span>{t(pinned ? "notes.unpinAction" : "notes.pinAction")}</span>
          </DropdownMenuItem>
          {onDelete ? (
            <DropdownMenuItem
              variant="danger"
              disabled={disabled || blocked}
              onSelect={run(onDelete)}
            >
              <Trash2
                aria-hidden="true"
                className="size-[18px]"
                strokeWidth={1.75}
              />
              <span>{t("notes.deleteAction")}</span>
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
