"use client";

import { CalendarDays, CalendarRange } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { SegmentedField } from "@/components/shared/Segmented";
import { Skeleton } from "@/components/shared/Skeleton";
import type { SpendPeriod, SpendSeries } from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";

const SpendChartCanvas = dynamic(() => import("./spend-chart-canvas"), {
  ssr: false,
  loading: () => (
    <Skeleton className="h-[180px] w-full rounded-xl md:h-[220px]" />
  ),
});

type Props = {
  weekSeries: SpendSeries;
  monthSeries: SpendSeries;
};

/** Biểu đồ tổng chi cộng dồn Tuần này / Tháng này so với hạn mức (tải lười Recharts, có bảng ẩn cho trình đọc màn hình). */
export function SpendChart({ weekSeries, monthSeries }: Props) {
  const [period, setPeriod] = useState<SpendPeriod>("week");
  const series = period === "week" ? weekSeries : monthSeries;

  const limitText =
    series.limitVnd !== null
      ? (period === "week"
          ? t("dashboard.budgetRow.weekLimit")
          : t("dashboard.budgetRow.monthLimit")
        ).replace("{amount}", formatVnd(series.limitVnd))
      : null;
  const spentText = t("dashboard.budgetRow.spent").replace(
    "{amount}",
    formatVnd(series.totalVnd),
  );

  const summaryAria = [
    limitText,
    spentText,
    series.overLimit ? t("dashboard.budgetRow.overLimit") : null,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <section
      className={
        series.hasExpense
          ? "SpendChart motion-fade-in flex min-w-0 flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4"
          : "SpendChart flex min-w-0 flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink-primary">
            {t("dashboard.budgetRow.chartTitle")}
          </h2>
          <p className="text-meta text-ink-secondary">
            {t("dashboard.budgetRow.chartSubtitle")}
          </p>
        </div>

        <div className="shrink-0">
          <SegmentedField
            label={t("dashboard.budgetRow.periodLabel")}
            value={period}
            onChange={setPeriod}
            className="[&>span]:sr-only"
            options={[
              {
                value: "week" as const,
                label: t("dashboard.budgetRow.week"),
                icon: <CalendarRange aria-hidden="true" strokeWidth={1.75} />,
              },
              {
                value: "month" as const,
                label: t("dashboard.budgetRow.month"),
                icon: <CalendarDays aria-hidden="true" strokeWidth={1.75} />,
              },
            ]}
          />
        </div>
      </div>

      {!series.hasExpense ? (
        <div className="flex min-h-[180px] items-center justify-center text-center text-sm text-ink-secondary md:min-h-[220px]">
          <p>{t("dashboard.budgetRow.noSpend")}</p>
        </div>
      ) : (
        <>
          <div role="img" aria-label={summaryAria}>
            <SpendChartCanvas series={series} />
          </div>

          <p className="text-meta text-ink-secondary tabular-nums">
            {limitText ? (
              <>
                <span aria-hidden="true">┄ </span>
                {limitText}
                {" · "}
              </>
            ) : null}
            {spentText}
            {series.overLimit ? (
              <>
                {" · "}
                <strong className="font-semibold text-ink-primary">
                  {t("dashboard.budgetRow.overLimit")}
                </strong>
              </>
            ) : null}
          </p>

          <table className="sr-only">
            <caption>{t("dashboard.budgetRow.tableCaption")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("dashboard.budgetRow.colDate")}</th>
                <th scope="col">{t("dashboard.budgetRow.colCumulative")}</th>
              </tr>
            </thead>
            <tbody>
              {series.points
                .filter((pt) => pt.cumulativeVnd !== null)
                .map((pt) => (
                  <tr key={pt.date}>
                    <td>{pt.date}</td>
                    <td>{formatVnd(pt.cumulativeVnd ?? 0)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
