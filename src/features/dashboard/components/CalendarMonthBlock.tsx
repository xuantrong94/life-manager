import Link from "next/link";
import { buildMonthGrid } from "@/features/calendar/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import type { CalendarItemSource } from "@/lib/aggregate-types";
import { cn } from "@/lib/cn";
import { formatLongDate, formatMonthYear } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

const DOT_BG: Record<CalendarItemSource, string> = {
  calendar: "bg-ink-blue",
  finance: "bg-ink-orange",
  habits: "bg-ink-green",
  meals: "bg-ink-purple",
};

type Props = {
  today: string;
  dotsByDate: Readonly<Record<string, readonly CalendarItemSource[]>>;
};

/**
 * Khối Lịch tháng thu gọn 42 ô trên Dashboard (FR-7):
 * tháng hiện tại, làm nhạt ngày ngoài tháng (`cell.inMonth`), phân biệt Sự kiện (chấm tròn)
 * và Hóa đơn (chấm vuông), ô hôm nay nhấn, chạm từng ngày mở `/calendar?date=YYYY-MM-DD`.
 */
export function CalendarMonthBlock({ today, dotsByDate }: Props) {
  const cells = buildMonthGrid(today);
  const monthTitle = formatMonthYear(today);

  return (
    <section
      aria-label={monthTitle}
      className="CalendarMonthBlock flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-3 md:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink-primary">
          {monthTitle}
        </h2>
        <Link
          href="/calendar"
          className={cn(
            "inline-flex min-h-control items-center gap-1 text-sm font-semibold text-accent hover:underline",
            FOCUS_RING_OFFSET,
          )}
        >
          <span>{t("dashboard.calendar.openCalendar")}</span>
          <span aria-hidden="true" className="text-base leading-none">
            ›
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            aria-hidden="true"
            className="py-1 text-xs font-semibold text-ink-secondary"
          >
            {day}
          </span>
        ))}

        {cells.map((cell) => {
          const isToday = cell.date === today;
          const dots = cell.inMonth ? (dotsByDate[cell.date] ?? []) : [];
          const dayNum = Number(cell.date.slice(8, 10));
          const longDate = formatLongDate(cell.date);
          const ariaLabel = (
            dots.length > 0
              ? t("dashboard.calendar.dayLabelWithItems")
              : t("dashboard.calendar.dayLabel")
          ).replace("{date}", longDate);

          return (
            <Link
              key={cell.date}
              href={`/calendar?date=${cell.date}`}
              aria-label={ariaLabel}
              aria-current={isToday ? "date" : undefined}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl text-sm tabular-nums transition-colors",
                isToday
                  ? "bg-accent font-semibold text-on-accent"
                  : cell.inMonth
                    ? "text-ink-primary hover:bg-surface-subtle"
                    : "bg-surface-subtle text-ink-secondary hover:bg-card-green/40",
                FOCUS_RING_OFFSET,
              )}
            >
              <span className="leading-none">{dayNum}</span>
              <span
                aria-hidden="true"
                className="flex h-1.5 items-center justify-center gap-1"
              >
                {dots.map((source) => (
                  <span
                    key={source}
                    className={cn(
                      "size-1.5",
                      source === "finance" ? "rounded-[1px]" : "rounded-full",
                      isToday ? "bg-on-accent" : DOT_BG[source],
                    )}
                  />
                ))}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-2.5 text-xs text-ink-secondary">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-ink-blue"
            />
            <span>{t("dashboard.calendar.legendEvent")}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-[1px] bg-ink-orange"
            />
            <span>{t("dashboard.calendar.legendBill")}</span>
          </span>
        </div>
        <span>{t("dashboard.calendar.hint")}</span>
      </div>
    </section>
  );
}
