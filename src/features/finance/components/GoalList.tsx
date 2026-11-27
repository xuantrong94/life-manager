"use client";

import {
  EllipsisVertical,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useOnline,
  useRequireOnline,
} from "@/components/shared/OnlineProvider";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createGoalAction, deleteGoalAction } from "@/features/finance/actions";
import {
  describeGoal,
  goalStatus,
  groupGoals,
  type SavingsGoalRow,
} from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";
import { GoalContributeSheet } from "./GoalContributeSheet";
import { GoalSheet } from "./GoalSheet";

type Props = {
  goals: SavingsGoalRow[];
  today: string;
};

function GoalItemMenu({
  goal,
  onEdit,
}: {
  goal: SavingsGoalRow;
  onEdit: (target: SavingsGoalRow) => void;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  function handleDelete() {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await deleteGoalAction({ id: goal.id });
      if (!res.ok) {
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }
      router.refresh();
      notifyUndo(t("finance.savings.toasts.deleted"), () => {
        if (!navigator.onLine) {
          notifyOffline();
          return;
        }
        startTransition(async () => {
          const restored = await createGoalAction({
            name: res.data.name,
            targetVnd: res.data.targetVnd,
            currentVnd: res.data.currentVnd,
            deadline: res.data.deadline,
          });
          if (!restored.ok) {
            notifyError(
              restored.error.message || t("finance.toasts.restoreFailed"),
            );
            return;
          }
          router.refresh();
        });
      });
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("finance.menu.optionsFor").replace("{name}", goal.name)}
          data-goal-menu={goal.id}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
        >
          <EllipsisVertical
            aria-hidden="true"
            className="size-5"
            strokeWidth={1.75}
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onEdit(goal)}>
          <Pencil
            aria-hidden="true"
            className="size-[18px] text-ink-secondary"
            strokeWidth={1.75}
          />
          <span>{t("finance.savings.editAction")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="danger"
          aria-disabled={blocked || undefined}
          onSelect={(e) => {
            if (blocked) {
              e.preventDefault();
              notifyOffline();
              return;
            }
            handleDelete();
          }}
        >
          <Trash2
            aria-hidden="true"
            className="size-[18px]"
            strokeWidth={1.75}
          />
          <span>{t("finance.savings.deleteAction")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function GoalGroupRows({
  items,
  today,
  onContribute,
  onEdit,
}: {
  items: SavingsGoalRow[];
  today: string;
  onContribute: (target: SavingsGoalRow) => void;
  onEdit: (target: SavingsGoalRow) => void;
}) {
  const { blocked, guard } = useRequireOnline();

  return (
    <ul className="GoalGroupRows overflow-hidden rounded-card border border-hairline">
      {items.map((goal) => {
        const desc = describeGoal(goal, today);
        const contributeLabel = t("finance.savings.contributeFor").replace(
          "{name}",
          goal.name,
        );
        // ProgressBar chuyển màu danger khi value > max; với mục tiêu tiết kiệm khi vượt đích (currentVnd > targetVnd)
        // thanh vẫn ở 100% sắc accent bình thường nên kẹp value truyền vào ProgressBar = min(currentVnd, targetVnd).
        const progressValue = desc.achieved
          ? goal.targetVnd
          : Math.floor((goal.targetVnd * desc.percent) / 100);

        return (
          <li
            key={goal.id}
            data-goal-row={goal.id}
            aria-label={desc.ariaLabel}
            className="border-t border-hairline p-3.5 first:border-t-0"
          >
            {/* Dòng tiêu đề + menu ⋯ */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(goal)}
                className="min-w-0 flex-1 cursor-pointer rounded-control py-1 text-left text-base font-semibold text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="block truncate">{goal.name}</span>
              </button>
              <GoalItemMenu goal={goal} onEdit={onEdit} />
            </div>

            {/* Nhãn tiến độ "Đã tích 6,2tr / 20tr" + phần trăm hoặc "Đã đạt mục tiêu" */}
            <div className="mt-1.5 mb-1.5 flex items-center justify-between gap-2 text-sm tabular-nums">
              <span className="text-ink-primary">
                <span aria-hidden="true">{desc.savedShortText}</span>
                <span className="sr-only">{desc.savedFullText}</span>
              </span>
              <span
                data-goal-badge={desc.achieved ? "achieved" : "percent"}
                className={
                  desc.achieved
                    ? "font-semibold text-accent"
                    : "font-normal text-ink-primary"
                }
              >
                {desc.rightBadgeText}
              </span>
            </div>

            {/* Thanh tiến độ có nhãn chữ (ẩn phần lặp nhãn dưới thanh bằng sr-only hoặc hiển thị nhãn) */}
            <div data-goal-progress={goal.id}>
              <ProgressBar
                value={progressValue}
                max={goal.targetVnd}
                label={`${desc.savedShortText} · ${desc.rightBadgeText}`}
              />
            </div>

            {/* Nhãn hạn (chỉ hiện khi chưa đạt và có deadline) */}
            {desc.deadlineText ? (
              <p
                data-goal-deadline={desc.overdue ? "overdue" : "upcoming"}
                className={`mt-1.5 text-[0.8125rem] ${
                  desc.overdue
                    ? "font-semibold text-danger"
                    : "font-normal text-ink-secondary"
                }`}
              >
                {desc.deadlineText}
              </p>
            ) : null}

            {/* Nút Góp thêm */}
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                aria-label={contributeLabel}
                aria-disabled={blocked || undefined}
                data-goal-contribute-btn={goal.id}
                onClick={guard(() => onContribute(goal))}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-pill border border-accent bg-surface-base px-4 text-[0.9375rem] font-semibold whitespace-nowrap text-ink-primary outline-none hover:bg-card-green focus-visible:ring-2 focus-visible:ring-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-70"
              >
                <Plus
                  aria-hidden="true"
                  className="size-[18px] text-accent"
                  strokeWidth={2}
                />
                <span>{t("finance.savings.contributeButton")}</span>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Danh sách Mục tiêu tiết kiệm trên `/finance?tab=savings` (Story 3.7, FR-24):
 * - Chia thành 2 nhóm `Đang thực hiện` (`active`: hạn gần nhất trước, không hạn ở cuối) và `Đã đạt` (`achieved`: `currentVnd >= targetVnd`, theo tên); nhóm trống không hiện tiêu đề.
 * - Mỗi mục tiêu hiển thị tên, nhãn `"Đã tích X / Y"`, phần trăm làm tròn xuống (hoặc `"Đã đạt mục tiêu"` khi đạt),
 *   thanh `ProgressBar` có nhãn chữ, nhãn hạn (`"Còn n ngày"`, `"Hạn hôm nay"`, `"Quá hạn n ngày"` kèm màu `danger`),
 *   nút `"Góp thêm"` (cao ≥ 44px, `aria-label="Góp thêm cho {name}"`) và menu `⋯` (`Sửa mục tiêu` / `Xóa mục tiêu` kèm Hoàn tác 6 giây).
 * - Khi chưa có mục tiêu nào, hiện `EmptyState` `"Chưa có mục tiêu tiết kiệm nào"` với nút `"Thêm mục tiêu"`.
 */
export function GoalList({ goals, today }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<SavingsGoalRow | null>(null);
  const [contributing, setContributing] = useState<SavingsGoalRow | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const grouped = groupGoals(goals, today);
  const hasAnyGoal = goals.length > 0;

  function handleContributed(updated: SavingsGoalRow, addedAmountVnd: number) {
    const st = goalStatus(updated.currentVnd, updated.targetVnd);
    const msg = t("finance.savings.toasts.contributed")
      .replace("{amount}", formatVnd(addedAmountVnd))
      .replace("{name}", updated.name)
      .replace("{current}", formatVnd(updated.currentVnd))
      .replace("{percent}", String(st.percent));
    setLiveMessage(msg);
  }

  return (
    <div data-goal-list="" className="GoalList">
      <div aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {!hasAnyGoal ? (
        <EmptyState
          icon={PiggyBank}
          title={t("finance.savings.emptyTitle")}
          message={t("finance.savings.emptyMessage")}
          titleAs="h2"
          action={
            <Button
              type="button"
              requiresOnline
              data-goal-add-btn=""
              onClick={() => setAddOpen(true)}
              className="cursor-pointer"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("finance.savings.addButton")}</span>
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {/* Nhóm 1: Đang thực hiện */}
            {grouped.active.length > 0 ? (
              <section data-goal-group="active">
                <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                  <span>{t("finance.savings.groups.active")}</span>
                  <span className="font-normal text-ink-secondary">
                    · {grouped.active.length}
                  </span>
                </h2>
                <GoalGroupRows
                  items={grouped.active}
                  today={today}
                  onContribute={(target) => setContributing(target)}
                  onEdit={(target) => setEditing(target)}
                />
              </section>
            ) : null}

            {/* Nhóm 2: Đã đạt */}
            {grouped.achieved.length > 0 ? (
              <section data-goal-group="achieved">
                <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                  <span>{t("finance.savings.groups.achieved")}</span>
                  <span className="font-normal text-ink-secondary">
                    · {grouped.achieved.length}
                  </span>
                </h2>
                <GoalGroupRows
                  items={grouped.achieved}
                  today={today}
                  onContribute={(target) => setContributing(target)}
                  onEdit={(target) => setEditing(target)}
                />
              </section>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            requiresOnline
            data-goal-add-btn=""
            onClick={() => setAddOpen(true)}
            className="mt-4 h-12 w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
          >
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("finance.savings.addButton")}</span>
          </Button>
        </>
      )}

      <GoalSheet open={addOpen} onOpenChange={setAddOpen} />

      <GoalSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        editingGoal={editing}
      />

      <GoalContributeSheet
        open={Boolean(contributing)}
        onOpenChange={(next) => {
          if (!next) setContributing(null);
        }}
        goal={contributing}
        onContributed={handleContributed}
      />
    </div>
  );
}
