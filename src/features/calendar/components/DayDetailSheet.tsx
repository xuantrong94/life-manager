"use client";

import { Sheet } from "@/components/shared/Sheet";
import type { EventOccurrence, EventRecord } from "@/features/calendar/logic";
import type { CalendarItem } from "@/lib/aggregate-types";
import { formatLongDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { EventList } from "./EventList";
import { QuickEventInput } from "./QuickEventInput";

type Props = {
  open: boolean;
  /** Ngày đang xem (`YYYY-MM-DD`); giữ nguyên khi đang đóng để nội dung không nháy. */
  date: string;
  onClose: () => void;
  events: (EventRecord | EventOccurrence)[];
  bills: CalendarItem[];
  allTypesOff: boolean;
  onEdit: (event: EventRecord) => void;
  onMoreDetails: (date: string, title: string) => void;
  /** Ô ngày nhận lại tiêu điểm khi nút mở không còn trên trang. */
  fallbackFocus?: () => HTMLElement | null;
};

/**
 * Chi tiết một ngày trên `/calendar` (feat-0088), dựng trên `Sheet`: hộp thoại từ 768px, drawer dưới 768px.
 * Gồm tiêu đề ngày, số mục, ô nhập nhanh Sự kiện cả ngày và danh sách Sự kiện + Hóa đơn theo chip đang bật.
 */
export function DayDetailSheet({
  open,
  date,
  onClose,
  events,
  bills,
  allTypesOff,
  onEdit,
  onMoreDetails,
  fallbackFocus,
}: Props) {
  const count = allTypesOff ? 0 : events.length + bills.length;
  const description =
    count > 0
      ? t("calendar.dayDetail.itemCount").replace("{n}", String(count))
      : t("calendar.dayDetail.noItems");

  return (
    <Sheet
      className="DayDetailSheet"
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={formatLongDate(date)}
      description={description}
      fallbackFocus={fallbackFocus}
    >
      <div className="flex flex-col gap-3 px-4 pt-3">
        <QuickEventInput
          key={date}
          date={date}
          onMoreDetails={(title) => onMoreDetails(date, title)}
        />
        <EventList
          events={allTypesOff ? [] : events}
          bills={allTypesOff ? [] : bills}
          date={date}
          allTypesOff={allTypesOff}
          onEdit={onEdit}
        />
      </div>
    </Sheet>
  );
}
