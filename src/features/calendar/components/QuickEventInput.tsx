"use client";

import { useId, useRef, useState, useTransition } from "react";
import { useOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import { createEventAction } from "@/features/calendar/actions";
import {
  buildQuickEventInput,
  type EventRecord,
} from "@/features/calendar/logic";
import { eventSchema } from "@/features/calendar/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyOffline } from "@/lib/notify";

type Props = {
  /** Ngày nhận Sự kiện mới (`YYYY-MM-DD`). */
  date: string;
  /** Mở EventSheet đầy đủ, điền sẵn ngày và chữ đã gõ. */
  onMoreDetails: (title: string) => void;
  onAdded?: (saved: EventRecord) => void;
};

/**
 * Ô nhập nhanh trong DayDetailSheet (feat-0088): chỉ tiêu đề, Enter hoặc "Thêm" tạo Sự kiện cả ngày,
 * màu mặc định cho đúng ngày qua `createEventAction`; thành công thì xóa ô, giữ tiêu điểm và báo toast;
 * lưu lỗi giữ chữ đã gõ; mất mạng thì ô và nút `aria-disabled`, có dòng báo; "Thêm chi tiết" mở EventSheet.
 */
export function QuickEventInput({ date, onMoreDetails, onAdded }: Props) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const online = useOnline();
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (!online) {
      notifyOffline();
      return;
    }
    const input = buildQuickEventInput(title, date);
    const parsed = eventSchema.safeParse(input);
    if (!parsed.success) {
      const key = parsed.error.issues[0]?.message;
      setError(
        key?.startsWith("calendar.errors.")
          ? t(key as ViKey)
          : t("calendar.errors.titleLength"),
      );
      inputRef.current?.focus();
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await createEventAction(parsed.data);
      if (!res.ok) {
        notifyError(res.error.message || t("calendar.toasts.saveFailed"));
        inputRef.current?.focus();
        return;
      }
      notifyInfo(
        t("calendar.dayDetail.added").replace("{title}", res.data.title),
        { kind: "added" },
      );
      setTitle("");
      onAdded?.(res.data);
      inputRef.current?.focus();
    });
  }

  const describedBy = [error ? errorId : null, hintId]
    .filter(Boolean)
    .join(" ");

  return (
    <form
      className="QuickEventInput"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending || undefined}
    >
      <label htmlFor={inputId} className="sr-only">
        {t("calendar.dayDetail.quickLabel")}
      </label>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id={inputId}
          data-autofocus=""
          type="text"
          enterKeyHint="done"
          autoComplete="off"
          maxLength={120}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(null);
          }}
          placeholder={t("calendar.dayDetail.quickPlaceholder")}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-disabled={!online || undefined}
          readOnly={!online}
          className="h-12 min-w-0 flex-1 rounded-control border border-field bg-surface-base px-3.5 text-base text-ink-primary placeholder:text-ink-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent aria-disabled:opacity-60 aria-invalid:border-danger"
        />
        <Button
          type="submit"
          requiresOnline
          disabled={pending}
          className="h-12 shrink-0 cursor-pointer px-5"
        >
          {t("calendar.dayDetail.quickSubmit")}
        </Button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[0.8125rem] text-ink-secondary">
        <span id={hintId}>
          {online
            ? t("calendar.dayDetail.quickHint")
            : t("calendar.dayDetail.offline")}
        </span>
        <button
          type="button"
          onClick={() => onMoreDetails(title)}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-control font-medium text-accent underline underline-offset-[3px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("calendar.dayDetail.moreDetails")}
        </button>
      </div>
    </form>
  );
}
