"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { SpendSeries } from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function SpendChartCanvas({ series }: { series: SpendSeries }) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );
  const [animatedOnce, setAnimatedOnce] = useState(false);

  const strokeColor = series.overLimit ? "var(--danger)" : "var(--accent)";
  const config: ChartConfig = {
    cumulativeVnd: {
      label: t("dashboard.budgetRow.seriesLabel"),
      color: strokeColor,
    },
  };

  const maxVal = Math.max(series.limitVnd ?? 0, series.totalVnd, 1);
  const yMax = Math.ceil(maxVal * 1.12);

  const monthTicks =
    series.period === "month"
      ? ["1", "8", "15", "23", String(series.points.length)]
      : undefined;

  return (
    <ChartContainer
      config={config}
      className="h-[180px] w-full aspect-auto md:h-[220px]"
    >
      <AreaChart
        data={series.points}
        margin={{ top: 10, right: 8, left: 8, bottom: 0 }}
      >
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          ticks={monthTicks}
          interval={series.period === "week" ? 0 : "preserveStartEnd"}
          tick={{ fill: "var(--ink-secondary)", fontSize: 13 }}
        />
        <YAxis hide domain={[0, yMax]} />
        <ChartTooltip
          cursor={{ stroke: "var(--border-field)", strokeDasharray: "4 4" }}
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_label, payload) => {
                const first = payload?.[0]?.payload as
                  | { date?: string; label?: string }
                  | undefined;
                if (!first?.date) return "";
                const [y, m, d] = first.date.split("-");
                return `${d}/${m}/${y}`;
              }}
              formatter={(value) => {
                const num = typeof value === "number" ? value : Number(value);
                return (
                  <span className="font-semibold text-ink-primary tabular-nums">
                    {formatVnd(Number.isFinite(num) ? num : 0)}
                  </span>
                );
              }}
            />
          }
        />
        {series.limitVnd !== null ? (
          <ReferenceLine
            y={series.limitVnd}
            stroke="var(--border-field)"
            strokeWidth={2}
            strokeDasharray="6 6"
          />
        ) : null}
        <Area
          type="linear"
          dataKey="cumulativeVnd"
          stroke={strokeColor}
          strokeWidth={3}
          fill={strokeColor}
          fillOpacity={0.12}
          connectNulls={false}
          isAnimationActive={!reducedMotion && !animatedOnce}
          animationDuration={250}
          animationEasing="ease-out"
          onAnimationEnd={() => setAnimatedOnce(true)}
          dot={false}
          activeDot={{ r: 4, fill: strokeColor, strokeWidth: 0 }}
        />
      </AreaChart>
    </ChartContainer>
  );
}
