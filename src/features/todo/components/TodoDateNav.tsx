import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { addDays } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

const MIN_VIEW_DATE = "2000-01-01";
const MAX_VIEW_DATE = "2100-12-31";

type Props = {
  date: string;
  today: string;
};

function dateHref(targetDate: string, today: string): string {
  return targetDate === today ? "/todo" : `/todo?date=${targetDate}`;
}

/**
 * Thanh chuyển ngày ‹ Hôm nay › trên trang /todo (UX-DR6):
 * các nút ‹ và › là liên kết 44×44px có aria-label Ngày trước / Ngày sau,
 * vô hiệu khi ở biên 2000-01-01 hoặc 2100-12-31; nút Hôm nay mờ khi đang xem đúng ngày hôm nay.
 */
export function TodoDateNav({ date, today }: Props) {
  const isToday = date === today;
  const atMin = date <= MIN_VIEW_DATE;
  const atMax = date >= MAX_VIEW_DATE;
  const prevDate = addDays(date, -1);
  const nextDate = addDays(date, 1);

  const arrowClass =
    "grid size-11 shrink-0 place-items-center rounded-pill border border-field bg-surface-base text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent";
  const disabledArrowClass =
    "grid size-11 shrink-0 cursor-not-allowed place-items-center rounded-pill border border-field bg-surface-base text-ink-disabled opacity-60";

  return (
    <div className="mb-3 flex items-center gap-2">
      {atMin ? (
        <span
          role="link"
          aria-disabled="true"
          aria-label={t("todo.dateNav.prevDay")}
          className={disabledArrowClass}
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </span>
      ) : (
        <Link
          href={dateHref(prevDate, today)}
          aria-label={t("todo.dateNav.prevDay")}
          className={arrowClass}
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </Link>
      )}

      {isToday ? (
        <span
          aria-current="date"
          className="inline-flex min-h-11 items-center rounded-pill border border-field bg-surface-base px-4 text-[0.9375rem] text-ink-secondary"
        >
          {t("todo.dateNav.today")}
        </span>
      ) : (
        <Link
          href="/todo"
          className="inline-flex min-h-11 items-center rounded-pill border border-field bg-surface-base px-4 text-[0.9375rem] font-semibold text-ink-primary outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("todo.dateNav.today")}
        </Link>
      )}

      {atMax ? (
        <span
          role="link"
          aria-disabled="true"
          aria-label={t("todo.dateNav.nextDay")}
          className={disabledArrowClass}
        >
          <ChevronRight
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </span>
      ) : (
        <Link
          href={dateHref(nextDate, today)}
          aria-label={t("todo.dateNav.nextDay")}
          className={arrowClass}
        >
          <ChevronRight
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </Link>
      )}
    </div>
  );
}
