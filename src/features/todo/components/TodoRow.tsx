"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Repeat } from "lucide-react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import {
  describeRepeat,
  formatTodoMeta,
  type TodoRecord,
} from "@/features/todo/logic";
import { t } from "@/lib/i18n/vi";
import { notifyOffline } from "@/lib/notify";
import { TodoCheckbox } from "./TodoCheckbox";
import { TodoRowMenu } from "./TodoRowMenu";
import { useRowFeedbackState } from "@/lib/row-feedback-store";

type Props = {
  item: TodoRecord;
  showDateInMeta?: boolean;
  /** Bật sắp xếp thủ công khi ở danh sách theo ngày và có ≥ 2 Việc của To-do (Story 2.3). */
  sortable?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onToggle: (nextDone: boolean) => void;
  onEdit: (todo: TodoRecord) => void;
  onMove?: (direction: "up" | "down") => void;
};

/**
 * Một hàng Việc trên `/todo` hỗ trợ kéo thả `@dnd-kit/sortable` và menu "Chuyển lên/xuống" (Story 2.3, FR-15):
 * - Trên desktop (`>= 768px`, `md:grid`): khi `sortable = true`, hiện tay cầm `⋮⋮` cao 44px (`aria-label="Kéo để sắp xếp {title}"`)
 * - Khi đang kéo (`isDragging`): viền `border-accent`, nền `bg-card-green`
 * - Khi mất mạng (`blocked`): vô hiệu hóa kéo thả từ tay cầm và báo `notifyOffline()` khi chạm/nhấn phím.
 */
export function TodoRow({
  item,
  showDateInMeta = false,
  sortable = false,
  canMoveUp = false,
  canMoveDown = false,
  onToggle,
  onEdit,
  onMove,
}: Props) {
  const { blocked } = useRequireOnline();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    disabled: !sortable || blocked,
  });

  const style: React.CSSProperties | undefined = sortable
    ? {
        transform: CSS.Transform.toString(transform),
        transition,
      }
    : undefined;

  const rowState = useRowFeedbackState(item.id);
  const repeatText = describeRepeat(item);
  const meta = formatTodoMeta(item, { includeDate: showDateInMeta });
  const hasSubline = Boolean(repeatText || meta);

  const gripListeners =
    sortable && !blocked
      ? listeners
      : {
          onClick: () => {
            if (blocked) notifyOffline();
          },
          onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
            if (blocked && (e.key === " " || e.key === "Enter")) {
              e.preventDefault();
              notifyOffline();
            }
          },
        };

  return (
    <li
      ref={sortable ? setNodeRef : undefined}
      style={style}
      data-todo-row={item.id}
      data-row-state={rowState}
      inert={rowState === "removing" || undefined}
      data-dragging={isDragging ? "true" : undefined}
      className={`TodoRow flex min-h-14 items-center gap-2 py-1.5 pr-1 ${
        sortable ? "pl-3 md:pl-2" : "pl-3"
      } ${
        isDragging
          ? "relative z-10 rounded-xl border-2 border-accent bg-card-green"
          : "border-t border-hairline bg-surface-base first:border-t-0"
      }`}
    >
      {sortable ? (
        <button
          ref={setActivatorNodeRef}
          type="button"
          data-todo-grip={item.id}
          {...attributes}
          aria-label={t("todo.reorder.gripLabel").replace(
            "{title}",
            item.title,
          )}
          aria-disabled={blocked || undefined}
          {...gripListeners}
          className={`hidden h-control w-9 shrink-0 place-items-center rounded-lg text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent md:grid ${
            blocked
              ? "cursor-not-allowed opacity-50"
              : "cursor-grab active:cursor-grabbing"
          }`}
        >
          <GripVertical
            aria-hidden="true"
            className="size-5"
            strokeWidth={1.75}
          />
        </button>
      ) : null}

      <TodoCheckbox
        title={item.title}
        checked={item.done}
        onToggle={onToggle}
      />

      <button
        type="button"
        onClick={() => onEdit(item)}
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
            {repeatText && meta ? <span aria-hidden="true">·</span> : null}
            {meta ? <span className="truncate">{meta}</span> : null}
          </p>
        ) : null}
      </button>

      <TodoRowMenu
        todo={item}
        onEdit={onEdit}
        showMoveItems={sortable}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
        onMove={onMove}
      />
    </li>
  );
}
