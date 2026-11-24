import { Suspense } from "react";
import { Skeleton, SkeletonRow } from "@/components/shared/Skeleton";
import { EventList } from "@/features/calendar/components/EventList";
import { listEventsByDate } from "@/features/calendar/queries";
import { parseCalendarDate } from "@/features/calendar/schema";
import { requireUser } from "@/lib/auth";
import { formatLongDate, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParamsPromise = Promise<
  Record<string, string | string[] | undefined>
>;

function CalendarPageSkeleton() {
  return (
    <div role="status" aria-busy="true" className="max-w-[640px]">
      <span className="sr-only">{t("common.loading")}</span>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("calendar.title")}
      </h1>
      <Skeleton className="mt-1 h-5 w-48 rounded-control" />
      <div className="mt-3 flex gap-2">
        <Skeleton className="size-11 rounded-pill" />
        <Skeleton className="h-11 w-24 rounded-pill" />
        <Skeleton className="size-11 rounded-pill" />
      </div>
      <div className="mt-4 overflow-hidden rounded-card border border-hairline px-4">
        <SkeletonRow />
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
  const date = parseCalendarDate(rawSearchParams, today);
  const formattedDate = formatLongDate(date);
  const items = await listEventsByDate(user.id, date);
  return (
    <EventList
      events={items}
      date={date}
      today={today}
      formattedDate={formattedDate}
    />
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
