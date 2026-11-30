"use client";

import {
  Ban,
  Sun,
  CalendarDays,
  CalendarRange,
  Calendar,
  type LucideIcon,
} from "lucide-react";
import { Chip } from "@/components/shared/Chip";
import type { TodoRepeat } from "@/features/todo/schema";
import { SegmentedField } from "@/components/shared/Segmented";
import { t, type ViKey } from "@/lib/i18n/vi";

const DEFAULT_REPEAT_OPTIONS: readonly {
  value: TodoRepeat | null;
  labelKey: ViKey;
}[] = [
  { value: null, labelKey: "todo.repeat.none" },
  { value: "daily", labelKey: "todo.repeat.daily" },
  { value: "weekly", labelKey: "todo.repeat.weekly" },
];

/** Giá trị radio của "Không lặp" (null). */
const NO_REPEAT = "none";

const REPEAT_ICONS: Record<string, LucideIcon> = {
  none: Ban,
  daily: Sun,
  weekly: CalendarDays,
  monthly: CalendarRange,
  yearly: Calendar,
};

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

type Props<T extends string = TodoRepeat> = {
  baseId: string;
  repeat: T | null;
  onRepeatChange: (next: T | null) => void;
  repeatDays: number[];
  onRepeatDaysChange: (next: number[]) => void;
  repeatUntil: string;
  onRepeatUntilChange: (next: string) => void;
  minUntilDate?: string;
  options?: readonly { value: T | null; labelKey: ViKey }[];
  repeatError?: string;
  repeatDaysError?: string;
  repeatUntilError?: string;
};

/**
 * Khối chọn quy tắc lặp dùng chung cho TodoSheet (Story 2.4, FR-17) và EventSheet (Story 2.7, FR-10):
 * - Hàng chip "Lặp lại": mặc định 3 mức (Không / Hằng ngày / Hằng tuần) hoặc nhận `options` tùy chỉnh (5 mức cho Sự kiện)
 * - Khi chọn "Hằng tuần": mở hàng 7 chip T2…CN (`role="group"`, chọn nhiều, lỗi inline liên kết `aria-describedby`)
 * - Khi chọn lặp khác "Không": hiện ô "Đến ngày (tùy chọn)" kèm lỗi inline nếu ngày kết thúc < ngày bắt đầu.
 */
export function RepeatField<T extends string = TodoRepeat>({
  baseId,
  repeat,
  onRepeatChange,
  repeatDays,
  onRepeatDaysChange,
  repeatUntil,
  onRepeatUntilChange,
  minUntilDate,
  options,
  repeatError,
  repeatDaysError,
  repeatUntilError,
}: Props<T>) {
  const repeatGroupId = `${baseId}-repeat`;
  const repeatErrorId = `${baseId}-repeat-error`;
  const repeatDaysGroupId = `${baseId}-repeatDays`;
  const repeatDaysErrorId = `${baseId}-repeatDays-error`;
  const repeatUntilId = `${baseId}-repeatUntil`;
  const repeatUntilErrorId = `${baseId}-repeatUntil-error`;

  const resolvedOptions =
    options ??
    (DEFAULT_REPEAT_OPTIONS as unknown as readonly {
      value: T | null;
      labelKey: ViKey;
    }[]);

  function toggleWeekday(day: number) {
    if (repeatDays.includes(day)) {
      onRepeatDaysChange(repeatDays.filter((d) => d !== day));
    } else {
      onRepeatDaysChange([...repeatDays, day].sort((a, b) => a - b));
    }
  }

  return (
    <div className="RepeatField flex flex-col gap-3">
      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-primary">
          {t("todo.repeat.label")}
        </span>
        <SegmentedField
          id={repeatGroupId}
          label={t("todo.repeat.label")}
          invalid={Boolean(repeatError)}
          describedBy={repeatError ? repeatErrorId : undefined}
          value={repeat ?? NO_REPEAT}
          onChange={(next: string) =>
            onRepeatChange(next === NO_REPEAT ? null : (next as T))
          }
          options={resolvedOptions.map((opt) => {
            const Icon = REPEAT_ICONS[opt.value ?? NO_REPEAT] ?? Calendar;
            return {
              value: opt.value ?? NO_REPEAT,
              label: t(opt.labelKey),
              icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
            };
          })}
        />
        {repeatError ? (
          <p id={repeatErrorId} className="mt-1.5 text-[0.8125rem] text-danger">
            {repeatError}
          </p>
        ) : null}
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
            className="flex flex-wrap gap-1.5"
          >
            {WEEKDAYS.map((wd) => {
              const selected = repeatDays.includes(wd.day);
              return (
                <Chip
                  key={wd.day}
                  selected={selected}
                  onSelect={() => toggleWeekday(wd.day)}
                  className="h-11 min-w-10 flex-[1_0_auto] justify-center px-1 text-[0.9375rem] before:inset-0"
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
            aria-describedby={repeatUntilError ? repeatUntilErrorId : undefined}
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
