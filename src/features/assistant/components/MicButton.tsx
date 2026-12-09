"use client";

import { Mic, Square } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MAX_COMMAND_LENGTH } from "@/features/assistant/schema";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import {
  getRecognitionCtor,
  listen,
  type Listening,
  type SpeechIssue,
} from "./speech";

const noSubscribe = () => () => {};

/** Trạng thái micro của ô nhập; rời khỏi màn hình (đóng sheet, chuyển trang) thì tắt micro. */
export function useMic(text: string, onTextChange: (text: string) => void) {
  // Chỉ biết hỗ trợ hay không ở máy khách, tránh lệch với bản render phía máy chủ.
  const supported = useSyncExternalStore(
    noSubscribe,
    () => getRecognitionCtor() !== null,
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [issue, setIssue] = useState<SpeechIssue | null>(null);
  const current = useRef<Listening | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => () => current.current?.dispose(), []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    current.current?.dispose();
    setIssue(null);
    setListening(true);
    current.current = listen(Ctor, {
      base: text,
      maxLength: MAX_COMMAND_LENGTH,
      onText: onTextChange,
      onDone: (result) => {
        setListening(false);
        setIssue(result);
      },
    });
    // Nút "Nói lại", "Thử lại" biến mất khi bắt đầu nghe nên đưa tiêu điểm về nút micro.
    buttonRef.current?.focus();
  }, [text, onTextChange]);

  return {
    supported,
    listening,
    issue,
    buttonRef,
    start,
    stop: () => current.current?.stop(),
    cancel: () => {
      current.current?.cancel();
      buttonRef.current?.focus();
    },
    clearIssue: () => setIssue(null),
  };
}

export type MicState = ReturnType<typeof useMic>;

/** Nút micro cạnh nút gửi: bấm để nghe, bấm lần nữa để dừng. Trình duyệt không hỗ trợ thì không hiện. */
export function MicButton({
  mic,
  disabled,
}: {
  mic: MicState;
  disabled?: boolean;
}) {
  const { supported, listening, buttonRef, start, stop } = mic;
  if (!supported) return null;
  const Icon = listening ? Square : Mic;
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={t(listening ? "assistant.mic.stop" : "assistant.mic.start")}
      aria-pressed={listening}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (listening) stop();
        else if (!disabled) start();
      }}
      className={cn(
        "MicButton flex size-control shrink-0 cursor-pointer items-center justify-center rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base aria-disabled:cursor-not-allowed aria-disabled:opacity-45",
        listening
          ? "border-accent bg-accent text-on-accent"
          : "border-field bg-surface-base text-ink-primary",
      )}
    >
      <Icon
        aria-hidden="true"
        className={listening ? "size-4 fill-current" : "size-[18px]"}
        strokeWidth={1.75}
      />
    </button>
  );
}

const ACTION =
  "inline-flex min-h-control shrink-0 cursor-pointer items-center rounded-control px-1 font-semibold text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent";

/** Một dòng trạng thái dưới ô nhập; vùng live luôn có sẵn để trình đọc màn hình đọc được thay đổi. */
export function MicStatus({ mic }: { mic: MicState }) {
  const { supported, listening, issue, start, cancel } = mic;
  if (!supported) return null;
  const message = listening
    ? t("assistant.mic.listening")
    : issue
      ? t(`assistant.mic.${issue}`)
      : "";
  const action = listening
    ? { label: t("common.cancel"), run: cancel }
    : issue === "silent"
      ? { label: t("assistant.mic.again"), run: start }
      : issue === "failed"
        ? { label: t("common.retry"), run: start }
        : null;

  return (
    <div
      className={cn(
        "MicStatus flex items-center justify-between gap-2 text-sm",
        message && "mt-2",
      )}
    >
      <p
        role="status"
        className={cn(
          issue === "denied" || issue === "failed" ? "text-danger" : "",
        )}
      >
        {listening ? (
          <span aria-hidden="true" className="mr-1.5 text-accent">
            ●
          </span>
        ) : null}
        {message}
      </p>
      {action ? (
        <button type="button" onClick={action.run} className={ACTION}>
          {action.label}
        </button>
      ) : null}
    </div>
  );
}
