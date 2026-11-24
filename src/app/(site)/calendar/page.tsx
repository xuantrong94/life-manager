import { Suspense } from "react";
import { Skeleton, SkeletonRow } from "@/components/shared/Skeleton";
import { CalendarGrid } from "@/features/calendar/components/CalendarGrid";
import { CalendarToolbar } from "@/features/calendar/components/CalendarToolbar";
import { CalendarTypeChips } from "@/features/calendar/components/CalendarTypeChips";
import { EventList } from "@/features/calendar/components/EventList";
import {
  buildMonthGrid,
  buildWeekDays,
  type EventRecord,
  groupEventsByDate,
} from "@/features/calendar/logic";
import { listEventsInRange } from "@/features/calendar/queries";
import { parseCalendarView } from "@/features/calendar/schema";
import { requireUser } from "@/lib/auth";
import {
  formatLongDate,
  formatMonthYear,
  formatWeekRange,
  toLocalDate,
} from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParamsPromise = Promise<
  Record<string, string | string[] | undefined>
>;

const SKELETON_CELL_KEYS = Array.from(
  { length: 42 },
  (_, idx) => `cal-sk-${idx}`,
);

function CalendarPageSkeleton() {
  return (
    <div role="status" aria-busy="true" className="w-full">
      <span className="sr-only">{t("common.loading")}</span>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("calendar.title")}
      </h1>
      <Skeleton className="mt-1 h-5 w-44 rounded-control" />
      <div className="my-2.5 flex flex-wrap items-center gap-2">
        <Skeleton className="size-11 rounded-pill" />
        <Skeleton className="h-11 w-24 rounded-pill" />
        <Skeleton className="size-11 rounded-pill" />
        <div className="ml-auto flex gap-2">
          <Skeleton className="h-11 w-20 rounded-pill" />
          <Skeleton className="h-11 w-20 rounded-pill" />
        </div>
      </div>
      <div className="mb-2.5 flex gap-2">
        <Skeleton className="h-11 w-24 rounded-pill" />
      </div>
      <div className="grid grid-cols-7 gap-0.5 md:gap-0 md:overflow-hidden md:rounded-card md:border md:border-hairline">
        {SKELETON_CELL_KEYS.map((key) => (
          <Skeleton
            key={key}
            className="min-h-12 rounded-xl md:min-h-[104px] md:rounded-none"
          />
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-card border border-hairline px-4">
        <SkeletonRow />
        <SkeletonRow />
      </div>
    </div>
  );
}

async function CalendarPageContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const [user, rawSearchParams] = await Promise.all([
    requireUser(),
    searchParams,
  ]);
  const today = toLocalDate(new Date());
  const { view, date, types } = parseCalendarView(rawSearchParams, today);
  const cells = view === "month" ? buildMonthGrid(date) : buildWeekDays(date);
  const inRangeCells = cells.filter((c) => c.inRange);
  const rangeFrom = inRangeCells[0]?.date ?? date;
  const rangeTo = inRangeCells[inRangeCells.length - 1]?.date ?? date;

  const calendarEnabled = types.includes("calendar");
  const allTypesOff = types.length === 0;

  let eventsByDate: Record<string, EventRecord[]> = {};
  if (calendarEnabled && inRangeCells.length > 0) {
    const events = await listEventsInRange(user.id, rangeFrom, rangeTo);
    eventsByDate = groupEventsByDate(events, rangeFrom, rangeTo);
  }

  const periodSubtitle =
    view === "month" ? formatMonthYear(date) : formatWeekRange(date);
  const selectedDayTitle = formatLongDate(date);
  const selectedDayEvents = eventsByDate[date] ?? [];

  return (
    <div className="w-full">
      <div aria-live="polite">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("calendar.title")}
        </h1>
        <p data-calendar-period="" className="text-base text-ink-secondary">
          {periodSubtitle}
        </p>
      </div>

      <CalendarToolbar
        view={view}
        date={date}
        today={today}
        types={types}
      />

      <CalendarTypeChips
        view={view}
        date={date}
        today={today}
        types={types}
      />

      <CalendarGrid
        view={view}
        cells={cells}
        selectedDate={date}
        today={today}
        types={types}
        eventsByDate={eventsByDate}
      />

      <EventList
        events={selectedDayEvents}
        date={date}
        formattedDate={selectedDayTitle}
        allTypesOff={allTypesOff}
      />
    </div>
  );
}

export default function CalendarPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense fallback={<CalendarPageSkeleton />}>
      <CalendarPageContent searchParams={searchParams} />
    </Suspense>
  );
}
