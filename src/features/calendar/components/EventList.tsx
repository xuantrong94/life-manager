"use client";

import { CalendarDays, Plus } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  describeEventDay,
  type EventRecord,
} from "@/features/calendar/logic";
import type { EventColor } from "@/features/calendar/schema";
import { t } from "@/lib/i18n/vi";
import { CalendarDayNav } from "./CalendarDayNav";
import { EventRowMenu } from "./EventRowMenu";
import { EventSheet } from "./EventSheet";

type Props = {
  events: EventRecord[];
  date: string;
  today: string;
  formattedDate: string;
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
 * Danh sách Sự kiện theo ngày trên trang /calendar (Story 2.5):
 * gồm tiêu đề "Lịch" + dòng phụ ngày dài, thanh chuyển ngày ‹ Hôm nay › (CalendarDayNav),
 * danh sách hàng có dải màu (`card-*`) + tiêu đề + dòng phụ `describeEventDay` (kèm tên màu) + menu ⋯ (EventRowMenu),
 * chạm tiêu đề mở sửa, và trạng thái rỗng "Chưa có sự kiện" + nút "Thêm sự kiện".
 */
export function EventList({ events, date, today, formattedDate }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<EventRecord | null>(null);

  return (
    <div className="max-w-[640px]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div aria-live="polite">
          <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
            {t("calendar.title")}
          </h1>
          <p className="text-base text-ink-secondary">{formattedDate}</p>
        </div>
        {events.length > 0 ? (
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

      <CalendarDayNav date={date} today={today} />

      {events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={t("calendar.emptyTitle")}
          message={t("calendar.emptyMessage")}
          titleAs="h2"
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
            return (
              <li
                key={item.id}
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
                  <p className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary">
                    {subline}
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
    </div>
  );
}
