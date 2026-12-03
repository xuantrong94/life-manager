import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { SegmentedNav } from "@/components/shared/Segmented";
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
 * - Thanh chọn Tháng / Tuần bằng Link giữ nguyên `date` và `types`.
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
    "grid size-control shrink-0 place-items-center rounded-pill border border-field bg-surface-base text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent";
  const disabledArrowClass =
    "grid size-control shrink-0 cursor-not-allowed place-items-center rounded-pill border border-field bg-surface-base text-ink-disabled opacity-60";

  return (
    <div
      data-calendar-toolbar=""
      className="CalendarToolbar my-2.5 flex flex-wrap items-center gap-2"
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
          className="inline-flex min-h-control items-center rounded-pill border border-field bg-surface-base px-4 text-[0.9375rem] font-semibold whitespace-nowrap text-ink-secondary"
        >
          {t("calendar.toolbar.today")}
        </span>
      ) : (
        <Link
          href={buildCalendarHref({ view, date: today, today, types })}
          scroll={false}
          className="inline-flex min-h-control items-center rounded-pill border border-field bg-surface-base px-4 text-[0.9375rem] font-semibold whitespace-nowrap text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent"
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

      <SegmentedNav
        className="ml-auto min-w-[10rem] flex-1"
        alignEnd
        scroll={false}
        label={t("calendar.views.groupLabel")}
        activeKey={view}
        items={[
          {
            key: "month",
            label: t("calendar.views.month"),
            icon: <CalendarDays aria-hidden="true" strokeWidth={1.75} />,
            href: buildCalendarHref({ view: "month", date, today, types }),
          },
          {
            key: "week",
            label: t("calendar.views.week"),
            icon: <CalendarRange aria-hidden="true" strokeWidth={1.75} />,
            href: buildCalendarHref({ view: "week", date, today, types }),
          },
        ]}
      />
    </div>
  );
}
