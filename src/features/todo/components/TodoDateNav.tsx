import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { addDays } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

const MIN_VIEW_DATE = "2000-01-01";
const MAX_VIEW_DATE = "2100-12-31";

type Props = {
  date: string;
  today: string;
  disabled?: boolean;
};

function dateHref(targetDate: string, today: string): string {
  return targetDate === today ? "/todo" : `/todo?date=${targetDate}`;
}

/**
 * Thanh chuyển ngày ‹ Hôm nay › trên trang /todo (UX-DR6):
 * luôn render để giữ chiều cao header cố định; khi `disabled` (chế độ lọc) thì mờ,
 * `aria-disabled="true"` và bỏ khỏi thứ tự tiêu điểm; trên mobile hiển thị 3 nút pill rời,
 * trên desktop (`md:`) hiển thị thanh pill liền khối có vạch ngăn.
 */
export function TodoDateNav({ date, today, disabled = false }: Props) {
  const isToday = date === today;
  const atMin = disabled || date <= MIN_VIEW_DATE;
  const atMax = disabled || date >= MAX_VIEW_DATE;
  const prevDate = addDays(date, -1);
  const nextDate = addDays(date, 1);

  const arrowBase =
    "inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-pill border border-field bg-surface-base px-3.5 text-ink-primary outline-none md:rounded-none md:border-0 md:px-4";
  const arrowInteractive = `${arrowBase} hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset`;
  const arrowDisabled = `${arrowBase} cursor-not-allowed text-ink-disabled`;

  const todayBase =
    "inline-flex h-11 min-w-11 items-center justify-center rounded-pill border border-field bg-surface-base px-3.5 text-sm whitespace-nowrap md:rounded-none md:border-0 md:border-l md:border-hairline md:px-4";

  return (
    <div
      data-todo-date-nav=""
      aria-disabled={disabled ? "true" : undefined}
      className={`inline-flex items-center gap-2 md:gap-0 md:overflow-hidden md:rounded-pill md:border md:border-hairline md:bg-surface-base ${
        disabled ? "pointer-events-none opacity-40" : ""
      }`}
    >
      {atMin ? (
        <span
          role="link"
          aria-disabled="true"
          aria-label={t("todo.dateNav.prevDay")}
          className={arrowDisabled}
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-5"
            strokeWidth={2}
          />
        </span>
      ) : (
        <Link
          href={dateHref(prevDate, today)}
          aria-label={t("todo.dateNav.prevDay")}
          className={arrowInteractive}
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-5"
            strokeWidth={2}
          />
        </Link>
      )}

      {disabled || isToday ? (
        <span
          aria-current={!disabled && isToday ? "date" : undefined}
          aria-disabled={disabled ? "true" : undefined}
          className={`${todayBase} font-medium text-ink-secondary md:font-semibold`}
        >
          {t("todo.dateNav.today")}
        </span>
      ) : (
        <Link
          href="/todo"
          className={`${todayBase} font-semibold text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset`}
        >
          {t("todo.dateNav.today")}
        </Link>
      )}

      {atMax ? (
        <span
          role="link"
          aria-disabled="true"
          aria-label={t("todo.dateNav.nextDay")}
          className={`${arrowDisabled} md:border-l md:border-hairline`}
        >
          <ChevronRight
            aria-hidden="true"
            className="size-5"
            strokeWidth={2}
          />
        </span>
      ) : (
        <Link
          href={dateHref(nextDate, today)}
          aria-label={t("todo.dateNav.nextDay")}
          className={`${arrowInteractive} md:border-l md:border-hairline`}
        >
          <ChevronRight
            aria-hidden="true"
            className="size-5"
            strokeWidth={2}
          />
        </Link>
      )}
    </div>
  );
}
