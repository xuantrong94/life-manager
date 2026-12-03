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
import { StaggerItem } from "@/components/shared/StaggerItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { cn } from "@/lib/cn";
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
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("finance.menu.optionsFor").replace("{name}", goal.name)}
          data-goal-menu={goal.id}
          className="size-control shrink-0 cursor-pointer rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
        >
          <EllipsisVertical
            aria-hidden="true"
            className="size-5"
            strokeWidth={1.75}
          />
        </Button>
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
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <ul className="GoalGroupRows divide-y divide-hairline">
        {items.map((goal) => {
          const desc = describeGoal(goal, today);
          const contributeLabel = t("finance.savings.contributeFor").replace(
            "{name}",
            goal.name,
          );
          const progressValue = desc.achieved
            ? goal.targetVnd
            : Math.floor((goal.targetVnd * desc.percent) / 100);

          return (
            <li
              key={goal.id}
              data-goal-row={goal.id}
              aria-label={desc.ariaLabel}
              className="p-4"
            >
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onEdit(goal)}
                  className="h-auto min-h-control min-w-0 flex-1 cursor-pointer justify-start rounded-control px-1 py-1 text-left text-base font-semibold text-ink-primary hover:bg-surface-subtle"
                >
                  <span className="block truncate">{goal.name}</span>
                </Button>
                <GoalItemMenu goal={goal} onEdit={onEdit} />
              </div>

              <div className="mt-1.5 mb-1.5 flex items-center justify-between gap-2 text-sm tabular-nums">
                <span className="text-ink-primary">
                  <span aria-hidden="true">{desc.savedShortText}</span>
                  <span className="sr-only">{desc.savedFullText}</span>
                </span>
                <span
                  data-goal-badge={desc.achieved ? "achieved" : "percent"}
                  className={cn(
                    desc.achieved
                      ? "font-semibold text-accent"
                      : "font-normal text-ink-primary",
                  )}
                >
                  {desc.rightBadgeText}
                </span>
              </div>

              <div data-goal-progress={goal.id}>
                <ProgressBar
                  value={progressValue}
                  max={goal.targetVnd}
                  label={`${desc.savedShortText} · ${desc.rightBadgeText}`}
                />
              </div>

              {desc.deadlineText ? (
                <p
                  data-goal-deadline={desc.overdue ? "overdue" : "upcoming"}
                  className={cn(
                    "mt-1.5 text-[0.8125rem]",
                    desc.overdue
                      ? "font-semibold text-danger"
                      : "font-normal text-ink-secondary",
                  )}
                >
                  {desc.deadlineText}
                </p>
              ) : null}

              <div className="mt-2.5 flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  requiresOnline
                  aria-label={contributeLabel}
                  data-goal-contribute-btn={goal.id}
                  onClick={() => onContribute(goal)}
                  className="min-h-control cursor-pointer gap-1.5 rounded-pill border-accent bg-surface-base px-4 text-[0.9375rem] font-semibold text-ink-primary hover:bg-card-green"
                >
                  <Plus
                    aria-hidden="true"
                    className="size-[18px] text-accent"
                    strokeWidth={2}
                  />
                  <span>{t("finance.savings.contributeButton")}</span>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/**
 * Danh sách Mục tiêu tiết kiệm trên `/finance?tab=savings` dựng trên shadcn Card và Button.
 * Chia 2 nhóm Đang thực hiện và Đã đạt, giữ nút Góp thêm và hoàn tác 6 giây khi xóa.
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
    <div data-goal-list="" className="GoalList flex flex-col gap-4">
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
            {grouped.active.length > 0 ? (
              <StaggerItem index={0}>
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
              </StaggerItem>
            ) : null}

            {grouped.achieved.length > 0 ? (
              <StaggerItem index={1}>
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
              </StaggerItem>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            requiresOnline
            data-goal-add-btn=""
            onClick={() => setAddOpen(true)}
            className="h-control-lg w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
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
