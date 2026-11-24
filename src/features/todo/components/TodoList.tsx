"use client";

import { ClipboardCheck, Plus, Repeat } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleItem } from "@/features/todo/aggregate";
import {
  describeRepeat,
  formatTodoMeta,
  taskProgress,
  type TodoRecord,
} from "@/features/todo/logic";
import type { TodoFilter, TodoView } from "@/features/todo/schema";
import { t } from "@/lib/i18n/vi";
import { notifyError } from "@/lib/notify";
import { TodoCheckbox } from "./TodoCheckbox";
import { TodoDateNav } from "./TodoDateNav";
import { TodoDayHeader } from "./TodoDayHeader";
import { TodoFilterChips } from "./TodoFilterChips";
import { TodoProgress } from "./TodoProgress";
import { TodoRowMenu } from "./TodoRowMenu";
import { TodoSheet } from "./TodoSheet";

type Props = {
  todos: TodoRecord[];
  today: string;
  view?: TodoView;
  formattedDate?: string;
};

type OptimisticToggle = {
  key: string;
  done: boolean;
};

function rowOccurrenceDate(item: TodoRecord, fallbackDate: string): string {
  return item.occurrenceDate ?? item.dueDate ?? fallbackDate;
}

function rowKey(item: TodoRecord, fallbackDate: string): string {
  return `${item.id}:${rowOccurrenceDate(item, fallbackDate)}`;
}

function resolveEmptyTitle(
  filter: TodoFilter | null,
  isToday: boolean,
): string {
  if (filter) {
    return t(`todo.filters.titles.${filter}` as const);
  }
  return isToday ? t("todo.titleToday") : t("todo.titleOtherDate");
}

function resolveEmptyMessage(
  filter: TodoFilter | null,
  isToday: boolean,
): string {
  if (filter) {
    return t(`todo.filters.empty.${filter}` as const);
  }
  return isToday ? t("todo.emptyToday") : t("todo.emptyDate");
}

/**
 * Danh sách Việc trên trang /todo (Story 2.1 + 2.2 + 2.3 + 2.4 + feat-0021):
 * dùng TodoDayHeader chiều cao cố định, nội dung Main Content full width, hàng chip lọc cao 44px,
 * hỗ trợ Việc lặp (dòng phụ có icon Repeat + describeRepeat, key hàng theo id + ngày, tick theo ngày),
 * và khung trống nét đứt có icon ClipboardCheck kèm nút "+ Thêm việc".
 */
