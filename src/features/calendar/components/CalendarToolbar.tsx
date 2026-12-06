"use client";

import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DatePicker } from "@/components/shared/DatePicker";
import { cn } from "@/lib/cn";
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
 * - Điện thoại (< 768px, feat-0089): chỉ tuần — ‹ tuần trước · ô chọn ngày (DatePicker) · tuần sau › và liên kết chữ
 *   "Hôm nay"; ẩn Tháng / Tuần. Từ 768px giữ cụm trên.
 */
export function CalendarToolbar({ view, date, today, types }: Props) {
  const router = useRouter();
  const isToday = date === today;
  const prevWeek = shiftCalendarDate(date, "week", -1);
  const nextWeek = shiftCalendarDate(date, "week", 1);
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

  const goTo = (target: string) =>
    router.push(buildCalendarHref({ view, date: target, today, types }), {
      scroll: false,
    });

  return (
    <div className="CalendarToolbar my-2.5">
      <div data-calendar-toolbar-mobile="" className="md:hidden">
        <div className="flex items-center gap-2">
          {prevWeek === null ? (
            <span
              role="link"
              aria-disabled="true"
              aria-label={t("calendar.toolbar.prevWeek")}
              className={cn(disabledArrowClass, "size-11")}
            >
              <ChevronLeft
                aria-hidden="true"
                className="size-[22px]"
                strokeWidth={1.75}
              />
            </span>
          ) : (
            <Link
              href={buildCalendarHref({ view, date: prevWeek, today, types })}
              scroll={false}
              aria-label={t("calendar.toolbar.prevWeek")}
              className={cn(arrowClass, "size-11")}
            >
              <ChevronLeft
                aria-hidden="true"
                className="size-[22px]"
                strokeWidth={1.75}
              />
            </Link>
          )}
          <DatePicker
            className="min-w-0 flex-1 [&_[data-date-picker-trigger]]:h-11 [&_[data-date-picker-trigger]]:min-h-11"
            value={date}
            min="2000-01-01"
            max="2100-12-31"
            aria-label={t("calendar.weekCards.pickDate")}
            onChange={(next) => {
              if (next && next !== date) goTo(next);
            }}
          />
          {nextWeek === null ? (
            <span
              role="link"
              aria-disabled="true"
              aria-label={t("calendar.toolbar.nextWeek")}
              className={cn(disabledArrowClass, "size-11")}
            >
              <ChevronRight
                aria-hidden="true"
                className="size-[22px]"
                strokeWidth={1.75}
              />
            </span>
          ) : (
            <Link
              href={buildCalendarHref({ view, date: nextWeek, today, types })}
              scroll={false}
              aria-label={t("calendar.toolbar.nextWeek")}
              className={cn(arrowClass, "size-11")}
            >
              <ChevronRight
                aria-hidden="true"
                className="size-[22px]"
                strokeWidth={1.75}
              />
            </Link>
          )}
        </div>
        <div className="mt-1 flex justify-end">
          {isToday ? (
            <span
              aria-current="date"
              className="inline-flex min-h-11 items-center px-1 text-[0.9375rem] font-medium text-ink-secondary"
            >
              {t("calendar.toolbar.today")}
            </span>
          ) : (
            <Link
              href={buildCalendarHref({ view, date: today, today, types })}
              scroll={false}
              className="inline-flex min-h-11 items-center rounded-control px-1 text-[0.9375rem] font-medium text-accent underline underline-offset-[3px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t("calendar.toolbar.today")}
            </Link>
          )}
        </div>
      </div>
      <div
        data-calendar-toolbar=""
        className="hidden flex-wrap items-center gap-2 md:flex"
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
    </div>
  );
}
