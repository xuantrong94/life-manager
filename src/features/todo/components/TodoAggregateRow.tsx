"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { TodoItem } from "@/lib/aggregate-types";
import { t } from "@/lib/i18n/vi";
import { TodoCheckbox } from "./TodoCheckbox";

type Props = {
  item: TodoItem;
  onToggle: (item: TodoItem, nextDone: boolean) => void;
};

/**
 * Hàng Việc gộp từ khu vực khác trên `/todo` (FR-16): chỉ có ô tick và tiêu đề liên kết tới nguồn,
 * không kéo thả, không menu. Hóa đơn đã trả là chỉ đọc.
 */
export function TodoAggregateRow({ item, onToggle }: Props) {
  // Hóa đơn đã trả là chỉ đọc (chỉ Hoàn tác qua toast); nguồn khác dùng hành vi mặc định của ô tick.
  const isBill = item.source === "finance";
  const label = isBill
    ? t(
        item.done ? "todo.bill.paidReadOnlyLabel" : "todo.bill.checkLabel",
      ).replace("{name}", item.title)
    : undefined;

  return (
    <li
      data-todo-aggregate-row={item.sourceId}
      className="TodoAggregateRow flex min-h-14 items-center gap-2 border-t border-hairline bg-surface-base py-1.5 pr-3 pl-3 first:border-t-0"
    >
      <TodoCheckbox
        title={item.title}
        label={label}
        readOnly={isBill && item.done}
        checked={item.done}
        onToggle={(nextDone) => onToggle(item, nextDone)}
      />
      <Link
        href={item.href ?? "/todo"}
        aria-label={[item.tag, item.title, item.subtitle]
          .filter(Boolean)
          .join(", ")}
        className="flex min-h-control min-w-0 flex-1 flex-col justify-center rounded-control py-1 outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={`min-w-0 text-base font-medium break-words ${
              item.done
                ? "text-ink-secondary line-through"
                : "text-ink-primary"
            }`}
          >
            {item.title}
          </span>
          {item.tag ? (
            <Badge
              variant={item.overdue ? "danger" : "outline"}
              className="max-w-full shrink whitespace-normal"
            >
              {item.tag}
            </Badge>
          ) : null}
        </span>
        {item.subtitle ? (
          <span className="mt-0.5 text-[0.8125rem] text-ink-secondary tabular-nums">
            {item.subtitle}
          </span>
        ) : null}
      </Link>
    </li>
  );
}
