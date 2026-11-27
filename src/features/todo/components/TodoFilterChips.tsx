"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import type { TodoFilter } from "@/features/todo/schema";
import { t } from "@/lib/i18n/vi";

const FILTER_ITEMS: {
  key: TodoFilter;
  labelKey:
    | "todo.filters.today"
    | "todo.filters.upcoming"
    | "todo.filters.overdue"
    | "todo.filters.done";
}[] = [
  { key: "today", labelKey: "todo.filters.today" },
  { key: "upcoming", labelKey: "todo.filters.upcoming" },
  { key: "overdue", labelKey: "todo.filters.overdue" },
  { key: "done", labelKey: "todo.filters.done" },
];

type Props = {
  date: string;
  today: string;
  filter: TodoFilter | null;
};

function buildFilterUrl(
  date: string,
  today: string,
  nextFilter: TodoFilter | null,
): string {
  const params = new URLSearchParams();
  if (date && date !== today) {
    params.set("date", date);
  }
  if (nextFilter) {
    params.set("filter", nextFilter);
  }
  const qs = params.toString();
  return qs ? `/todo?${qs}` : "/todo";
}

/**
 * Hàng chip lọc Việc (UX-DR5, feat-0021): Hôm nay / Sắp tới / Quá hạn / Đã xong;
 * bọc trong nhóm `role="group"` với `aria-label="Bộ lọc"`, cao 44px (`h-11`),
 * chip đang chọn theo kiểu chung của `Chip`, kèm `aria-pressed`,
 * xuống dòng khi không đủ chỗ (`flex-wrap`, chữ phóng 200%), chạm lại để bỏ lọc.
 */
export function TodoFilterChips({ date, today, filter }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSelect(target: TodoFilter) {
    const nextFilter = filter === target ? null : target;
    const url = buildFilterUrl(date, today, nextFilter);
    startTransition(() => {
      router.push(url);
    });
  }

  return (
    <div
      data-todo-chips=""
      role="group"
      aria-label={t("todo.filters.groupLabel")}
      aria-busy={pending || undefined}
      className="TodoFilterChips my-3 flex flex-wrap gap-1.5 md:my-4"
    >
      {FILTER_ITEMS.map((item) => {
        const selected = filter === item.key;
        return (
          <Chip
            key={item.key}
            selected={selected}
            onSelect={() => handleSelect(item.key)}
            className="h-11 px-3 before:inset-0"
          >
            <span>{t(item.labelKey)}</span>
          </Chip>
        );
      })}
    </div>
  );
}