export function TodoList({ todos, today, view }: Props) {
  const activeView: TodoView = view ?? { date: today, filter: null };
  const hasFilter = activeView.filter !== null;
  const isToday = activeView.date === today;
  const defaultSheetDate = hasFilter ? today : activeView.date;
  const showDateInMeta =
    activeView.filter === "upcoming" ||
    activeView.filter === "overdue" ||
    activeView.filter === "done";

  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<TodoRecord | null>(null);
  const [, startTransition] = useTransition();

  const [optimisticTodos, applyOptimisticToggle] = useOptimistic<
    TodoRecord[],
    OptimisticToggle
  >(todos, (current, patch) =>
    current.map((item) =>
      rowKey(item, activeView.date) === patch.key
        ? { ...item, done: patch.done }
        : item,
    ),
  );

  const progress = hasFilter ? null : taskProgress(optimisticTodos);
  const emptyTitle = resolveEmptyTitle(activeView.filter, isToday);
  const emptyMessage = resolveEmptyMessage(activeView.filter, isToday);
  const showViewTodayAction =
    activeView.filter === "overdue" || activeView.filter === "done";

  function handleToggle(item: TodoRecord, nextDone: boolean) {
    const occDate = rowOccurrenceDate(item, activeView.date);
    const key = rowKey(item, activeView.date);
    startTransition(async () => {
      applyOptimisticToggle({ key, done: nextDone });
      const res = await toggleItem(
        {
          source: "todo",
          sourceId: item.id,
          date: occDate,
        },
        nextDone,
      );
      if (!res.ok) {
        notifyError(res.error.message || t("todo.toasts.saveFailed"));
      }
    });
  }

  return (
    <div className="w-full">
      <TodoDayHeader
        date={activeView.date}
        today={today}
        filter={activeView.filter}
      >
        <TodoDateNav
          date={activeView.date}
          today={today}
          disabled={hasFilter}
        />
      </TodoDayHeader>

      <TodoFilterChips
        date={activeView.date}
        today={today}
        filter={activeView.filter}
      />

      {hasFilter && optimisticTodos.length > 0 ? (
        <p aria-live="polite" className="mb-3 text-sm text-ink-secondary">
          {t("todo.resultCount").replace(
            "{n}",
            String(optimisticTodos.length),
          )}
        </p>
      ) : null}

      <TodoProgress progress={progress} />

      {optimisticTodos.length === 0 ? (
        <div
          data-todo-empty=""
          className="flex flex-col items-center gap-2 rounded-sheet border-2 border-dashed border-hairline px-6 py-10 text-center md:py-14"
        >
          <div className="mb-2 flex size-16 items-center justify-center rounded-[20px] bg-card-green text-ink-green">
            <ClipboardCheck
              aria-hidden="true"
              className="size-7"
              strokeWidth={2}
            />
          </div>
          <h2 className="text-lg font-semibold text-ink-primary">
            {emptyTitle}
          </h2>
          <p className="mb-2 text-sm text-ink-secondary">{emptyMessage}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              requiresOnline
              onClick={() => setAddOpen(true)}
              className="h-11 cursor-pointer rounded-pill bg-accent px-5 text-sm font-semibold text-on-accent"
            >
              <Plus aria-hidden="true" className="size-5" strokeWidth={2} />
              <span>{t("todo.addButton")}</span>
            </Button>
            {showViewTodayAction ? (
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-pill px-5 text-sm font-semibold"
              >
                <Link href="/todo">{t("todo.viewTodayButton")}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-card border border-hairline">
          {optimisticTodos.map((item) => {
            const repeatText = describeRepeat(item);
            const meta = formatTodoMeta(item, {
              includeDate: showDateInMeta,
            });
            const hasSubline = Boolean(repeatText || meta);
            return (
              <li
                key={rowKey(item, activeView.date)}
                className="flex min-h-14 items-center gap-2 border-t border-hairline py-1.5 pr-1 pl-3 first:border-t-0"
              >
                <TodoCheckbox
                  title={item.title}
                  checked={item.done}
                  onToggle={(nextDone) => handleToggle(item, nextDone)}
                />
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="min-w-0 flex-1 cursor-pointer rounded-control py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <p
                    className={`truncate text-base font-medium ${
                      item.done
                        ? "text-ink-secondary line-through"
                        : "text-ink-primary"
                    }`}
                  >
                    {item.title}
                  </p>
                  {hasSubline ? (
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[0.8125rem] text-ink-secondary">
                      {repeatText ? (
                        <span
                          data-todo-repeat-summary=""
                          className="inline-flex shrink-0 items-center gap-1"
                        >
                          <Repeat
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                            strokeWidth={1.75}
                          />
                          <span>{repeatText}</span>
                        </span>
                      ) : null}
                      {repeatText && meta ? (
                        <span aria-hidden="true">·</span>
                      ) : null}
                      {meta ? <span className="truncate">{meta}</span> : null}
                    </p>
                  ) : null}
                </button>
                <TodoRowMenu
                  todo={item}
                  onEdit={(target) => setEditing(target)}
                />
              </li>
            );
          })}
        </ul>
      )}

      <TodoSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultDate={defaultSheetDate}
      />

      <TodoSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        todo={editing}
        defaultDate={defaultSheetDate}
      />
    </div>
  );
}
