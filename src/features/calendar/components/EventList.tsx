"use client";

import { ReceiptText, Repeat } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  describeEventDay,
  describeEventRepeat,
  type EventOccurrence,
  type EventRecord,
} from "@/features/calendar/logic";
import type { EventColor } from "@/features/calendar/schema";
import type { CalendarItem } from "@/lib/aggregate-types";
import { t } from "@/lib/i18n/vi";
import { EventRowMenu } from "./EventRowMenu";

type Props = {
  events: (EventRecord | EventOccurrence)[];
  /** Mục lịch chỉ đọc từ Hóa đơn trong ngày. */
  bills?: CalendarItem[];
  date: string;
  /** Khi người dùng đã tắt hết chip loại mục lịch (`?types=none`), hiện câu nhắc bật lại thay vì trạng thái rỗng thường. */
  allTypesOff?: boolean;
  /** Mở sheet sửa Sự kiện (do DayDetailSheet điều phối). */
  onEdit: (event: EventRecord) => void;
};

const COLOR_SWATCH_CLASSES: Record<EventColor, string> = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  pink: "bg-card-pink",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
};

/**
 * Danh sách Mục lịch của một ngày trong DayDetailSheet (Story 2.5–2.7, feat-0088):
 * hàng Sự kiện có thanh màu (`card-*`), tiêu đề, dòng phụ (biểu tượng lặp + `describeEventRepeat` + `describeEventDay`),
 * ghi chú tối đa 3 dòng và menu ⋯ (EventRowMenu); Hóa đơn chỉ đọc có nhãn "Hóa đơn" mở tab Hóa đơn;
 * rỗng hiện "Chưa có sự kiện trong ngày này.", tắt hết chip thì hiện câu nhắc bật lại.
 */
export function EventList({
  events,
  bills = [],
  date,
  allTypesOff = false,
  onEdit,
}: Props) {
  return (
    <div className="EventList">
      {allTypesOff ? (
        <div
          data-calendar-types-off=""
          className="rounded-card border border-dashed border-field px-5 py-6 text-center"
        >
          <p className="text-base text-ink-secondary">
            {t("calendar.types.allOffHint")}
          </p>
        </div>
      ) : events.length === 0 && bills.length === 0 ? (
        <p
          data-calendar-day-empty=""
          className="rounded-card border border-dashed border-field px-5 py-6 text-center text-base text-ink-secondary"
        >
          {t("calendar.dayDetail.empty")}
        </p>
      ) : (
        <ul className="overflow-hidden rounded-card border border-hairline">
          {events.map((item) => {
            const subline = describeEventDay(item, date);
            const repeatSummary = describeEventRepeat(item);
            const occStart =
              "occurrenceStart" in item && item.occurrenceStart
                ? item.occurrenceStart
                : date;
            return (
              <li
                key={`${item.id}:${occStart}`}
                className="flex min-h-14 items-center gap-2 border-t border-hairline py-1.5 pr-1 pl-3 first:border-t-0"
              >
                <span
                  aria-hidden="true"
                  className={`mr-1 h-control w-3.5 shrink-0 rounded-[7px] border border-field ${COLOR_SWATCH_CLASSES[item.color]}`}
                />
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="min-w-0 flex-1 cursor-pointer rounded-control py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <p className="truncate text-base font-medium text-ink-primary">
                    {item.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[0.8125rem] text-ink-secondary">
                    {repeatSummary ? (
                      <>
                        <Repeat
                          aria-hidden="true"
                          className="size-3.5 shrink-0"
                          strokeWidth={1.75}
                        />
                        <span className="truncate">
                          {repeatSummary} · {subline}
                        </span>
                      </>
                    ) : (
                      <span className="truncate">{subline}</span>
                    )}
                  </p>
                  {item.note ? (
                    <p className="mt-1 line-clamp-3 text-[0.8125rem] break-words whitespace-pre-line text-ink-secondary">
                      {item.note}
                    </p>
                  ) : null}
                </button>
                <EventRowMenu event={item} onEdit={onEdit} />
              </li>
            );
          })}
          {bills.map((bill) => (
            <li
              key={`${bill.source}:${bill.sourceId}`}
              data-calendar-bill={bill.sourceId}
              className="border-t border-l-4 border-t-hairline border-l-ink-secondary first:border-t-0"
            >
              <Link
                href={bill.href ?? "/finance?tab=bills"}
                aria-label={bill.ariaLabel ?? bill.title}
                className="flex min-h-14 items-center gap-3 py-1.5 pr-3 pl-2 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
              >
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-card-green text-ink-primary"
                >
                  <ReceiptText className="size-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="min-w-0 text-base font-medium break-words text-ink-primary">
                      {bill.title}
                    </span>
                    <Badge variant="outline">{t("todo.tags.bill")}</Badge>
                  </span>
                  <span className="mt-0.5 block text-[0.8125rem] text-ink-secondary tabular-nums">
                    {bill.subtitle}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
