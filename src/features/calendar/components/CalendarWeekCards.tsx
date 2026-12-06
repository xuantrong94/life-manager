"use client";

import {
  buildWeekDays,
  type CalendarCell,
  type EventRecord,
  summarizeDayItems,
} from "@/features/calendar/logic";
import type { EventColor } from "@/features/calendar/schema";
import type { CalendarItem } from "@/lib/aggregate-types";
import { formatLongDate, formatWeekRange } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type Props = {
  /** Ngày đang xem; hiện tuần (T2 → CN) chứa ngày này. */
  date: string;
  today: string;
  activeDate: string;
  eventsByDate: Record<string, EventRecord[]>;
  billsByDate: Record<string, CalendarItem[]>;
  allTypesOff: boolean;
  onOpenDay: (cell: CalendarCell) => void;
};

const WEEKDAY_KEYS = [
  "calendar.weekdays.d1",
  "calendar.weekdays.d2",
  "calendar.weekdays.d3",
  "calendar.weekdays.d4",
  "calendar.weekdays.d5",
  "calendar.weekdays.d6",
  "calendar.weekdays.d7",
] as const;

const TONE_CLASSES: Record<EventColor | "bill", string> = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  pink: "bg-card-pink",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
  bill: "bg-ink-secondary",
};

/**
 * Tuần dạng 7 card xếp dọc trên điện thoại (< 768px) cho `/calendar` (feat-0089).
 * Mỗi card: thứ + số ngày, tối đa 3 mục (thanh màu, giờ/"Cả ngày"/"Hóa đơn", tiêu đề) + "+n mục" hoặc "Trống";
 * hôm nay nền `card-green` viền accent; chạm, Enter hoặc Space mở chi tiết ngày.
 */
export function CalendarWeekCards({
  date,
  today,
  activeDate,
  eventsByDate,
  billsByDate,
  allTypesOff,
  onOpenDay,
}: Props) {
  const days = buildWeekDays(date);
  return (
    <ol
      className="CalendarWeekCards flex flex-col gap-2 md:hidden"
      aria-label={t("calendar.weekCards.label").replace(
        "{range}",
        formatWeekRange(date),
      )}
    >
      {days.map((cell, idx) => {
        const { lines, more } = allTypesOff
          ? { lines: [], more: 0 }
          : summarizeDayItems(
              eventsByDate[cell.date] ?? [],
              billsByDate[cell.date] ?? [],
              cell.date,
            );
        const total = lines.length + more;
        const isToday = cell.date === today;
        const isActive = cell.date === activeDate;
        const label = t("calendar.grid.cellLabel")
          .replace("{date}", formatLongDate(cell.date))
          .replace("{n}", String(total));
        return (
          <li key={cell.date}>
            <button
              type="button"
              data-calendar-card-date={cell.date}
              disabled={!cell.inRange}
              onClick={() => onOpenDay(cell)}
              aria-label={label}
              aria-current={isToday ? "date" : undefined}
              className={`flex min-h-16 w-full cursor-pointer gap-3 rounded-card border px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 ${
                isToday
                  ? "border-accent bg-card-green"
                  : isActive
                    ? "border-accent bg-surface-base"
                    : "border-hairline bg-surface-base"
              }`}
            >
              <span
                aria-hidden="true"
                className="flex w-11 shrink-0 flex-col items-center justify-center"
              >
                <span className="text-xs font-semibold text-ink-secondary">
                  {t(WEEKDAY_KEYS[idx])}
                </span>
                <span className="text-xl leading-tight font-semibold text-ink-primary">
                  {Number(cell.date.slice(8))}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="flex min-w-0 flex-1 flex-col justify-center gap-1"
              >
                {lines.length === 0 ? (
                  <span className="text-sm text-ink-secondary">
                    {t("calendar.weekCards.empty")}
                  </span>
                ) : (
                  lines.map((line) => (
                    <span
                      key={line.key}
                      className="flex min-w-0 items-center gap-1.5 text-sm text-ink-primary"
                    >
                      <i
                        className={`h-4 w-1 shrink-0 rounded-sm border border-field ${TONE_CLASSES[line.tone]}`}
                      />
                      <span className="shrink-0 text-[0.8125rem] text-ink-secondary tabular-nums">
                        {line.timeLabel}
                      </span>
                      <span className="min-w-0 truncate">{line.title}</span>
                    </span>
                  ))
                )}
                {more > 0 ? (
                  <span className="text-xs text-ink-secondary">
                    {t("calendar.weekCards.more").replace("{n}", String(more))}
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
