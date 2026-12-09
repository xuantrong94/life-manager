import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import {
  buildMonthGrid,
  groupEventsByDate,
} from "@/features/calendar/logic";
import { listEventsInRange } from "@/features/calendar/queries";
import { BudgetRowSection } from "@/features/dashboard/components/BudgetRowSection";
import { CalendarMonthBlock } from "@/features/dashboard/components/CalendarMonthBlock";
import {
  DashboardBlockBoundary,
  DashboardBlockSkeleton,
} from "@/features/dashboard/components/DashboardBlockError";
import { DashboardGreeting } from "@/features/dashboard/components/DashboardGreeting";
import { DashboardViews } from "@/features/dashboard/components/DashboardViews";
import { DinnerCard } from "@/features/dashboard/components/DinnerCard";
import { SummaryCards } from "@/features/dashboard/components/SummaryCards";
import { TodoTodayBlock } from "@/features/dashboard/components/TodoTodayBlock";
import { UserGuide } from "@/features/dashboard/components/UserGuide";
import {
  calendarDots,
  formatDaySummary,
  localHour,
} from "@/features/dashboard/logic";
import { hasAnyUserData } from "@/features/dashboard/queries";
import { monthRange } from "@/features/finance/logic";
import {
  getBudgetsForMonth,
  listCalendarItems as listBillCalendarItems,
  listDailyExpenses,
  listTodoItems as listBillTodoItems,
} from "@/features/finance/queries";
import { getSummary as getMealsSummary } from "@/features/meals/queries";
import { listTodosByDate } from "@/features/todo/queries";
import type { CalendarItem, TodoItem } from "@/lib/aggregate-types";
import { requireUser } from "@/lib/auth";
import { DEFAULT_TIMEZONE, startOfWeek, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="DashboardSkeleton mx-auto flex w-full max-w-[1120px] flex-col gap-4"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-8 w-64 max-w-full rounded-md" />
          <Skeleton className="h-4 w-48 max-w-full rounded-md" />
          <div aria-hidden="true" className="mt-1 h-9" />
        </div>
        <Skeleton className="aspect-[3/1] w-full rounded-card md:w-60" />
      </div>
    </div>
  );
}

async function DaySummaryLine({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const [todosRes, billTodosRes, eventsRes, mealsRes] = await Promise.all([
    listTodosByDate(userId, today).catch(() => []),
    listBillTodoItems(userId, today).catch(() => [] as TodoItem[]),
    listEventsInRange(userId, today, today).catch(() => []),
    getMealsSummary(userId, today).catch(() => null),
  ]);

  const todoTotal = todosRes.length + billTodosRes.length;
  const todoDone =
    todosRes.filter((item) => item.done).length +
    billTodosRes.filter((item) => item.done).length;
  const eventsGrouped = groupEventsByDate(eventsRes, today, today);
  const eventCount = eventsGrouped[today]?.length ?? 0;

  const line = formatDaySummary({
    todoDone,
    todoTotal,
    eventCount,
    dinnerRoomName: mealsRes?.roomName ?? null,
    dinnerDishes: mealsRes?.dinnerDishes ?? [],
  });

  if (!line) return null;
  return <p className="tabular-nums">{line}</p>;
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

async function DashboardViewsSection({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const month = today.slice(0, 7);
  const { from: monthFrom } = monthRange(month);
  const weekFrom = startOfWeek(today);
  const rangeFrom = weekFrom < monthFrom ? weekFrom : monthFrom;

  const [dailyResult, budgets] = await Promise.all([
    listDailyExpenses(userId, { from: rangeFrom, to: today }).catch(() => ({
      days: [],
      hasAnyTransaction: false,
    })),
    getBudgetsForMonth(userId, month).catch(() => ({
      total: null,
      categories: [],
    })),
  ]);

  const hasBudgetRow =
    dailyResult.hasAnyTransaction || (budgets.total?.limitVnd ?? null) !== null;

  return (
    <DashboardViews
      hasBudgetRow={hasBudgetRow}
      budgetSlot={
        hasBudgetRow ? (
          <BudgetRowSection userId={userId} today={today} />
        ) : undefined
      }
      calendarSlot={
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
            <CalendarMonthSection userId={userId} today={today} />
          </Suspense>
        </DashboardBlockBoundary>
      }
      todoSlot={
        <DashboardBlockBoundary
          blockLabel={t("dashboard.todo.title")}
          heading={t("dashboard.todo.title")}
        >
          <Suspense
            fallback={
              <DashboardBlockSkeleton blockLabel={t("dashboard.todo.title")} />
            }
          >
            <TodoTodaySection userId={userId} today={today} />
          </Suspense>
        </DashboardBlockBoundary>
      }
      dinnerSlot={
        <DashboardBlockBoundary blockLabel={t("dashboard.dinner.title")}>
          <Suspense fallback={null}>
            <DinnerCard userId={userId} today={today} />
          </Suspense>
        </DashboardBlockBoundary>
      }
    />
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const now = new Date();
  const today = toLocalDate(now, DEFAULT_TIMEZONE);
  const hour = localHour(now, DEFAULT_TIMEZONE);

  const hasData = await hasAnyUserData(user.id).catch(() => true);

  if (!hasData) {
    return (
      <div className="DashboardPage mx-auto flex w-full max-w-[1120px] flex-col gap-4">
        <DashboardGreeting name={user.name} hour={hour} today={today} />
        <UserGuide />
      </div>
    );
  }

  return (
    <div className="DashboardPage mx-auto flex w-full max-w-[1120px] flex-col gap-4">
      <DashboardGreeting
        name={user.name}
        hour={hour}
        today={today}
        summarySlot={
          <Suspense fallback={null}>
            <DaySummaryLine userId={user.id} today={today} />
          </Suspense>
        }
      />

      <SummaryCards userId={user.id} today={today} />

      <Suspense
        fallback={
          <DashboardBlockSkeleton
            blockLabel={t("dashboard.todo.title")}
            heightClass="h-60"
          />
        }
      >
        <DashboardViewsSection userId={user.id} today={today} />
      </Suspense>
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
