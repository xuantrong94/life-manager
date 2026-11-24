"use client";

import { CalendarDays, Plus, Repeat } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  describeEventDay,
  describeEventRepeat,
  type EventOccurrence,
  type EventRecord,
} from "@/features/calendar/logic";
import type { EventColor } from "@/features/calendar/schema";
import { t } from "@/lib/i18n/vi";
import { EventRowMenu } from "./EventRowMenu";
import { EventSheet } from "./EventSheet";

type Props = {
  events: (EventRecord | EventOccurrence)[];
  date: string;
  formattedDate: string;
  /** Khi người dùng đã tắt hết chip loại mục lịch (`?types=none`), hiện câu nhắc bật lại thay vì trạng thái rỗng thường. */
  allTypesOff?: boolean;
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
 * Danh sách Sự kiện của ngày đang chọn đặt dưới lưới trên trang /calendar (Story 2.5 + 2.6 + 2.7):
 * gồm tiêu đề ngày đang chọn (`h2`), nút "Thêm sự kiện", danh sách hàng có dải màu (`card-*`) +
 * tiêu đề + dòng phụ (biểu tượng lặp + `describeEventRepeat` + `describeEventDay`) + menu ⋯ (EventRowMenu),
 * chạm tiêu đề mở sửa, trạng thái rỗng "Chưa có sự kiện" + nút "Thêm sự kiện", hoặc câu nhắc khi đã tắt hết chip loại.
 */
export function EventList({
  events,
  date,
  formattedDate,
  allTypesOff = false,
}: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<EventRecord | null>(null);

  return (
    <section
      data-calendar-day-section=""
      aria-labelledby="calendar-selected-day-heading"
      className="mt-4"
    >
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h2
          id="calendar-selected-day-heading"
          aria-live="polite"
          className="text-lg font-semibold text-ink-primary"
        >
          {formattedDate}
        </h2>
        {!allTypesOff && events.length > 0 ? (
          <Button
            type="button"
            requiresOnline
            onClick={() => setAddOpen(true)}
            className="shrink-0 cursor-pointer"
          >
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("calendar.addButton")}</span>
          </Button>
        ) : null}
      </div>

      {allTypesOff ? (
        <div
          data-calendar-types-off=""
          className="rounded-card border border-dashed border-field px-5 py-6 text-center"
        >
          <p className="text-base text-ink-secondary">
            {t("calendar.types.allOffHint")}
          </p>
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={t("calendar.emptyTitle")}
          message={t("calendar.emptyMessage")}
          titleAs="p"
          action={
            <Button
              type="button"
              requiresOnline
              onClick={() => setAddOpen(true)}
              className="cursor-pointer"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("calendar.addButton")}</span>
            </Button>
          }
        />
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
                  className={`mr-1 h-11 w-3.5 shrink-0 rounded-[7px] border border-field ${COLOR_SWATCH_CLASSES[item.color]}`}
                />
                <button
                  type="button"
                  onClick={() => setEditing(item)}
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
                    <p className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary">
                      {item.note}
                    </p>
                  ) : null}
                </button>
                <EventRowMenu
                  event={item}
                  onEdit={(target) => setEditing(target)}
                />
              </li>
            );
          })}
        </ul>
      )}

      <EventSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultDate={date}
      />

      <EventSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        event={editing}
        defaultDate={date}
      />
    </section>
  );
}
