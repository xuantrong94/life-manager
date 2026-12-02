"use client";

import { Plus } from "lucide-react";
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
  formatTodoMeta,
  taskProgress,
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
 * hiển thị tối đa 8 Việc (kể cả Việc gộp), thanh tiến độ role="progressbar",
 * tick lạc quan ≤ 100ms qua `toggleTodoDoneAction`, và liên kết "Xem tất cả" sang /todo.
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
      className="TodoTodayBlock flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink-primary">
          {t("dashboard.todo.title")}
        </h2>
        {combined.length > 0 ? (
          <Link
            href="/todo"
            className={cn(
              "inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent hover:underline",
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
              "inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent hover:underline",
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

          <ul className="divide-y divide-hairline">
            {visible.map((entry) => {
              if (entry.kind === "todo") {
                const { todo } = entry;
                const meta =
                  formatTodoMeta(todo, { includeDate: false }) ||
                  t("dashboard.todo.allDay");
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
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span
                        className={cn(
                          "text-[0.9375rem] font-medium wrap-anywhere",
                          todo.done
                            ? "text-ink-secondary line-through"
                            : "text-ink-primary",
                        )}
                      >
                        {todo.title}
                      </span>
                      <span className="text-[0.8125rem] text-ink-secondary">
                        {meta}
                      </span>
                    </div>
                  </li>
                );
              }

              const { item } = entry;
              return (
                <li
                  key={`merged-${item.source}-${item.sourceId}`}
                  className="flex min-h-14 items-center gap-2 py-1.5"
                >
                  <TodoCheckbox
                    title={item.title}
                    checked={item.done}
                    readOnly
                    onToggle={() => {}}
                  />
                  <Link
                    href={item.href ?? "/todo"}
                    className={cn(
                      "flex min-w-0 flex-1 flex-col rounded-md py-1",
                      FOCUS_RING_OFFSET,
                    )}
                  >
                    <span
                      className={cn(
                        "text-[0.9375rem] font-medium wrap-anywhere",
                        item.done
                          ? "text-ink-secondary line-through"
                          : "text-ink-primary",
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="text-[0.8125rem] text-ink-secondary">
                      {t("dashboard.todo.mergedSourceBill")}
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
                  "inline-flex min-h-11 items-center rounded-pill border border-field bg-surface-base px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle",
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
