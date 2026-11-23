"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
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
 * Hàng chip lọc Việc cuộn ngang (UX-DR5): Hôm nay / Sắp tới / Quá hạn / Đã xong;
 * bọc trong ChipRow (role="group", aria-label="Bộ lọc"), chip đang chọn có dấu tích + aria-pressed,
 * chạm lại chip đang chọn để bỏ lọc và quay về xem theo ngày (giữ nguyên `date` trong URL).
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
    <div aria-busy={pending || undefined} className="mb-3">
      <ChipRow label={t("todo.filters.groupLabel")}>
        {FILTER_ITEMS.map((item) => {
          const selected = filter === item.key;
          return (
            <Chip
              key={item.key}
              selected={selected}
              onSelect={() => handleSelect(item.key)}
            >
              {selected ? (
                <Check
                  aria-hidden="true"
                  className="size-4 text-accent"
                  strokeWidth={2.25}
                />
              ) : null}
              <span>{t(item.labelKey)}</span>
            </Chip>
          );
        })}
      </ChipRow>
    </div>
  );
}
