"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { joinRoomAction } from "@/features/meals/actions";
import { t } from "@/lib/i18n/vi";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Sheet nhập mã mời 8 ký tự để tham gia Phòng nấu cùng nhau. */
export function RoomJoinSheet({ open, onOpenChange }: Props) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputId = useId();
  const errorId = useId();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setCode("");
      setError(null);
    }
    onOpenChange(next);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await joinRoomAction({ code });
      if (!res.ok) {
        setError(res.error.message);
        return;
      }
      toast.success(
        t("meals.room.toasts.joined").replace("{name}", res.data.name),
      );
      handleOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Sheet
      open={open}
      onOpenChange={handleOpenChange}
      title={t("meals.room.joinSheetTitle")}
      description={t("meals.room.joinSheetBody")}
      className="RoomJoinSheet"
      dirty={code.trim().length > 0}
      onDiscard={() => {
        setCode("");
        setError(null);
      }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={inputId}>{t("meals.room.inviteCodeLabel")}</Label>
          <Input
            id={inputId}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (error) setError(null);
            }}
            placeholder={t("meals.room.inviteCodePlaceholder")}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            className="font-mono text-lg tracking-widest uppercase"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            disabled={isPending}
          />
          {error ? (
            <p id={errorId} role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            requiresOnline
            disabled={isPending || code.trim().length === 0}
          >
            {isPending ? t("meals.room.joining") : t("meals.room.joinAction")}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
