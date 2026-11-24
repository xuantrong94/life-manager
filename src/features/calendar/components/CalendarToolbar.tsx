import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { CalendarItemSource } from "@/lib/aggregate-types";
import { shiftCalendarDate } from "@/features/calendar/logic";
import {
  CALENDAR_TYPE_CHIPS,
  type CalendarView,
} from "@/features/calendar/schema";
import { t } from "@/lib/i18n/vi";

type Props = {
  view: CalendarView;
  date: string;
  today: string;
  types: readonly CalendarItemSource[];
};

export function buildCalendarHref({
  view,
  date,
  today,
  types,
}: {
  view: CalendarView;
  date: string;
  today: string;
  types: readonly CalendarItemSource[];
}): string {
  const params = new URLSearchParams();
  if (view !== "month") {
    params.set("view", view);
  }
  if (date && date !== today) {
    params.set("date", date);
  }
  const allKeys = CALENDAR_TYPE_CHIPS.map((c) => c.key);
  if (types.length === 0) {
    params.set("types", "none");
  } else if (
    types.length !== allKeys.length ||
    !allKeys.every((k) => types.includes(k))
  ) {
    params.set("types", types.join(","));
  }
  const qs = params.toString();
  return qs ? `/calendar?${qs}` : "/calendar";
}

/**
 * Thanh công cụ trang /calendar (Story 2.6, FR-8):
 * - Cụm ‹ Hôm nay › bằng Link 44px chuyển tháng (hoặc tuần ở chế độ tuần), vô hiệu hóa ở biên 2000..2100
 * - Nút Hôm nay về hôm nay, giữ nguyên `view` và `types`
 * - Cụm chip Tháng / Tuần bằng Link 44px giữ nguyên `date` và `types`.
 */
export function CalendarToolbar({ view, date, today, types }: Props) {
  const isToday = date === today;
  const prevDate = shiftCalendarDate(date, view, -1);
  const nextDate = shiftCalendarDate(date, view, 1);
  const prevLabel =
    view === "month"
      ? t("calendar.toolbar.prevMonth")
      : t("calendar.toolbar.prevWeek");
  const nextLabel =
    view === "month"
      ? t("calendar.toolbar.nextMonth")
      : t("calendar.toolbar.nextWeek");

  const arrowClass =
    "grid size-11 shrink-0 place-items-center rounded-pill border border-field bg-surface-base text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent";
  const disabledArrowClass =
    "grid size-11 shrink-0 cursor-not-allowed place-items-center rounded-pill border border-field bg-surface-base text-ink-disabled opacity-60";

  const viewChipBase =
    "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pill border px-4 text-[0.9375rem] whitespace-nowrap text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent";
  const viewChipSelected = `${viewChipBase} border-accent bg-card-green font-semibold`;
  const viewChipIdle = `${viewChipBase} border-field bg-surface-base hover:bg-surface-subtle`;

  return (
    <div
      data-calendar-toolbar=""
      className="my-2.5 flex flex-wrap items-center gap-2"
    >
      {prevDate === null ? (
        <span
          role="link"
          aria-disabled="true"
          aria-label={prevLabel}
          className={disabledArrowClass}
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </span>
      ) : (
        <Link
          href={buildCalendarHref({ view, date: prevDate, today, types })}
          scroll={false}
          aria-label={prevLabel}
          className={arrowClass}
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </Link>
      )}

      {isToday ? (
        <span
          aria-current="date"
          className="inline-flex min-h-11 items-center rounded-pill border border-field bg-surface-base px-4 text-[0.9375rem] text-ink-secondary"
        >
          {t("calendar.toolbar.today")}
        </span>
      ) : (
        <Link
          href={buildCalendarHref({ view, date: today, today, types })}
          scroll={false}
          className="inline-flex min-h-11 items-center rounded-pill border border-field bg-surface-base px-4 text-[0.9375rem] font-semibold text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("calendar.toolbar.today")}
        </Link>
      )}

      {nextDate === null ? (
        <span
          role="link"
          aria-disabled="true"
          aria-label={nextLabel}
          className={disabledArrowClass}
        >
          <ChevronRight
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </span>
      ) : (
        <Link
          href={buildCalendarHref({ view, date: nextDate, today, types })}
          scroll={false}
          aria-label={nextLabel}
          className={arrowClass}
        >
          <ChevronRight
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </Link>
      )}

      <div
        role="group"
        aria-label={t("calendar.views.groupLabel")}
        className="ml-auto flex items-center gap-2"
      >
        <Link
          href={buildCalendarHref({ view: "month", date, today, types })}
          scroll={false}
          aria-current={view === "month" ? "page" : undefined}
          className={view === "month" ? viewChipSelected : viewChipIdle}
        >
          {view === "month" ? (
            <Check
              aria-hidden="true"
              className="size-4 text-accent"
              strokeWidth={2.25}
            />
          ) : null}
          <span>{t("calendar.views.month")}</span>
        </Link>
        <Link
          href={buildCalendarHref({ view: "week", date, today, types })}
          scroll={false}
          aria-current={view === "week" ? "page" : undefined}
          className={view === "week" ? viewChipSelected : viewChipIdle}
        >
          {view === "week" ? (
            <Check
              aria-hidden="true"
              className="size-4 text-accent"
              strokeWidth={2.25}
            />
          ) : null}
          <span>{t("calendar.views.week")}</span>
        </Link>
      </div>
    </div>
  );
}
