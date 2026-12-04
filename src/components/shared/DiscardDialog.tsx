"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "@/lib/i18n/vi";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDiscard: () => void;
  title?: string;
  description?: string;
  keepLabel?: string;
  discardLabel?: string;
  /** Trả tiêu điểm về phần tử đang nhập khi đóng hộp thoại mà không bỏ thay đổi. */
  returnFocusTo?: () => HTMLElement | null;
};

/** Hộp thoại xác nhận "Bỏ thay đổi?" dùng chung cho Sheet và trang soạn ghi chú. */
export function DiscardDialog({
  open,
  onOpenChange,
  onDiscard,
  title = t("sheet.discardTitle"),
  description = t("sheet.discardBody"),
  keepLabel = t("sheet.keepEditing"),
  discardLabel = t("sheet.discard"),
  returnFocusTo,
}: Props) {
  const discardingRef = useRef(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        role="alertdialog"
        className="DiscardDialog"
        onCloseAutoFocus={(e) => {
          if (!returnFocusTo) {
            discardingRef.current = false;
            return;
          }
          e.preventDefault();
          const target = returnFocusTo();
          if (!discardingRef.current) setTimeout(() => target?.focus(), 0);
          discardingRef.current = false;
        }}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <div className="mt-1 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-[1_0_auto]"
            onClick={() => onOpenChange(false)}
          >
            {keepLabel}
          </Button>
          <Button
            type="button"
            variant="danger"
            className="flex-[1_0_auto]"
            onClick={() => {
              discardingRef.current = true;
              onOpenChange(false);
              onDiscard();
            }}
          >
            {discardLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
