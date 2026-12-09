"use client";

import { Plus } from "lucide-react";
import { PaidBadge } from "@/components/shared/motion-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import {
  DASHBOARD_TODO_LIMIT,
  limitTodos,
} from "@/features/dashboard/logic";
import { toggleTodoDoneAction } from "@/features/todo/actions";
import { TodoCheckbox } from "@/features/todo/components/TodoCheckbox";
import { TodoProgress } from "@/features/todo/components/TodoProgress";
import {
  taskProgress,
  todoMetaParts,
  type TodoRecord,
} from "@/features/todo/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import type { TodoItem } from "@/lib/aggregate-types";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError } from "@/lib/notify";

type Props = {
  todos: readonly TodoRecord[];
  aggregatedItems: readonly TodoItem[];
  today: string;
};

type CombinedItem =
  | { kind: "todo"; todo: TodoRecord }
  | { kind: "merged"; item: TodoItem };

/**
 * Khối To-do hôm nay trên Dashboard (FR-6):
 * tối đa 8 Việc (kể cả Việc gộp), thanh tiến độ role="progressbar",
 * nhãn phụ bên phải, dòng hóa đơn mở `/finance?tab=bills` và tick lạc quan ≤ 100ms.
 */
export function TodoTodayBlock({ todos, aggregatedItems, today }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [optimisticTodos, setOptimisticDone] = useOptimistic(
    todos,
    (current: readonly TodoRecord[], patch: { id: string; done: boolean }) =>
      current.map((item) =>
        item.id === patch.id ? { ...item, done: patch.done } : item,
      ),
  );

  const combined: CombinedItem[] = [
    ...optimisticTodos.map((todo) => ({ kind: "todo" as const, todo })),
    ...aggregatedItems.map((item) => ({ kind: "merged" as const, item })),
  ];

  const progress = taskProgress([
    ...optimisticTodos,
    ...aggregatedItems.map((item) => ({ done: item.done })),
  ]);

  const { visible, remaining } = limitTodos(combined, DASHBOARD_TODO_LIMIT);

  function handleToggle(todo: TodoRecord, nextDone: boolean) {
    startTransition(async () => {
      setOptimisticDone({ id: todo.id, done: nextDone });
      const res = await toggleTodoDoneAction({
        id: todo.id,
        done: nextDone,
        date: today,
      });
      if (!res.ok) {
        notifyError(res.error.message);
      }
      router.refresh();
    });
  }

  return (
    <section
      aria-label={t("dashboard.todo.title")}
      className="TodoTodayBlock flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-3 md:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink-primary">
          {t("dashboard.todo.title")}
        </h2>
        {combined.length > 0 ? (
          <Link
            href="/todo"
            className={cn(
              "inline-flex min-h-control items-center gap-1 text-sm font-semibold text-accent hover:underline",
              FOCUS_RING_OFFSET,
            )}
          >
            <span>{t("dashboard.todo.viewAll")}</span>
            <span aria-hidden="true" className="text-base leading-none">
              ›
            </span>
          </Link>
        ) : null}
      </div>

      {combined.length === 0 ? (
        <div className="flex flex-col items-start gap-1">
          <p className="text-sm text-ink-secondary">
            {t("dashboard.todo.emptyMessage")}
          </p>
          <Link
            href="/todo"
            className={cn(
              "inline-flex min-h-control items-center gap-1 text-sm font-semibold text-accent hover:underline",
              FOCUS_RING_OFFSET,
            )}
          >
            <Plus aria-hidden="true" className="size-4" strokeWidth={2.25} />
            <span>{t("dashboard.todo.addFirstLink")}</span>
          </Link>
        </div>
      ) : (
        <>
          <TodoProgress progress={progress} />

          <ul className="mt-1 divide-y divide-hairline">
            {visible.map((entry) => {
              if (entry.kind === "todo") {
                const { todo } = entry;
                const chips = todoMetaParts(todo, {
                  includeDate: false,
                  fallbackAllDay: true,
                });
                return (
                  <li
                    key={todo.id}
                    data-dashboard-todo={todo.id}
                    className="flex min-h-14 items-center gap-2 py-1.5"
                  >
                    <TodoCheckbox
                      title={todo.title}
                      checked={todo.done}
                      onToggle={(nextDone) => handleToggle(todo, nextDone)}
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-[0.9375rem] wrap-anywhere",
                        todo.done
                          ? "text-ink-secondary line-through"
                          : "text-ink-primary",
                      )}
                    >
                      {todo.title}
                    </span>
                    <span className="flex shrink-0 flex-wrap justify-end gap-1">
                      {chips.map((chip, idx) => (
                        <span
                          key={idx}
                          className="rounded-pill border border-hairline px-2.5 py-0.5 text-[0.8125rem] whitespace-nowrap text-ink-secondary tabular-nums"
                        >
                          {chip}
                        </span>
                      ))}
                    </span>
                  </li>
                );
              }

              const { item } = entry;
              const billChip = item.done
                ? t("dashboard.todo.billPaidChip")
                : t("dashboard.todo.billUnpaidChip");
              return (
                <li
                  key={`merged-${item.source}-${item.sourceId}`}
                  className="flex min-h-14 items-center gap-2 py-1.5"
                >
                  <span
                    aria-hidden="true"
                    className="-ml-2 grid size-control shrink-0 place-items-center text-ink-secondary"
                  >
                    <PaidBadge paid={item.done} size={20} />
                  </span>
                  <Link
                    href={item.href ?? "/finance?tab=bills"}
                    className={cn(
                      "flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md py-1",
                      FOCUS_RING_OFFSET,
                    )}
                  >
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-[0.9375rem] wrap-anywhere",
                        item.done
                          ? "text-ink-secondary line-through"
                          : "text-ink-primary",
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="shrink-0 rounded-pill bg-card-orange px-2.5 py-0.5 text-[0.8125rem] whitespace-nowrap text-ink-primary">
                      {billChip}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {remaining > 0 ? (
            <div className="pt-1">
              <Link
                href="/todo"
                className={cn(
                  "inline-flex min-h-control items-center rounded-pill border border-field bg-surface-base px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle",
                  FOCUS_RING_OFFSET,
                )}
              >
                {t("dashboard.todo.viewAllMore").replace(
                  "{n}",
                  String(remaining),
                )}
              </Link>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
