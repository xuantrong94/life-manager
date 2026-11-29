"use client";

import { Plus, Sprout } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { describeHabitTarget, type HabitRow } from "@/features/habits/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { CARD_COLORS } from "@/lib/card-colors";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { HABIT_ICON_COMPONENTS, HabitSheet } from "./HabitSheet";
import { HabitTabs } from "./HabitTabs";

type Props = { habits: HabitRow[] };

/** Tab Danh sách của trang Thói quen: tiêu đề, danh sách thẻ (chạm để sửa), trạng thái rỗng (Story 4.1, FR-26). */
export function HabitList({ habits }: Props) {
  const [adding, setAdding] = useState(false);
  // Giữ Thói quen đang sửa cả khi đã đóng, để nội dung sheet không đổi trong lúc trượt xuống.
  const [editing, setEditing] = useState<HabitRow | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const addButton = (
    <Button
      type="button"
      requiresOnline
      onClick={() => setAdding(true)}
      // Chữ phóng to thì đệm ngang của nút co lại để nhãn một dòng không làm tràn trang; ở 100% giữ 24px.
      className="cursor-pointer px-[clamp(0.375rem,calc(40px-1rem),1.5rem)]"
    >
      <Plus aria-hidden="true" strokeWidth={2} />
      <span>{t("habits.addButton")}</span>
    </Button>
  );

  return (
    <div className="HabitList mx-auto w-full max-w-[640px]">
      <div className="mb-3 flex min-h-12 flex-wrap items-center justify-between gap-2">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("habits.title")}
        </h1>
        {habits.length > 0 ? addButton : null}
      </div>
      <HabitTabs activeTab="list" />

      {habits.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title={t("habits.emptyTitle")}
          message={t("habits.emptyMessage")}
          titleAs="h2"
          action={addButton}
        />
      ) : (
        <ul className="flex flex-col gap-2.5">
          {habits.map((habit) => {
            const Icon = HABIT_ICON_COMPONENTS[habit.icon];
            return (
              <li key={habit.id}>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(habit);
                    setEditOpen(true);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer flex-wrap items-center gap-3 rounded-card border border-hairline bg-surface-base p-3.5 text-left hover:bg-surface-subtle",
                    FOCUS_RING_OFFSET,
                  )}
                >
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-full text-ink-primary",
                      CARD_COLORS[habit.color],
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className="size-[22px]"
                      strokeWidth={1.75}
                    />
                  </span>
                  {/* Chữ phóng to thì nhãn kiểu xuống hàng thay vì ép tên và dòng mục tiêu. */}
                  <span className="min-w-[8rem] flex-1">
                    <span className="block font-semibold break-words text-ink-primary">
                      {habit.name}
                    </span>
                    <span className="block text-[0.8125rem] break-words text-ink-secondary">
                      {describeHabitTarget(habit)}
                    </span>
                  </span>
                  <Badge>{t(`habits.kinds.${habit.kind}` as const)}</Badge>
                  <span className="sr-only">{t("habits.editAction")}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <HabitSheet open={adding} onOpenChange={setAdding} existing={habits} />
      <HabitSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        habit={editing}
        existing={habits}
      />
    </div>
  );
}
