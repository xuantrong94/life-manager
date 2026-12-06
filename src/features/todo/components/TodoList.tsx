"use client";

import { ClipboardCheck, Plus } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { useEditFromUrl } from "@/components/shared/useEditFromUrl";
import { useOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import { reorderTodosAction } from "@/features/todo/actions";
import { useBillPay } from "@/features/finance/components/BillPayHost";
import { toggleItem } from "@/features/todo/aggregate";
import {
  taskProgress,
  type TodoRecord,
} from "@/features/todo/logic";
import type { TodoFilter, TodoView } from "@/features/todo/schema";
import type { TodoItem } from "@/lib/aggregate-types";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline } from "@/lib/notify";
import { TodoAggregateRow } from "./TodoAggregateRow";
import { TodoDateNav } from "./TodoDateNav";
import { TodoDayHeader } from "./TodoDayHeader";
import { TodoFilterChips } from "./TodoFilterChips";
import { TodoProgress } from "./TodoProgress";
import { TodoSheet } from "./TodoSheet";
import { TodoSortableList } from "./TodoSortableList";

type Props = {
  todos: TodoRecord[];
  /** Việc gộp từ khu vực khác, chỉ truyền khi xem "hôm nay". */
  aggregatedItems?: TodoItem[];
  aggregatedLoadFailed?: boolean;
  today: string;
  view?: TodoView;
  formattedDate?: string;
};

type OptimisticAction =
  | {
      type: "toggle";
      key: string;
      done: boolean;
    }
  | {
      type: "reorder";
      ids: string[];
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
 * Danh sách Việc trên trang /todo (Story 2.1 + 2.2 + 2.3 + 2.4 + feat-0021 + feat-0026):
 * dùng TodoDayHeader chiều cao cố định, nội dung Main Content full width, hàng chip lọc cao 44px,
 * hỗ trợ Việc lặp, sắp xếp thủ công lạc quan theo ngày (`useOptimistic` + `TodoSortableList`, hoàn lại + toast khi lỗi),
 * và khung trống nét đứt có icon ClipboardCheck kèm nút "+ Thêm việc".
 */
export function TodoList({
  todos,
  aggregatedItems = [],
  aggregatedLoadFailed = false,
  today,
  view,
}: Props) {
  const activeView: TodoView = view ?? { date: today, filter: null };
  const hasFilter = activeView.filter !== null;
  const isToday = activeView.date === today;
  const defaultSheetDate = hasFilter ? today : activeView.date;
  const showDateInMeta =
    activeView.filter === "upcoming" ||
    activeView.filter === "overdue" ||
    activeView.filter === "done";

  const online = useOnline();
  const billPay = useBillPay();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<TodoRecord | null>(null);
  const [liveMessage, setLiveMessage] = useState("");
  const [, startTransition] = useTransition();
  useEditFromUrl(
    (id) => todos.find((item) => item.id === id),
    setEditing,
  );

  const [optimisticTodos, applyOptimistic] = useOptimistic<
    TodoRecord[],
    OptimisticAction
  >(todos, (current, action) => {
    if (action.type === "toggle") {
      return current.map((item) =>
        rowKey(item, activeView.date) === action.key
          ? { ...item, done: action.done }
          : item,
      );
    }
    const byId = new Map(current.map((item) => [item.id, item]));
    const reordered: TodoRecord[] = [];
    action.ids.forEach((id, idx) => {
      const found = byId.get(id);
      if (found) {
        reordered.push({ ...found, sortOrder: idx + 1 });
        byId.delete(id);
      }
    });
    for (const remaining of byId.values()) {
      reordered.push(remaining);
    }
    return reordered;
  });

  const sortable = !hasFilter && optimisticTodos.length >= 2;
  const progress = hasFilter
    ? null
    : taskProgress([...optimisticTodos, ...aggregatedItems]);
  const isEmpty = optimisticTodos.length === 0 && aggregatedItems.length === 0;
  const emptyTitle = resolveEmptyTitle(activeView.filter, isToday);
  const emptyMessage = resolveEmptyMessage(activeView.filter, isToday);
  const showViewTodayAction =
    activeView.filter === "overdue" || activeView.filter === "done";

  function handleToggle(item: TodoRecord, nextDone: boolean) {
    const occDate = rowOccurrenceDate(item, activeView.date);
    const key = rowKey(item, activeView.date);
    startTransition(async () => {
      applyOptimistic({ type: "toggle", key, done: nextDone });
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

  function handleToggleAggregated(item: TodoItem, nextDone: boolean) {
    // Hóa đơn cần người dùng chọn ghi chi hay bỏ qua nên mở sheet; nguồn khác đi qua TODO_HANDLERS.
    if (item.source === "finance" && billPay) {
      billPay.open(item.sourceId);
      return;
    }
    startTransition(async () => {
      const res = await toggleItem(
        { source: item.source, sourceId: item.sourceId, date: item.date },
        nextDone,
      );
      if (!res.ok) {
        notifyError(res.error.message || t("todo.toasts.saveFailed"));
      }
    });
  }

  function handleReorder(
    nextIds: string[],
    announcement: string,
    movedId: string,
    source: "drag" | "menu",
  ) {
    if (!online) {
      notifyOffline();
      return;
    }
    setLiveMessage(announcement);
    if (source === "menu") {
      setTimeout(() => {
        const trigger = document.querySelector<HTMLElement>(
          `[data-todo-menu-trigger="${movedId}"]`,
        );
        trigger?.focus();
      }, 0);
    }
    startTransition(async () => {
      applyOptimistic({ type: "reorder", ids: nextIds });
      const res = await reorderTodosAction(nextIds);
      if (!res.ok) {
        notifyError(t("todo.toasts.reorderFailed"));
      }
    });
  }

  return (
    <div className="TodoList w-full">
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

      {aggregatedLoadFailed ? (
        <p role="status" className="mb-3 text-sm text-danger">
          {t("todo.bill.loadFailed")}
        </p>
      ) : null}

      {isEmpty ? (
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
              className="h-control cursor-pointer rounded-pill bg-accent px-5 text-sm font-semibold text-on-accent"
            >
              <Plus aria-hidden="true" className="size-5" strokeWidth={2} />
              <span>{t("todo.addButton")}</span>
            </Button>
            {showViewTodayAction ? (
              <Button
                asChild
                variant="outline"
                className="h-control rounded-pill px-5 text-sm font-semibold"
              >
                <Link href="/todo">{t("todo.viewTodayButton")}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <TodoSortableList
          items={optimisticTodos}
          sortable={sortable}
          showDateInMeta={showDateInMeta}
          liveMessage={liveMessage}
          trailing={aggregatedItems.map((item) => (
            <TodoAggregateRow
              key={`${item.source}:${item.paymentId ?? item.sourceId}:${item.done}`}
              item={item}
              onToggle={handleToggleAggregated}
            />
          ))}
          onToggle={handleToggle}
          onEdit={(target) => setEditing(target)}
          onReorder={handleReorder}
        />
      )}

      {aggregatedItems.some((item) => item.source === "finance") ? (
        <p className="mt-2 text-[0.8125rem] text-ink-secondary">
          {t("todo.bill.todayOnlyHint")}
        </p>
      ) : null}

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
