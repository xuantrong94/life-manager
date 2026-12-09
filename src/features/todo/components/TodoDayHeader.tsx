import type { ReactNode } from "react";
import type { TodoFilter } from "@/features/todo/schema";
import { formatWeekdayShort } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type Props = {
  date: string;
  today: string;
  filter?: TodoFilter | null;
  children?: ReactNode;
};

/**
 * Header trang /todo có chiều cao cố định giữa mọi trạng thái (Hôm nay / ngày khác / bộ lọc):
 * - Eyebrow "Kế hoạch ngày" (không phải heading)
 * - Tiêu đề h1 một dòng (ngày ngắn "Thứ Ba, 24/11/2026" hoặc tên bộ lọc)
 * - Badge "Hôm nay" luôn giữ chỗ trên cùng hàng với h1 (invisible khi không phải hôm nay hoặc đang lọc)
 * - Cụm chuyển ngày (children) cùng hàng eyebrow ở mobile, nằm bên phải ở desktop.
 */
export function TodoDayHeader({ date, today, filter = null, children }: Props) {
  const showTodayBadge = filter === null && date === today;
  const headingText = filter
    ? t(`todo.filters.${filter}` as const)
    : formatWeekdayShort(date);

  return (
    <header
      data-todo-header=""
      className="TodoDayHeader flex flex-col gap-2 md:flex-row md:items-start md:justify-between"
    >
      <div className="min-w-0 flex-1">
        <div className="flex min-h-control flex-wrap items-center justify-between gap-2 md:block md:min-h-0">
          <span className="text-xs font-bold tracking-[0.08em] uppercase text-ink-secondary md:text-ink-green">
            {t("todo.eyebrow")}
          </span>
          {children ? <div className="md:hidden">{children}</div> : null}
        </div>
        <div
          aria-live="polite"
          className="mt-2 flex min-h-9 flex-wrap items-center gap-2 md:mt-2"
        >
          <h1 className="text-[1.375rem] leading-[1.3] font-bold tracking-[-0.01em] text-ink-primary">
            {headingText}
          </h1>
          <span
            aria-hidden={!showTodayBadge || undefined}
            className={`inline-flex h-6 items-center rounded-pill border border-accent bg-card-green px-2.5 text-xs font-bold text-ink-green ${
              showTodayBadge ? "" : "invisible"
            }`}
          >
            {t("common.today")}
          </span>
        </div>
        <FeedbackSlot className="mt-1" />
      </div>
      {children ? (
        <div className="hidden shrink-0 md:block">{children}</div>
      ) : null}
    </header>
  );
}
