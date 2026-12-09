"use client";

import { ArrowUp } from "lucide-react";
import { useId } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Skeleton } from "@/components/shared/Skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MAX_COMMAND_LENGTH } from "@/features/assistant/schema";
import { t } from "@/lib/i18n/vi";
import { notifyOffline } from "@/lib/notify";
import type { CommandSession } from "./command-store";
import { MicButton, MicStatus, useMic } from "./MicButton";

type Props = {
  session: CommandSession;
  onTextChange: (text: string) => void;
  onSend: () => void;
};

/** Ô nhập câu ở đầu menu "+" (FR-49, FR-50): nói hoặc gõ; Enter gửi, Shift+Enter xuống dòng; đang gửi thì khóa cả hai. */
export function SmartInput({ session, onTextChange, onSend }: Props) {
  const id = useId();
  const { blocked } = useRequireOnline();
  const { text, sending, notice } = session;
  const empty = text.trim() === "";
  const mic = useMic(text, onTextChange);

  function send() {
    if (blocked) {
      notifyOffline();
      return;
    }
    // Đang nghe thì chữ còn đổi: dừng micro rồi mới gửi.
    if (empty || sending || mic.listening) return;
    mic.clearIssue();
    onSend();
  }

  return (
    <div className="SmartInput px-4 pt-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label htmlFor={id} className="mb-1 block text-sm text-ink-secondary">
          {t("assistant.input.label")}
        </label>
        <div className="flex items-end gap-2">
          <Textarea
            id={id}
            rows={1}
            value={text}
            maxLength={MAX_COMMAND_LENGTH}
            readOnly={sending || mic.listening}
            placeholder={t("assistant.input.placeholder")}
            enterKeyHint="send"
            onChange={(e) => {
              mic.clearIssue();
              onTextChange(e.target.value);
            }}
            onKeyDown={(e) => {
              // Bộ gõ tiếng Việt đang ghép dấu thì Enter chưa phải là gửi.
              if (
                e.key !== "Enter" ||
                e.shiftKey ||
                e.nativeEvent.isComposing
              ) {
                return;
              }
              e.preventDefault();
              send();
            }}
            className="max-h-32 min-h-control min-w-0 flex-1 resize-none py-1.5 placeholder:overflow-hidden placeholder:text-ellipsis placeholder:whitespace-nowrap sm:min-h-control"
          />
          <MicButton mic={mic} disabled={sending} />
          <button
            type="submit"
            aria-label={t("assistant.input.send")}
            aria-disabled={
              blocked || sending || empty || mic.listening || undefined
            }
            className="flex size-control shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent text-on-accent outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base aria-disabled:cursor-not-allowed aria-disabled:opacity-45"
          >
            <ArrowUp aria-hidden="true" className="size-[18px]" />
          </button>
        </div>
      </form>
      <MicStatus mic={mic} />
      {sending ? (
        <div className="mt-2.5 space-y-2 rounded-card border border-hairline px-3 py-2.5">
          <p className="text-sm text-ink-secondary">
            {t("assistant.input.sending")}
          </p>
          <Skeleton className="h-3 w-3/5" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {sending ? t("assistant.input.sending") : ""}
      </span>
      {notice ? (
        <p
          role={notice.urgent ? "alert" : "status"}
          className="mt-2.5 rounded-control bg-card-yellow px-3 py-1.5 text-sm"
        >
          {notice.text}
        </p>
      ) : null}
    </div>
  );
}
