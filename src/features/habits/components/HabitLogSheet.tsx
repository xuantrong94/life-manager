"use client";

import { useId, useRef, useState, useTransition } from "react";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { logHabitAction, setHabitCheckAction } from "@/features/habits/actions";
import {
  HABIT_LOG_DEFAULT_MINUTES,
  type HabitTodayRow,
  validateHabitLogValue,
} from "@/features/habits/logic";
import { HABIT_NOTE_MAX } from "@/features/habits/schema";
import { t } from "@/lib/i18n/vi";
import { notifyError } from "@/lib/notify";
import { SaveButtonLabel } from "@/components/shared/SaveButtonLabel";

/** Kết quả sau khi lưu để trang hiện toast và Hoàn tác. */
export type HabitLogSaved =
  | { type: "log"; logId: string; value: number }
  | { type: "check"; changed: boolean };

type Field = "value" | "note";
type FieldErrors = Partial<Record<Field, string>>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit: HabitTodayRow | null;
  onSaved: (habit: HabitTodayRow, saved: HabitLogSaved) => void;
  /** Nơi nhận tiêu điểm khi nút mở không còn trên trang (mở từ menu "+"). */
  fallbackFocus?: () => HTMLElement | null;
};

function initialForm(habit: HabitTodayRow | null) {
  return {
    value: String(habit?.kind === "duration" ? HABIT_LOG_DEFAULT_MINUTES : 1),
    note: habit?.todayNote ?? "",
  };
}

/** Sheet Ghi chú: số lượng và ghi chú của một Bản ghi; Kiểu đánh dấu chỉ có ghi chú (Story 4.2, FR-27). */
export function HabitLogSheet({
  open,
  onOpenChange,
  habit,
  onSaved,
  fallbackFocus,
}: Props) {
  const baseId = useId();
  const [init, setInit] = useState(() => initialForm(habit));
  const [form, setForm] = useState(init);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  // Chỉ đặt lại khi mở: dữ liệu mới từ máy chủ không được đè lên chữ đang nhập.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      const next = initialForm(habit);
      setInit(next);
      setForm(next);
      setErrors({});
    }
  }

  const isCheck = habit?.kind === "check";
  const ids = { value: `${baseId}-value`, note: `${baseId}-note` };
  const dirty = form.value !== init.value || form.note !== init.note;

  function set(key: Field, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!habit || pending) return;
    const raw = form.value.trim();
    const value = /^\d+$/.test(raw) ? Number(raw) : Number.NaN;
    const next: FieldErrors = {};
    if (!isCheck) {
      const message = validateHabitLogValue(habit.kind, value);
      if (message) next.value = message;
    }
    if (form.note.normalize("NFC").trim().length > HABIT_NOTE_MAX) {
      next.note = t("habits.log.errors.noteLength");
    }
    if (next.value || next.note) {
      setErrors(next);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }
    setErrors({});
    startTransition(async () => {
      try {
        let saved: HabitLogSaved;
        if (isCheck) {
          const res = await setHabitCheckAction({
            habitId: habit.id,
            done: true,
            // Không đụng ghi chú thì không gửi, để khỏi đè ghi chú mới hơn từ thiết bị khác.
            ...(habit.doneToday && form.note === init.note
              ? {}
              : { note: form.note }),
          });
          if (!res.ok) return void notifyError(res.error.message);
          saved = { type: "check", changed: res.data.changed };
        } else {
          const res = await logHabitAction({
            habitId: habit.id,
            value,
            note: form.note,
          });
          if (!res.ok) return void notifyError(res.error.message);
          saved = { type: "log", logId: res.data.id, value };
        }
        onSaved(habit, saved);
        onOpenChange(false);
      } catch {
        // Mất mạng giữa chừng hoặc máy chủ lỗi: giữ sheet và dữ liệu đã nhập.
        notifyError(t("habits.log.toasts.saveFailed"));
      }
    });
  }

  const errorItems = (["value", "note"] as const).flatMap((f) =>
    errors[f] ? [{ id: ids[f], message: errors[f] }] : [],
  );
  const describedBy = (f: Field) => (errors[f] ? `${ids[f]}-error` : undefined);
  const fieldError = (f: Field) =>
    errors[f] ? (
      <p id={`${ids[f]}-error`} className="mt-1.5 text-[0.8125rem] text-danger">
        {errors[f]}
      </p>
    ) : null;

  return (
    <Sheet
      className="HabitLogSheet"
      open={open}
      fallbackFocus={fallbackFocus}
      // Đang lưu thì không đóng: hàng phía sau chưa khóa, và lượt lưu cũ không được đóng sheet mở sau.
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next);
      }}
      title={t("habits.log.sheetTitle").replace(
        "{name}",
        () => habit?.name ?? "",
      )}
      dirty={dirty}
      onDiscard={() => {
        if (pending) return;
        setForm(init);
        setErrors({});
      }}
      footer={
        <Button
          aria-busy={pending}
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          <SaveButtonLabel
            pending={pending}
            pendingText={t("habits.sheet.saving")}
          />
        </Button>
      }
    >
      <form
        id={`${baseId}-form`}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 px-4 py-2"
      >
        {errorItems.length > 0 ? (
          <FormErrorSummary
            ref={summaryRef}
            title={t("auth.errors.summaryTitle").replace(
              "{n}",
              String(errorItems.length),
            )}
            items={errorItems}
          />
        ) : null}

        {habit && !isCheck ? (
          <div>
            <Label htmlFor={ids.value} className="mb-1.5 block break-words">
              {habit.kind === "duration"
                ? t("habits.log.minutesLabel")
                : t("habits.log.countLabel").replace(
                    "{unit}",
                    () => habit.unit,
                  )}
            </Label>
            <Input
              id={ids.value}
              value={form.value}
              onChange={(e) => set("value", e.target.value)}
              inputMode="numeric"
              autoComplete="off"
              data-autofocus
              aria-invalid={Boolean(errors.value) || undefined}
              aria-describedby={describedBy("value")}
            />
            {fieldError("value")}
          </div>
        ) : null}

        <div>
          <Label htmlFor={ids.note} className="mb-1.5 block">
            {t("habits.log.noteLabel")}
          </Label>
          <Textarea
            id={ids.note}
            value={form.note}
            onChange={(e) => set("note", e.target.value)}
            maxLength={HABIT_NOTE_MAX}
            aria-invalid={Boolean(errors.note) || undefined}
            aria-describedby={describedBy("note")}
          />
          <p className="mt-1 text-right text-[0.8125rem] text-ink-secondary tabular-nums">
            {form.note.length}/{HABIT_NOTE_MAX}
          </p>
          {fieldError("note")}
        </div>

        {isCheck && !habit.doneToday ? (
          <p className="text-[0.8125rem] text-ink-secondary">
            {t("habits.log.checkHint")}
          </p>
        ) : null}
      </form>
    </Sheet>
  );
}
