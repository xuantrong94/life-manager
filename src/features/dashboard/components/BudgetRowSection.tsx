import { Suspense } from "react";
import { buildSpendSeries, monthRange } from "@/features/finance/logic";
import {
  getBudgetsForMonth,
  listDailyExpenses,
} from "@/features/finance/queries";
import { startOfWeek } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { BudgetGauge } from "./BudgetGauge";
import {
  DashboardBlockBoundary,
  DashboardBlockSkeleton,
} from "./DashboardBlockError";
import { SpendChart } from "./SpendChart";

async function BudgetRowContent({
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
    listDailyExpenses(userId, { from: rangeFrom, to: today }),
    getBudgetsForMonth(userId, month),
  ]);

  const monthlyBudgetVnd = budgets.total?.limitVnd ?? null;
  if (!dailyResult.hasAnyTransaction && monthlyBudgetVnd === null) {
    return null;
  }

  const weekSeries = buildSpendSeries(
    dailyResult.days,
    today,
    "week",
    monthlyBudgetVnd,
  );
  const monthSeries = buildSpendSeries(
    dailyResult.days,
    today,
    "month",
    monthlyBudgetVnd,
  );

  return (
    <div className="BudgetRowSection grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="order-2 min-w-0 md:order-1">
        <DashboardBlockBoundary
          blockLabel={t("dashboard.budgetRow.chartTitle")}
          heading={t("dashboard.budgetRow.chartTitle")}
        >
          <SpendChart weekSeries={weekSeries} monthSeries={monthSeries} />
        </DashboardBlockBoundary>
      </div>

      <div className="order-1 min-w-0 md:order-2">
        <DashboardBlockBoundary
          blockLabel={t("dashboard.budgetRow.gaugeTitle")}
          heading={t("dashboard.budgetRow.gaugeTitle")}
        >
          <BudgetGauge
            budgetLimitVnd={monthlyBudgetVnd}
            spentVnd={monthSeries.totalVnd}
          />
        </DashboardBlockBoundary>
      </div>
    </div>
  );
}

function BudgetRowSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
      <DashboardBlockSkeleton
        blockLabel={t("dashboard.budgetRow.chartTitle")}
        heightClass="h-[220px]"
      />
      <DashboardBlockSkeleton
        blockLabel={t("dashboard.budgetRow.gaugeTitle")}
        heightClass="h-[220px]"
      />
    </div>
  );
}

/** Hàng biểu đồ chi cộng dồn (8/12) và đồng hồ ngân sách tháng (4/12) trên Dashboard; ẩn cả hàng khi trống hẳn. */
export function BudgetRowSection({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  return (
    <DashboardBlockBoundary
      blockLabel={t("dashboard.budgetRow.chartTitle")}
      heading={t("dashboard.budgetRow.chartTitle")}
    >
      <Suspense fallback={<BudgetRowSkeleton />}>
        <BudgetRowContent userId={userId} today={today} />
      </Suspense>
    </DashboardBlockBoundary>
  );
}
