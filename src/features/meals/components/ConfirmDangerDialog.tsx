"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/i18n/vi";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  /** Khi đặt giá trị, người dùng phải gõ chính xác chuỗi này mới bấm xác nhận được (dùng khi xóa Phòng). */
  requiredText?: string;
  requiredInputLabel?: string;
  requiredInputPlaceholder?: string;
  busy?: boolean;
  error?: string | null;
  onConfirm: (typedText: string) => void;
};

/** Hộp xác nhận thao tác nguy hiểm nêu rõ hậu quả; hỗ trợ gõ tên xác nhận khi xóa Phòng. */
export function ConfirmDangerDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  danger = true,
  requiredText,
  requiredInputLabel,
  requiredInputPlaceholder,
  busy = false,
  error = null,
  onConfirm,
}: Props) {
  const [typed, setTyped] = useState("");
  const inputId = useId();
  const errorId = useId();

  function handleOpenChange(next: boolean) {
    if (!next) setTyped("");
    onOpenChange(next);
  }

  const matchesRequired =
    requiredText === undefined || typed.trim() === requiredText;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="ConfirmDangerDialog">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>

        {requiredText !== undefined ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={inputId}>{requiredInputLabel}</Label>
            <Input
              id={inputId}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={requiredInputPlaceholder}
              autoComplete="off"
              aria-describedby={error ? errorId : undefined}
              aria-invalid={Boolean(error)}
              disabled={busy}
            />
          </div>
        ) : null}

        {error ? (
          <p id={errorId} role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-1 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => handleOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant={danger ? "danger" : "default"}
            requiresOnline
            disabled={busy || !matchesRequired}
            onClick={() => onConfirm(typed.trim())}
          >
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
