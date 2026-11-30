import {
  CalendarCheck,
  CalendarClock,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";
import { SegmentedNav } from "@/components/shared/Segmented";
import type { TodoFilter } from "@/features/todo/schema";
import { t } from "@/lib/i18n/vi";

const FILTER_ITEMS: {
  key: TodoFilter;
  labelKey:
    | "todo.filters.today"
    | "todo.filters.upcoming"
    | "todo.filters.overdue"
    | "todo.filters.done";
  Icon: typeof CircleCheck;
}[] = [
  { key: "today", labelKey: "todo.filters.today", Icon: CalendarCheck },
  { key: "upcoming", labelKey: "todo.filters.upcoming", Icon: CalendarClock },
  { key: "overdue", labelKey: "todo.filters.overdue", Icon: TriangleAlert },
  { key: "done", labelKey: "todo.filters.done", Icon: CircleCheck },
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
 * Bộ lọc Việc (UX-DR5, feat-0021): Hôm nay / Sắp tới / Quá hạn / Đã xong, là link theo URL;
 * mục đang chọn có `aria-current`, chạm lại để bỏ lọc. Tabs khi vừa một hàng, tràn thì lưới có icon.
 */
export function TodoFilterChips({ date, today, filter }: Props) {
  return (
    <div data-todo-chips="" className="TodoFilterChips my-3 md:my-4">
      <SegmentedNav
        label={t("todo.filters.groupLabel")}
        activeKey={filter}
        items={FILTER_ITEMS.map(({ key, labelKey, Icon }) => ({
          key,
          label: t(labelKey),
          icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
          href: buildFilterUrl(date, today, filter === key ? null : key),
        }))}
      />
    </div>
  );
}
