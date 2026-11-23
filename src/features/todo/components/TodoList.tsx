"use client";

import { ListChecks, Plus } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { toggleItem } from "@/features/todo/aggregate";
import {
  formatTodoMeta,
  taskProgress,
  type TodoRecord,
} from "@/features/todo/logic";
import type { TodoFilter, TodoView } from "@/features/todo/schema";
import { t } from "@/lib/i18n/vi";
import { notifyError } from "@/lib/notify";
import { TodoCheckbox } from "./TodoCheckbox";
import { TodoDateNav } from "./TodoDateNav";
import { TodoFilterChips } from "./TodoFilterChips";
import { TodoProgress } from "./TodoProgress";
import { TodoRowMenu } from "./TodoRowMenu";
import { TodoSheet } from "./TodoSheet";

type Props = {
  todos: TodoRecord[];
  today: string;
  view?: TodoView;
  formattedDate: string;
};

type OptimisticToggle = {
  id: string;
  done: boolean;
};

function resolveHeading(
  view: TodoView,
  today: string,
  formattedDate: string,
): { title: string; subtitle: string | null } {
  if (view.filter) {
    const titleKey = `todo.filters.titles.${view.filter}` as const;
    return { title: t(titleKey), subtitle: null };
  }
  if (view.date === today) {
    return { title: t("todo.titleToday"), subtitle: formattedDate };
  }
  return { title: formattedDate, subtitle: null };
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
 * Danh sách Việc trên trang /todo (Story 2.1 + 2.2 + 2.3):
 * hỗ trợ chuyển ngày ‹ Hôm nay › (TodoDateNav), chip lọc Hôm nay / Sắp tới / Quá hạn / Đã xong (TodoFilterChips),
 * tiến độ x/y khi xem theo ngày (TodoProgress) hoặc số kết quả "{n} việc" khi có lọc,
 * cập nhật lạc quan useOptimistic (khi tick ở bộ lọc thì hàng đứng nguyên đến khi server làm mới xong),
 * và trạng thái rỗng riêng cho từng bộ lọc kèm liên kết "Xem việc hôm nay".
 */
export function TodoList({ todos, today, view, formattedDate }: Props) {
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
      item.id === patch.id ? { ...item, done: patch.done } : item,
    ),
  );

  const progress = hasFilter ? null : taskProgress(optimisticTodos);
  const heading = resolveHeading(activeView, today, formattedDate);
  const emptyMessage = resolveEmptyMessage(activeView.filter, isToday);
  const showViewTodayAction =
    activeView.filter === "upcoming" ||
    activeView.filter === "overdue" ||
    activeView.filter === "done";

  function handleToggle(item: TodoRecord, nextDone: boolean) {
    startTransition(async () => {
      applyOptimisticToggle({ id: item.id, done: nextDone });
      const res = await toggleItem(
        {
          source: "todo",
          sourceId: item.id,
        },
        nextDone,
      );
      if (!res.ok) {
        notifyError(res.error.message || t("todo.toasts.saveFailed"));
      }
    });
  }

  return (
    <div className="max-w-[640px]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div aria-live="polite">
          <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
            {heading.title}
          </h1>
          {heading.subtitle ? (
            <p className="text-base text-ink-secondary">{heading.subtitle}</p>
          ) : null}
        </div>
        {optimisticTodos.length > 0 ? (
          <Button
            type="button"
            requiresOnline
            onClick={() => setAddOpen(true)}
            className="shrink-0 cursor-pointer"
          >
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("todo.addButton")}</span>
          </Button>
        ) : null}
      </div>

      {!hasFilter ? (
        <TodoDateNav date={activeView.date} today={today} />
      ) : null}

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
        <EmptyState
          icon={ListChecks}
          title={heading.title}
          message={emptyMessage}
          titleAs="h2"
          action={
            showViewTodayAction ? (
              <Button asChild variant="outline">
                <Link href="/todo">{t("todo.viewTodayButton")}</Link>
              </Button>
            ) : (
              <Button
                type="button"
                requiresOnline
                onClick={() => setAddOpen(true)}
                className="cursor-pointer"
              >
                <Plus aria-hidden="true" strokeWidth={2} />
                <span>{t("todo.addButton")}</span>
              </Button>
            )
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-card border border-hairline">
          {optimisticTodos.map((item) => {
            const meta = formatTodoMeta(item, {
              includeDate: showDateInMeta,
            });
            return (
              <li
                key={item.id}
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
                  {meta ? (
                    <p className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary">
                      {meta}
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
