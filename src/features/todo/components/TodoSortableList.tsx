"use client";

import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { type ReactNode, useId } from "react";
import {
  describeTodoMove,
  moveTodoIds,
  reorderIds,
  type TodoRecord,
} from "@/features/todo/logic";
import { t } from "@/lib/i18n/vi";
import { TodoRow } from "./TodoRow";

type Props = {
  items: TodoRecord[];
  /** Cho phép kéo thả và menu Chuyển lên/xuống (chỉ bật ở danh sách theo ngày khi có ≥ 2 Việc). */
  sortable: boolean;
  showDateInMeta?: boolean;
  liveMessage: string;
  /** Hàng chỉ đọc nối vào cuối danh sách, nằm ngoài kéo thả. */
  trailing?: ReactNode;
  onToggle: (item: TodoRecord, nextDone: boolean) => void;
  onEdit: (todo: TodoRecord) => void;
  onReorder: (
    nextIds: string[],
    announcement: string,
    movedId: string,
    source: "drag" | "menu",
  ) => void;
};

/**
 * Danh sách Việc có hỗ trợ kéo thả `@dnd-kit` trên desktop (`PointerSensor` có ngưỡng kéo 6px + `KeyboardSensor`)
 * và menu "Chuyển lên/xuống" trên cả điện thoại lẫn desktop (Story 2.3, FR-15, WCAG 2.5.7):
 * - Cung cấp `announcements` tiếng Việt cho kéo thả bằng bàn phím
 * - Có vùng `role="status"` (`aria-live="polite"`) thông báo vị trí mới sau khi chuyển.
 */
export function TodoSortableList({
  items,
  sortable,
  showDateInMeta = false,
  liveMessage,
  trailing,
  onToggle,
  onEdit,
  onReorder,
}: Props) {
  const dndId = useId();
  const ids = items.map((item) => item.id);
  const total = items.length;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function findTitle(id: string): string {
    return items.find((it) => it.id === id)?.title ?? "";
  }

  const announcements: Announcements = {
    onDragStart({ active }) {
      const activeId = String(active.id);
      const pos = ids.indexOf(activeId) + 1;
      return t("todo.reorder.pickedUpAnnouncement")
        .replace("{title}", findTitle(activeId))
        .replace("{position}", String(pos > 0 ? pos : 1))
        .replace("{total}", String(total));
    },
    onDragOver({ active, over }) {
      if (!over) return undefined;
      const activeId = String(active.id);
      const overId = String(over.id);
      const pos = ids.indexOf(overId) + 1;
      return t("todo.reorder.overAnnouncement")
        .replace("{title}", findTitle(activeId))
        .replace("{position}", String(pos > 0 ? pos : 1))
        .replace("{total}", String(total));
    },
    onDragEnd({ active, over }) {
      const activeId = String(active.id);
      const overId = over ? String(over.id) : activeId;
      const pos = ids.indexOf(overId) + 1;
      return t("todo.reorder.droppedAnnouncement")
        .replace("{title}", findTitle(activeId))
        .replace("{position}", String(pos > 0 ? pos : 1))
        .replace("{total}", String(total));
    },
    onDragCancel({ active }) {
      const activeId = String(active.id);
      return t("todo.reorder.cancelledAnnouncement").replace(
        "{title}",
        findTitle(activeId),
      );
    },
  };

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = ids.indexOf(String(active.id));
    const toIndex = ids.indexOf(String(over.id));
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const nextIds = reorderIds(ids, fromIndex, toIndex);
    const movedId = String(active.id);
    const announcement = describeTodoMove(
      findTitle(movedId),
      toIndex + 1,
      total,
    );
    onReorder(nextIds, announcement, movedId, "drag");
  }

  function handleMenuMove(item: TodoRecord, direction: "up" | "down") {
    const nextIds = moveTodoIds(ids, item.id, direction);
    const newIndex = nextIds.indexOf(item.id);
    if (newIndex < 0 || newIndex === ids.indexOf(item.id)) return;
    const announcement = describeTodoMove(item.title, newIndex + 1, total);
    onReorder(nextIds, announcement, item.id, "menu");
  }

  const listNode = (
    <ul
      data-todo-list=""
      className="overflow-hidden rounded-card border border-hairline"
    >
      {items.map((item, idx) => (
        <TodoRow
          key={`${item.id}:${item.occurrenceDate ?? item.dueDate}`}
          item={item}
          showDateInMeta={showDateInMeta}
          sortable={sortable}
          canMoveUp={sortable && idx > 0}
          canMoveDown={sortable && idx < total - 1}
          onToggle={(nextDone) => onToggle(item, nextDone)}
          onEdit={onEdit}
          onMove={(dir) => handleMenuMove(item, dir)}
        />
      ))}
      {trailing}
    </ul>
  );

  return (
    <>
      {sortable ? (
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          accessibility={{ announcements }}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            {listNode}
          </SortableContext>
        </DndContext>
      ) : (
        listNode
      )}

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-todo-live-region=""
        className="sr-only"
      >
        {liveMessage}
      </div>
    </>
  );
}
