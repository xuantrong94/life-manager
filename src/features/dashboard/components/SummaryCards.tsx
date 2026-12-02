import { GraduationCap, UtensilsCrossed, Wallet } from "lucide-react";
import { Suspense } from "react";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { getSummary as getFinanceSummary } from "@/features/finance/queries";
import { describePeriodProgress } from "@/features/habits/logic";
import { getSummary as getHabitsSummary } from "@/features/habits/queries";
import { getSummary as getMealsSummary } from "@/features/meals/queries";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";
import { DashboardBlockBoundary } from "./DashboardBlockError";

function CardSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex min-h-33 flex-col gap-2 rounded-card border border-hairline bg-surface-subtle p-4"
    >
      <span className="sr-only">
        {t("dashboard.loadingBlock").replace("{block}", label)}
      </span>
      <Skeleton className="h-5 w-24 rounded-md" />
      <Skeleton className="h-7 w-32 rounded-md" />
      <Skeleton className="mt-auto h-2 w-full rounded-full" />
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
  if (!data) {
    return (
      <Card
        area="blue"
        icon={Wallet}
        title={t("dashboard.cards.finance.title")}
        emptyActionLabel={t("dashboard.cards.finance.openAction")}
        href="/finance"
      />
    );
  }

  const tagline =
    data.budgetLimitVnd !== null
      ? t("dashboard.cards.finance.budgetTagline").replace(
          "{budget}",
          formatVnd(data.budgetLimitVnd),
        )
      : t("dashboard.cards.finance.monthExpenseTagline");

  const details =
    data.incomeVnd > 0
      ? [
          t("dashboard.cards.finance.incomeLine").replace(
            "{income}",
            formatVnd(data.incomeVnd),
          ),
        ]
      : undefined;

  return (
    <Card
      area="blue"
      icon={Wallet}
      title={t("dashboard.cards.finance.title")}
      tagline={tagline}
      value={formatVnd(data.expenseVnd)}
      progress={
        data.budgetLimitVnd && data.budgetLimitVnd > 0
          ? {
              value: data.expenseVnd,
              max: data.budgetLimitVnd,
              label: t("dashboard.cards.finance.progressLabel"),
            }
          : undefined
      }
      details={details}
      href="/finance"
    />
  );
}

async function HabitsSummaryCard({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const data = await getHabitsSummary(userId, today);
  if (!data) {
    return (
      <Card
        area="green"
        icon={GraduationCap}
        title={t("dashboard.cards.habits.title")}
        emptyActionLabel={t("dashboard.cards.habits.openAction")}
        href="/habits"
      />
    );
  }

  const when = t(`habits.today.when.${data.period}` as const);
  const fullLabel = describePeriodProgress(data, data.total);
  const valueOnly = fullLabel.endsWith(` ${when}`)
    ? fullLabel.slice(0, -(when.length + 1))
    : fullLabel;

  return (
    <Card
      area="green"
      icon={GraduationCap}
      title={t("dashboard.cards.habits.title")}
      tagline={t("dashboard.cards.habits.studyTagline")
        .replace("{name}", data.name)
        .replace("{when}", when)}
      value={valueOnly}
      progress={
        data.targetValue > 0
          ? {
              value: data.total,
              max: data.targetValue,
              label: t("dashboard.cards.habits.progressLabel"),
            }
          : undefined
      }
      href={`/habits/${data.habitId}`}
    />
  );
}

async function MealsSummaryCard({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const data = await getMealsSummary(userId, today);
  if (!data) {
    return (
      <Card
        area="orange"
        icon={UtensilsCrossed}
        title={t("dashboard.cards.meals.title")}
        emptyActionLabel={t("dashboard.cards.meals.openAction")}
        href="/meals"
      />
    );
  }

  const title = data.roomName
    ? t("dashboard.cards.meals.roomTitle").replace("{room}", data.roomName)
    : t("dashboard.cards.meals.title");

  const details: string[] = [];
  if (data.dinnerDishes.length > 0) {
    details.push(
      t("dashboard.cards.meals.dinnerLine").replace(
        "{dishes}",
        data.dinnerDishes.join(", "),
      ),
    );
  }
  if (data.shopping) {
    details.push(
      t("dashboard.cards.meals.shoppingLine")
        .replace("{bought}", String(data.shopping.boughtItems))
        .replace("{total}", String(data.shopping.totalItems)),
    );
  }

  const href =
    data.scope === "room" ? "/meals/plan?scope=room" : "/meals/plan";

  return (
    <Card
      area="orange"
      icon={UtensilsCrossed}
      title={title}
      details={details}
      href={href}
    />
  );
}

/** Ba thẻ tổng quan pastel (Thu chi, Thói quen Học tập, Thực đơn) gọi getSummary song song, mỗi thẻ bọc Suspense và khung lỗi riêng (FR-5). */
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
      className="SummaryCards grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3"
    >
      <DashboardBlockBoundary blockLabel={t("dashboard.cards.finance.title")}>
        <Suspense
          fallback={<CardSkeleton label={t("dashboard.cards.finance.title")} />}
        >
          <FinanceSummaryCard userId={userId} today={today} />
        </Suspense>
      </DashboardBlockBoundary>

      <DashboardBlockBoundary blockLabel={t("dashboard.cards.habits.title")}>
        <Suspense
          fallback={<CardSkeleton label={t("dashboard.cards.habits.title")} />}
        >
          <HabitsSummaryCard userId={userId} today={today} />
        </Suspense>
      </DashboardBlockBoundary>

      <DashboardBlockBoundary blockLabel={t("dashboard.cards.meals.title")}>
        <Suspense
          fallback={<CardSkeleton label={t("dashboard.cards.meals.title")} />}
        >
          <MealsSummaryCard userId={userId} today={today} />
        </Suspense>
      </DashboardBlockBoundary>
    </section>
  );
}
