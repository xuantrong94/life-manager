import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import {
  buildMonthGrid,
  groupEventsByDate,
} from "@/features/calendar/logic";
import { listEventsInRange } from "@/features/calendar/queries";
import { CalendarMonthBlock } from "@/features/dashboard/components/CalendarMonthBlock";
import {
  DashboardBlockBoundary,
  DashboardBlockSkeleton,
} from "@/features/dashboard/components/DashboardBlockError";
import { DashboardGreeting } from "@/features/dashboard/components/DashboardGreeting";
import { SummaryCards } from "@/features/dashboard/components/SummaryCards";
import { TodoTodayBlock } from "@/features/dashboard/components/TodoTodayBlock";
import { calendarDots, localHour } from "@/features/dashboard/logic";
import {
  listCalendarItems as listBillCalendarItems,
  listTodoItems as listBillTodoItems,
} from "@/features/finance/queries";
import { listTodosByDate } from "@/features/todo/queries";
import type { CalendarItem, TodoItem } from "@/lib/aggregate-types";
import { requireUser } from "@/lib/auth";
import { DEFAULT_TIMEZONE, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="DashboardSkeleton mx-auto flex w-full max-w-[1120px] flex-col gap-4"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-8 w-64 max-w-full rounded-md" />
        <Skeleton className="h-5 w-48 max-w-full rounded-md" />
      </div>
    </div>
  );
}

async function TodoTodaySection({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const todos = await listTodosByDate(userId, today);
  let billItems: TodoItem[] = [];
  try {
    billItems = await listBillTodoItems(userId, today);
  } catch (error) {
    console.error(error);
  }
  return (
    <TodoTodayBlock
      todos={todos}
      aggregatedItems={billItems}
      today={today}
    />
  );
}

async function CalendarMonthSection({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const cells = buildMonthGrid(today);
  const rangeFrom = cells[0]?.date ?? today;
  const rangeTo = cells[cells.length - 1]?.date ?? today;

  const events = await listEventsInRange(userId, rangeFrom, rangeTo);
  const grouped = groupEventsByDate(events, rangeFrom, rangeTo);
  const dotItems: Pick<CalendarItem, "date" | "source">[] = [];
  for (const [date, list] of Object.entries(grouped)) {
    if (list.length > 0) dotItems.push({ date, source: "calendar" });
  }

  try {
    const bills = await listBillCalendarItems(userId, {
      from: rangeFrom,
      to: rangeTo,
    });
    for (const bill of bills) {
      dotItems.push({ date: bill.date, source: bill.source });
    }
  } catch (error) {
    console.error(error);
  }

  return (
    <CalendarMonthBlock today={today} dotsByDate={calendarDots(dotItems)} />
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const now = new Date();
  const today = toLocalDate(now, DEFAULT_TIMEZONE);
  const hour = localHour(now, DEFAULT_TIMEZONE);

  return (
    <div className="DashboardPage mx-auto flex w-full max-w-[1120px] flex-col gap-4">
      <DashboardGreeting name={user.name} hour={hour} today={today} />

      {/*
        Khung bố cục ba cỡ màn theo EXPERIENCE (Story 6.1; nội dung các khối điền ở Story 6.2–6.4):
        - Điện thoại (<768px): xếp dọc Lời chào → To-do (order-1) → Thẻ (order-2) → Lịch (order-3).
        - Tablet (768–1023px): Thẻ (order-1, đủ chiều ngang) → hai cột Lịch (order-2) + To-do (order-3).
        - Desktop (>=1024px): Thẻ (order-1, đủ chiều ngang) → Lịch trái 1.5fr (order-2) + To-do phải 1fr (order-3).
      */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr]">
        <div
          data-dashboard-slot="cards"
          className="order-2 md:order-1 md:col-span-2"
        >
          <SummaryCards userId={user.id} today={today} />
        </div>
        <div
          data-dashboard-slot="calendar"
          className="order-3 min-w-0 md:order-2"
        >
          <DashboardBlockBoundary
            blockLabel={t("dashboard.sections.calendar")}
            heading={t("dashboard.sections.calendar")}
          >
            <Suspense
              fallback={
                <DashboardBlockSkeleton
                  blockLabel={t("dashboard.sections.calendar")}
                  heightClass="h-60"
                />
              }
            >
              <CalendarMonthSection userId={user.id} today={today} />
            </Suspense>
          </DashboardBlockBoundary>
        </div>
        <div
          data-dashboard-slot="todo"
          className="order-1 min-w-0 md:order-3"
        >
          <DashboardBlockBoundary
            blockLabel={t("dashboard.todo.title")}
            heading={t("dashboard.todo.title")}
          >
            <Suspense
              fallback={
                <DashboardBlockSkeleton blockLabel={t("dashboard.todo.title")} />
              }
            >
              <TodoTodaySection userId={user.id} today={today} />
            </Suspense>
          </DashboardBlockBoundary>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
