"use client";

import { Check } from "lucide-react";
import { Chip } from "@/components/shared/Chip";
import type { TodoRepeat } from "@/features/todo/schema";
import { t } from "@/lib/i18n/vi";

const REPEAT_OPTIONS: {
  value: TodoRepeat | null;
  labelKey:
    | "todo.repeat.none"
    | "todo.repeat.daily"
    | "todo.repeat.weekly";
}[] = [
  { value: null, labelKey: "todo.repeat.none" },
  { value: "daily", labelKey: "todo.repeat.daily" },
  { value: "weekly", labelKey: "todo.repeat.weekly" },
];

const WEEKDAYS: {
  day: number;
  labelKey:
    | "todo.repeat.weekdays.d1"
    | "todo.repeat.weekdays.d2"
    | "todo.repeat.weekdays.d3"
    | "todo.repeat.weekdays.d4"
    | "todo.repeat.weekdays.d5"
    | "todo.repeat.weekdays.d6"
    | "todo.repeat.weekdays.d7";
}[] = [
  { day: 1, labelKey: "todo.repeat.weekdays.d1" },
  { day: 2, labelKey: "todo.repeat.weekdays.d2" },
  { day: 3, labelKey: "todo.repeat.weekdays.d3" },
  { day: 4, labelKey: "todo.repeat.weekdays.d4" },
  { day: 5, labelKey: "todo.repeat.weekdays.d5" },
  { day: 6, labelKey: "todo.repeat.weekdays.d6" },
  { day: 7, labelKey: "todo.repeat.weekdays.d7" },
];

type Props = {
  baseId: string;
  repeat: TodoRepeat | null;
  onRepeatChange: (next: TodoRepeat | null) => void;
  repeatDays: number[];
  onRepeatDaysChange: (next: number[]) => void;
  repeatUntil: string;
  onRepeatUntilChange: (next: string) => void;
  minUntilDate?: string;
  repeatDaysError?: string;
  repeatUntilError?: string;
};

/**
 * Khối chọn quy tắc lặp trong TodoSheet (Story 2.4, FR-17):
 * - Hàng chip "Lặp lại": Không / Hằng ngày / Hằng tuần (`role="group"`, `aria-pressed`, cao 44px)
 * - Khi chọn "Hằng tuần": mở hàng 7 chip T2…CN (`role="group"`, chọn nhiều, lỗi inline liên kết `aria-describedby`)
 * - Khi chọn "Hằng ngày" hoặc "Hằng tuần": hiện ô "Đến ngày (tùy chọn)" kèm lỗi inline nếu ngày kết thúc < ngày bắt đầu.
 */
export function RepeatField({
  baseId,
  repeat,
  onRepeatChange,
  repeatDays,
  onRepeatDaysChange,
  repeatUntil,
  onRepeatUntilChange,
  minUntilDate,
  repeatDaysError,
  repeatUntilError,
}: Props) {
  const repeatDaysGroupId = `${baseId}-repeatDays`;
  const repeatDaysErrorId = `${baseId}-repeatDays-error`;
  const repeatUntilId = `${baseId}-repeatUntil`;
  const repeatUntilErrorId = `${baseId}-repeatUntil-error`;

  function toggleWeekday(day: number) {
    if (repeatDays.includes(day)) {
      onRepeatDaysChange(repeatDays.filter((d) => d !== day));
    } else {
      onRepeatDaysChange([...repeatDays, day].sort((a, b) => a - b));
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-primary">
          {t("todo.repeat.label")}
        </span>
        <div
          role="group"
          aria-label={t("todo.repeat.label")}
          className="flex flex-wrap gap-2"
        >
          {REPEAT_OPTIONS.map((opt) => {
            const selected = repeat === opt.value;
            return (
              <Chip
                key={opt.value ?? "none"}
                selected={selected}
                onSelect={() => onRepeatChange(opt.value)}
                className="h-11 px-4 text-[0.9375rem] before:inset-0"
              >
                {selected ? (
                  <Check
                    aria-hidden="true"
                    className="size-4 text-accent"
                    strokeWidth={2.25}
                  />
                ) : null}
                <span>{t(opt.labelKey)}</span>
              </Chip>
            );
          })}
        </div>
      </div>

      {repeat === "weekly" ? (
        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("todo.repeat.weekdaysLabel")}
          </span>
          <div
            id={repeatDaysGroupId}
            role="group"
            aria-label={t("todo.repeat.weekdaysLabel")}
            aria-describedby={repeatDaysError ? repeatDaysErrorId : undefined}
            tabIndex={-1}
            className="flex gap-1.5"
          >
            {WEEKDAYS.map((wd) => {
              const selected = repeatDays.includes(wd.day);
              return (
                <Chip
                  key={wd.day}
                  selected={selected}
                  onSelect={() => toggleWeekday(wd.day)}
                  className="h-11 min-w-0 flex-1 justify-center px-0 text-[0.9375rem] before:inset-0"
                >
                  <span>{t(wd.labelKey)}</span>
                </Chip>
              );
            })}
          </div>
          {repeatDaysError ? (
            <p
              id={repeatDaysErrorId}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {repeatDaysError}
            </p>
          ) : null}
        </div>
      ) : null}

      {repeat !== null ? (
        <div>
          <label
            htmlFor={repeatUntilId}
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            {t("todo.repeat.untilLabel")}
          </label>
          <input
            id={repeatUntilId}
            name="repeatUntil"
            type="date"
            min={minUntilDate || undefined}
            value={repeatUntil}
            onChange={(e) => onRepeatUntilChange(e.target.value)}
            placeholder={t("todo.repeat.untilPlaceholder")}
            aria-invalid={Boolean(repeatUntilError) || undefined}
            aria-describedby={
              repeatUntilError ? repeatUntilErrorId : undefined
            }
            className={`h-12 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              repeatUntilError ? "border-danger" : "border-field"
            }`}
          />
          {repeatUntilError ? (
            <p
              id={repeatUntilErrorId}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {repeatUntilError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
