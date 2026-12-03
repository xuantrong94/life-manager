import type { CSSProperties } from "react";
import Link from "next/link";
import { budgetStatus } from "@/features/finance/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";

type Props = {
  budgetLimitVnd: number | null;
  spentVnd: number;
};

/** Đồng hồ bán nguyệt ngân sách tháng: 2 mức (Trong hạn mức / Vượt ngân sách) hoặc lời mời đặt ngân sách. */
export function BudgetGauge({ budgetLimitVnd, spentVnd }: Props) {
  if (budgetLimitVnd === null || budgetLimitVnd <= 0) {
    return (
      <section className="BudgetGauge flex min-w-0 flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-ink-primary">
            {t("dashboard.budgetRow.gaugeTitle")}
          </h2>
        </div>
        <div className="flex min-h-[180px] flex-1 flex-col items-center justify-center gap-2 text-center">
          <p className="text-sm text-ink-primary">
            {t("dashboard.budgetRow.noBudget")}
          </p>
          <Link
            href="/finance?tab=budgets"
            className={cn(
              "inline-flex min-h-control items-center gap-1 rounded-pill px-3 text-sm font-semibold text-accent hover:underline",
              FOCUS_RING_OFFSET,
            )}
          >
            <span>{t("dashboard.budgetRow.setBudget")}</span>
            <span aria-hidden="true" className="text-base leading-none">
              ›
            </span>
          </Link>
        </div>
      </section>
    );
  }

  const status = budgetStatus(spentVnd, budgetLimitVnd);
  const strokeColor = status.over ? "var(--danger)" : "var(--accent)";
  const dashPercent = Math.min(status.percent, 100);

  return (
    <section className="BudgetGauge motion-fade-in flex min-w-0 flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink-primary">
          {t("dashboard.budgetRow.gaugeTitle")}
        </h2>
        <span className="text-meta font-semibold text-ink-primary">
          {status.over
            ? t("dashboard.budgetRow.overBudget")
            : t("dashboard.budgetRow.withinBudget")}
        </span>
      </div>

      <svg
        className="mx-auto w-full max-w-[240px]"
        viewBox="0 0 200 118"
        role="img"
        aria-label={t("dashboard.budgetRow.usedAria").replace(
          "{percent}",
          String(status.percent),
        )}
      >
        <path
          d="M16 104a84 84 0 0 1 168 0"
          fill="none"
          stroke="var(--border-hairline)"
          strokeWidth={16}
          strokeLinecap="round"
          pathLength={100}
        />
        {status.percent > 0 ? (
          <path
            d="M16 104a84 84 0 0 1 168 0"
            fill="none"
            stroke={strokeColor}
            strokeWidth={16}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${dashPercent} 100`}
            className="motion-gauge-arc"
            style={{ "--gauge-len": dashPercent } as CSSProperties}
          />
        ) : null}
        <text
          x={100}
          y={90}
          textAnchor="middle"
          className="fill-ink-primary text-[28px] font-bold tabular-nums"
        >
          {status.percent}%
        </text>
        <text
          x={100}
          y={108}
          textAnchor="middle"
          className="fill-ink-secondary text-[13px]"
        >
          {t("dashboard.budgetRow.used")}
        </text>
      </svg>

      <dl className="mt-auto border-t border-hairline pt-2.5 text-sm">
        <div className="flex flex-wrap justify-between gap-2 py-0.5">
          <dt className="text-ink-secondary">
            {t("dashboard.budgetRow.limitLabel")}
          </dt>
          <dd className="font-semibold text-ink-primary tabular-nums">
            {formatVnd(budgetLimitVnd)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2 py-0.5">
          <dt className="text-ink-secondary">
            {t("dashboard.budgetRow.spentLabel")}
          </dt>
          <dd className="font-semibold text-ink-primary tabular-nums">
            {formatVnd(spentVnd)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2 py-0.5">
          <dt className="text-ink-secondary">
            {status.over
              ? t("dashboard.budgetRow.overLabel")
              : t("dashboard.budgetRow.remainingLabel")}
          </dt>
          <dd className="font-semibold text-ink-primary tabular-nums">
            {formatVnd(status.over ? status.overBy : status.remaining)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
