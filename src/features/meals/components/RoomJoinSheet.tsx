"use client";

import { AlertCircle, Loader2 } from "lucide-react";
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
  const formId = useId();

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
      className="RoomJoinSheet md:w-[30rem]"
      dirty={code.trim().length > 0}
      onDiscard={() => {
        setCode("");
        setError(null);
      }}
      footer={
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1 cursor-pointer"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            form={formId}
            requiresOnline
            className="flex-1 cursor-pointer"
            disabled={isPending || code.trim().length === 0}
          >
            {isPending ? (
              <Loader2
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
            ) : null}
            <span>
              {isPending ? t("meals.room.joining") : t("meals.room.joinAction")}
            </span>
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 px-4 py-3"
      >
        <div className="flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-4">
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
            data-autofocus=""
            className="bg-surface-subtle font-mono text-lg tracking-widest uppercase"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            disabled={isPending}
          />
          {error ? (
            <div
              id={errorId}
              role="alert"
              className="flex items-start gap-2 rounded-control border border-danger/40 bg-card-pink px-3 py-2 text-meta text-danger"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{error}</span>
            </div>
          ) : null}
        </div>
      </form>
    </Sheet>
  );
}
