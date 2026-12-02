import {
  BookOpen,
  GraduationCap,
  ListChecks,
  Wallet,
} from "lucide-react";
import { Suspense } from "react";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { StaggerItem } from "@/components/shared/StaggerItem";
import { countDueBills } from "@/features/finance/logic";
import {
  getSummary as getFinanceSummary,
  listBills,
  listTodoItems as listBillTodoItems,
} from "@/features/finance/queries";
import { describePeriodProgress } from "@/features/habits/logic";
import { getSummary as getHabitsSummary } from "@/features/habits/queries";
import { listTodosByDate } from "@/features/todo/queries";
import type { TodoItem } from "@/lib/aggregate-types";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";
import { DashboardBlockBoundary } from "./DashboardBlockError";

function CardSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex min-h-[136px] flex-col gap-2 rounded-card border border-hairline bg-surface-subtle p-3 md:p-4"
    >
      <span className="sr-only">
        {t("dashboard.loadingBlock").replace("{block}", label)}
      </span>
      <Skeleton className="h-4 w-24 rounded-md" />
      <Skeleton className="h-6 w-32 rounded-md" />
      <Skeleton className="mt-auto h-1.5 w-full rounded-full" />
    </div>
  );
}

async function FinanceSummaryCard({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const data = await getFinanceSummary(userId, today);
  if (!data) return null;

  const hasBudget = data.budgetLimitVnd !== null && data.budgetLimitVnd > 0;
  let progress: { value: number; max: number; label: string } | undefined;
  let details: string[] | undefined;

  if (hasBudget && data.budgetLimitVnd !== null) {
    const diff = data.budgetLimitVnd - data.expenseVnd;
    const label =
      diff >= 0
        ? t("dashboard.cards.finance.remainingLine").replace(
            "{amount}",
            formatVnd(diff),
          )
        : t("dashboard.cards.finance.overLine").replace(
            "{amount}",
            formatVnd(-diff),
          );
    progress = {
      value: data.expenseVnd,
      max: data.budgetLimitVnd,
      label,
    };
  } else {
    details = [t("dashboard.cards.finance.monthExpenseTagline")];
  }

  return (
    <StaggerItem index={0}>
      <Card
        area="green"
        icon={Wallet}
        title={t("dashboard.cards.finance.monthTitle")}
        value={formatVnd(data.expenseVnd)}
        progress={progress}
        details={details}
        href="/finance"
      />
    </StaggerItem>
  );
}

async function TodoSummaryCard({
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

  const total = todos.length + billItems.length;
  if (total === 0) return null;

  const done =
    todos.filter((item) => item.done).length +
    billItems.filter((item) => item.done).length;
  const remaining = total - done;
  const progressLabel =
    remaining > 0
      ? t("dashboard.cards.todo.remainingLine").replace(
          "{n}",
          String(remaining),
        )
      : t("dashboard.cards.todo.allDoneLine");

  return (
    <StaggerItem index={1}>
      <Card
        area="blue"
        icon={ListChecks}
        title={t("dashboard.cards.todo.title")}
        value={t("dashboard.cards.todo.value")
          .replace("{done}", String(done))
          .replace("{total}", String(total))}
        progress={{
          value: done,
          max: total,
          label: progressLabel,
        }}
        href="/todo"
      />
    </StaggerItem>
  );
}

async function StudySummaryCard({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const summary = await getHabitsSummary(userId, today);
  const study = summary?.study ?? null;
  if (!study) return null;

  const when = t(`habits.today.when.${study.period}` as const);
  const fullLabel = describePeriodProgress(study, study.total);
  const valueOnly = fullLabel.endsWith(` ${when}`)
    ? fullLabel.slice(0, -(when.length + 1))
    : fullLabel;
  const subline = t("dashboard.cards.habits.studyTagline")
    .replace("{name}", study.name)
    .replace("{when}", when);

  return (
    <StaggerItem index={2}>
      <Card
        area="purple"
        icon={GraduationCap}
        title={t("dashboard.cards.habits.studyTitle")}
        value={valueOnly}
        progress={
          study.targetValue > 0
            ? {
                value: study.total,
                max: study.targetValue,
                label: subline,
              }
            : undefined
        }
        details={study.targetValue <= 0 ? [subline] : undefined}
        href={`/habits/${study.habitId}`}
      />
    </StaggerItem>
  );
}

async function ReadingRemindersCard({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const [habitsSummary, bills] = await Promise.all([
    getHabitsSummary(userId, today),
    listBills(userId),
  ]);
  const reading = habitsSummary?.reading ?? null;
  const dueCount = countDueBills(bills, today, 7);

  if (!reading && dueCount === 0) return null;

  const reminderLine =
    dueCount > 0
      ? t("dashboard.cards.reading.dueBillsLine").replace(
          "{n}",
          String(dueCount),
        )
      : t("dashboard.cards.reading.noDueBillsLine");

  if (!reading) {
    return (
      <StaggerItem index={3}>
        <Card
          area="orange"
          icon={BookOpen}
          title={t("dashboard.cards.reading.title")}
          details={[reminderLine]}
          href="/finance?tab=bills"
        />
      </StaggerItem>
    );
  }

  const when = t(`habits.today.when.${reading.period}` as const);
  const fullLabel = describePeriodProgress(reading, reading.total);
  const valueOnly = fullLabel.endsWith(` ${when}`)
    ? fullLabel.slice(0, -(when.length + 1))
    : fullLabel;

  return (
    <StaggerItem index={3}>
      <Card
        area="orange"
        icon={BookOpen}
        title={t("dashboard.cards.reading.title")}
        value={valueOnly}
        progress={
          reading.targetValue > 0
            ? {
                value: reading.total,
                max: reading.targetValue,
                label: reminderLine,
              }
            : undefined
        }
        details={reading.targetValue <= 0 ? [reminderLine] : undefined}
        href={`/habits/${reading.habitId}`}
      />
    </StaggerItem>
  );
}

/** Bốn thẻ chỉ số pastel (Thu chi, Việc hôm nay, Học tập, Đọc sách & Nhắc); thẻ rỗng ẩn sau khi tải xong. */
export function SummaryCards({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  return (
    <section
      aria-label={t("dashboard.sections.summary")}
      className="SummaryCards grid grid-cols-2 gap-3 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] lg:gap-4 empty:hidden"
    >
      <DashboardBlockBoundary
        blockLabel={t("dashboard.cards.finance.monthTitle")}
      >
        <Suspense
          fallback={
            <CardSkeleton label={t("dashboard.cards.finance.monthTitle")} />
          }
        >
          <FinanceSummaryCard userId={userId} today={today} />
        </Suspense>
      </DashboardBlockBoundary>

      <DashboardBlockBoundary blockLabel={t("dashboard.cards.todo.title")}>
        <Suspense
          fallback={<CardSkeleton label={t("dashboard.cards.todo.title")} />}
        >
          <TodoSummaryCard userId={userId} today={today} />
        </Suspense>
      </DashboardBlockBoundary>

      <DashboardBlockBoundary
        blockLabel={t("dashboard.cards.habits.studyTitle")}
      >
        <Suspense
          fallback={
            <CardSkeleton label={t("dashboard.cards.habits.studyTitle")} />
          }
        >
          <StudySummaryCard userId={userId} today={today} />
        </Suspense>
      </DashboardBlockBoundary>

      <DashboardBlockBoundary blockLabel={t("dashboard.cards.reading.title")}>
        <Suspense
          fallback={
            <CardSkeleton label={t("dashboard.cards.reading.title")} />
          }
        >
          <ReadingRemindersCard userId={userId} today={today} />
        </Suspense>
      </DashboardBlockBoundary>
    </section>
  );
}
