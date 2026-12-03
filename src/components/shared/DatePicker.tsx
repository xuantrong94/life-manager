"use client";

import { vi } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { useState } from "react";
import type { Matcher } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  formatDisplayDate,
  formatIsoDate,
  parseIsoDate,
} from "@/components/ui/date-utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

type Props = {
  id?: string;
  name?: string;
  value: string;
  onChange: (nextIso: string) => void;
  min?: string;
  max?: string;
  clearable?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
  "data-testid"?: string;
};

/**
 * Ô chọn ngày dùng chung trên toàn app dựng trên shadcn Popover + Calendar (`react-day-picker`):
 * - Giá trị vào/ra là chuỗi `YYYY-MM-DD` (hoặc `""`), hiển thị `DD/MM/YYYY` hoặc `"Chọn ngày"`.
 * - Lịch tiếng Việt, tuần từ thứ Hai, dropdown chọn nhanh tháng/năm, hỗ trợ `min`/`max` và nút `"Xoá ngày"` khi `clearable`.
 */
export function DatePicker({
  id,
  name,
  value,
  onChange,
  min,
  max,
  clearable = false,
  disabled = false,
  placeholder,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
  ...rest
}: Props) {
  const [open, setOpen] = useState(false);

  const selectedDate = parseIsoDate(value);
  const minDate = parseIsoDate(min);
  const maxDate = parseIsoDate(max);

  const startMonth = minDate
    ? new Date(minDate.getFullYear(), minDate.getMonth(), 1)
    : new Date(2000, 0, 1);
  const endMonth = maxDate
    ? new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)
    : new Date(2100, 11, 1);

  const today = new Date();
  const fallbackMonth =
    minDate && today < minDate
      ? minDate
      : maxDate && today > maxDate
        ? maxDate
        : today;

  const disabledMatchers: Matcher[] = [];
  if (minDate) disabledMatchers.push({ before: minDate });
  if (maxDate) disabledMatchers.push({ after: maxDate });

  const displayText = formatDisplayDate(value);

  return (
    <div className={cn("DatePicker relative w-full", className)}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={ariaInvalid || undefined}
            aria-describedby={ariaDescribedBy}
            aria-label={ariaLabel}
            data-date-picker-trigger=""
            {...rest}
            className={cn(
              "h-control-lg min-h-control-lg w-full cursor-pointer justify-start gap-2.5 rounded-lg border border-field bg-surface-subtle px-3.5 text-left text-base font-normal tabular-nums text-ink-primary hover:bg-surface-base aria-invalid:border-danger",
              !displayText && "text-ink-secondary",
              FOCUS_RING_OFFSET,
            )}
          >
            <CalendarIcon
              aria-hidden="true"
              className="size-4.5 shrink-0 text-ink-secondary"
              strokeWidth={1.75}
            />
            <span className="truncate">
              {displayText || placeholder || t("common.pickDate")}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          onEscapeKeyDown={(e) => {
            e.stopPropagation();
          }}
        >
          <Calendar
            mode="single"
            locale={vi}
            weekStartsOn={1}
            selected={selectedDate}
            defaultMonth={selectedDate ?? fallbackMonth}
            startMonth={startMonth}
            endMonth={endMonth}
            disabled={disabledMatchers.length > 0 ? disabledMatchers : undefined}
            onSelect={(day) => {
              if (!day) return;
              onChange(formatIsoDate(day));
              setOpen(false);
            }}
          />
          {clearable && value ? (
            <div className="mt-2 flex justify-end border-t border-hairline pt-2">
              <Button
                type="button"
                variant="ghost"
                data-date-picker-clear=""
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="h-control min-h-control cursor-pointer rounded-lg px-3 text-sm font-medium text-accent hover:bg-card-green/50"
              >
                {t("common.clearDate")}
              </Button>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}
