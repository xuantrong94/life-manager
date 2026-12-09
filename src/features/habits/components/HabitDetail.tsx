"use client";

import { type ReactNode, useState } from "react";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  describeHabitTarget,
  describePeriodProgress,
  type HabitDetailData,
  type HabitRow,
} from "@/features/habits/logic";
import type { HabitTab } from "@/features/habits/schema";
import { CARD_COLORS } from "@/lib/card-colors";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { HabitBackLink } from "./HabitBackLink";
import { HabitHeatmap } from "./HabitHeatmap";
import { HABIT_ICON_COMPONENTS, HabitSheet } from "./HabitSheet";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type Props = {
  detail: HabitDetailData;
  /** Thói quen hiện có để sheet Sửa báo trùng tên. */
  habits: HabitRow[];
  from: HabitTab;
  /** Thẻ Bài tập, chỉ có ở mẫu Học tập; nằm dưới hai ô chuỗi, trên biểu đồ. */
  itemsSlot?: ReactNode;
};

const SURFACE = "rounded-card border border-hairline bg-surface-base p-3.5";

/** Trang chi tiết một Thói quen: tiến độ Kỳ hiện tại, hai chuỗi và biểu đồ 12 tuần. */
export function HabitDetail({ detail, habits, from, itemsSlot }: Props) {
  const { habit, total } = detail;
  const [editOpen, setEditOpen] = useState(false);
  const Icon = HABIT_ICON_COMPONENTS[habit.icon];
  const periodName = t(`habits.periodNames.${habit.period}` as const);

  return (
    <div className="HabitDetail mx-auto flex w-full max-w-[640px] flex-col gap-2.5">
      <HabitBackLink tab={from} />
      {/* Chữ phóng to thì khối tên xuống dưới biểu tượng thay vì bị ép hẹp. */}
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={cn(
            "grid size-control shrink-0 place-items-center rounded-full text-ink-primary",
            CARD_COLORS[habit.color],
          )}
        >
          <Icon aria-hidden="true" className="size-[22px]" strokeWidth={1.75} />
        </span>
        <div className="min-w-[8rem] flex-1">
          <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] wrap-anywhere text-ink-primary">
            {habit.name}
          </h1>
          <p className="text-[0.8125rem] break-words text-ink-secondary">
            {describeHabitTarget(habit)}
          </p>
          <FeedbackSlot className="mt-1" />
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        requiresOnline
        aria-label={t("habits.editAction")}
        onClick={() => setEditOpen(true)}
        className="min-h-control cursor-pointer self-start px-4 text-[0.9375rem] font-normal"
      >
        {t("habits.detail.edit")}
      </Button>

      <section className={cn(SURFACE, "flex flex-col gap-2.5")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-ink-primary">
            {t(`habits.detail.periodTitle.${habit.period}` as const)}
          </h2>
          {total >= habit.targetValue ? (
            <Badge>{t("habits.today.reached")}</Badge>
          ) : null}
        </div>
        {/* Vượt mục tiêu vẫn giữ màu thẻ: vạch dừng ở 100%, nhãn ghi số thật. */}
        <ProgressBar
          value={Math.min(total, habit.targetValue)}
          max={habit.targetValue}
          label={describePeriodProgress(habit, total)}
          tone={habit.color}
        />
      </section>

      <dl className="flex flex-wrap gap-2.5">
        {(["currentStreak", "longestStreak"] as const).map((key) => (
          <div key={key} className={cn(SURFACE, "min-w-[9rem] flex-1")}>
            <dt className="text-[0.8125rem] text-ink-secondary">
              {t(`habits.detail.${key}` as const)}
            </dt>
            <dd className="text-[1.625rem] leading-[1.4] font-semibold break-words text-ink-primary tabular-nums">
              {t("habits.detail.streakValue")
                .replace("{n}", detail[key].toLocaleString("vi-VN"))
                .replace("{period}", periodName)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-[0.8125rem] text-ink-secondary">
        {t("habits.detail.streakHint").replace("{period}", periodName)}
      </p>

      {itemsSlot}

      <HabitHeatmap habit={habit} heatmap={detail.heatmap} />

      <HabitSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        habit={habit}
        existing={habits}
      />
    </div>
  );
}
