"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useEditFromUrl } from "@/components/shared/useEditFromUrl";
import {
  type CalendarCell,
  type EventRecord,
  shiftCalendarDate,
} from "@/features/calendar/logic";
import type { CalendarView, EventColor } from "@/features/calendar/schema";
import type { CalendarItem, CalendarItemSource } from "@/lib/aggregate-types";
import { addDays, formatLongDate, isoWeekday } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { CalendarWeekCards } from "./CalendarWeekCards";
import { buildCalendarHref } from "./CalendarToolbar";
import { DayDetailSheet } from "./DayDetailSheet";
import { EventSheet } from "./EventSheet";

type Props = {
  view: CalendarView;
  cells: readonly CalendarCell[];
  selectedDate: string;
  today: string;
  types: readonly CalendarItemSource[];
  eventsByDate: Record<string, EventRecord[]>;
  billsByDate?: Record<string, CalendarItem[]>;
  /** Người dùng đã tắt hết chip loại mục lịch. */
  allTypesOff?: boolean;
};

const WEEKDAY_HEADER_KEYS = [
  "calendar.weekdays.d1",
  "calendar.weekdays.d2",
  "calendar.weekdays.d3",
  "calendar.weekdays.d4",
  "calendar.weekdays.d5",
  "calendar.weekdays.d6",
  "calendar.weekdays.d7",
] as const;

const DOT_COLOR_CLASSES: Record<EventColor, string> = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  pink: "bg-card-pink",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
};

const LABEL_COLOR_CLASSES: Record<EventColor, string> = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  pink: "bg-card-pink",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
};

const BILL_DOT_CLASS = "bg-ink-secondary";
const BILL_LABEL_CLASS = "border-l-4 border-l-ink-secondary bg-surface-base";

function dayNumber(date: string): number {
  return Number(date.split("-")[2]);
}

/**
 * Lưới lịch tháng (6 hàng × 7 cột = 42 ô) hoặc tuần (7 cột) trên `/calendar` (UX-DR12, UX-DR13, NFR-4, Story 2.6):
 * - `role="grid"`, mỗi hàng `role="row"`, mỗi ô `role="gridcell"`
 * - Điện thoại (`< 768px`): lưới ẩn, thay bằng CalendarWeekCards (7 card của tuần chứa ngày đang xem, feat-0089)
 * - Desktop (`>= 768px`): chế độ tháng hiện tối đa 3 nhãn có viền màu + `"+n nữa"`; chế độ tuần hiện đủ nhãn
 * - Ô ngày hôm nay có vòng tròn `bg-accent text-on-accent` và `aria-current="date"`
 * - Ô đang chọn có viền `border-accent`, nền `bg-card-green` và `aria-selected="true"`
 * - Ô ngoài tháng có chữ `text-ink-secondary` (đạt tương phản AA >= 4,5:1), vẫn chạm để xem chi tiết ngày
 * - Chạm, Enter hoặc Space trên ô mở DayDetailSheet (hộp thoại / drawer) và đồng bộ `?date=` khi ô thuộc kỳ đang xem (feat-0088)
 * - Ô ngoài biên `2000-01-01..2100-12-31` (`inRange = false`) không chạm được (`aria-disabled="true"`)
 * - Roving tabindex (đúng 1 ô `tabIndex={0}`, các ô khác `tabIndex={-1}`) + phím mũi tên ±1/±7 ngày, Home/End, PageUp/PageDown, Enter/Space.
 */
export function CalendarGrid({
  view,
  cells,
  selectedDate,
  today,
  types,
  eventsByDate,
  billsByDate = {},
  allTypesOff = false,
}: Props) {
  const router = useRouter();
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocusDateRef = useRef<string | null>(null);

  const [focusedDate, setFocusedDate] = useState(selectedDate);
  // Ngày đang chọn phía client: chạm ô đổi ngay, không chờ máy chủ (feat-0088).
  const [activeDate, setActiveDate] = useState(selectedDate);
  const [prevSelected, setPrevSelected] = useState(selectedDate);
  if (prevSelected !== selectedDate) {
    setPrevSelected(selectedDate);
    setFocusedDate(selectedDate);
    setActiveDate(selectedDate);
  }

  // Chi tiết ngày và các sheet mở từ đó. Mở sheet Sự kiện thì đóng chi tiết ngày (dùng lại mục lịch sử
  // của Sheet), đóng sheet Sự kiện thì mở lại chi tiết ngày.
  const [dayOpen, setDayOpen] = useState(false);
  const [dayDate, setDayDate] = useState(selectedDate);
  const [returnToDay, setReturnToDay] = useState(false);
  const [editing, setEditing] = useState<EventRecord | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addDraft, setAddDraft] = useState({ date: selectedDate, title: "" });

  useEditFromUrl(
    (id) => {
      for (const list of Object.values(eventsByDate)) {
        const found = list.find((item) => item.id === id);
        if (found) return found;
      }
      return null;
    },
    (item) => {
      setReturnToDay(false);
      setEditing(item);
    },
  );

  function openDay(cell: CalendarCell) {
    setActiveDate(cell.date);
    setFocusedDate(cell.date);
    setDayDate(cell.date);
    setDayOpen(true);
    // Đồng bộ ?date= khi ngày thuộc kỳ đang hiển thị (không tải lại trang); ô ngoài tháng giữ địa chỉ cũ
    // để địa chỉ luôn khớp tháng đang thấy.
    if (view === "week" || cell.inMonth) {
      const href = buildCalendarHref({ view, date: cell.date, today, types });
      const url = new URL(window.location.href);
      const next = new URL(href, url.origin);
      if (next.search !== url.search) {
        window.history.replaceState(
          window.history.state,
          "",
          `${next.pathname}${next.search}`,
        );
      }
    }
  }

  /** Ô lưới (từ 768px) hoặc card tuần (điện thoại) đang hiển thị của một ngày. */
  function dayCellElement(date: string): HTMLElement | null {
    const candidates = document.querySelectorAll<HTMLElement>(
      `[data-calendar-date="${date}"], [data-calendar-card-date="${date}"]`,
    );
    for (const el of candidates) {
      if (el.offsetParent !== null) return el;
    }
    return null;
  }

  // Đảm bảo luôn có đúng 1 ô hợp lệ trong lưới giữ tabIndex={0}
  const activeTabbableDate = cells.some(
    (c) => c.inRange && c.date === focusedDate,
  )
    ? focusedDate
    : cells.some((c) => c.inRange && c.date === selectedDate)
      ? selectedDate
      : (cells.find((c) => c.inRange)?.date ?? selectedDate);

  useEffect(() => {
    const target = pendingFocusDateRef.current;
    if (!target) return;
    const el = gridRef.current?.querySelector<HTMLElement>(
      `[data-calendar-date="${target}"]`,
    );
    if (el) {
      pendingFocusDateRef.current = null;
      el.focus();
    }
  }, [cells, selectedDate]);

  function focusOrNavigate(targetDate: string) {
    const inCurrentGrid = cells.find((c) => c.date === targetDate && c.inRange);
    if (inCurrentGrid) {
      setFocusedDate(targetDate);
      const el = gridRef.current?.querySelector<HTMLElement>(
        `[data-calendar-date="${targetDate}"]`,
      );
      el?.focus();
      return;
    }
    if (targetDate < "2000-01-01" || targetDate > "2100-12-31") {
      return;
    }
    pendingFocusDateRef.current = targetDate;
    setFocusedDate(targetDate);
    router.push(
      buildCalendarHref({
        view,
        date: targetDate,
        today,
        types,
      }),
      { scroll: false },
    );
  }

  function handleKeyDown(
    e: React.KeyboardEvent<HTMLElement>,
    cellDate: string,
  ) {
    let nextDate: string | null = null;
    if (e.key === "ArrowLeft") {
      const candidate = addDays(cellDate, -1);
      if (candidate !== cellDate) nextDate = candidate;
    } else if (e.key === "ArrowRight") {
      const candidate = addDays(cellDate, 1);
      if (candidate !== cellDate) nextDate = candidate;
    } else if (e.key === "ArrowUp") {
      const candidate = addDays(cellDate, -7);
      if (candidate !== cellDate) nextDate = candidate;
    } else if (e.key === "ArrowDown") {
      const candidate = addDays(cellDate, 7);
      if (candidate !== cellDate) nextDate = candidate;
    } else if (e.key === "Home") {
      const wd = isoWeekday(cellDate);
      nextDate = addDays(cellDate, -(wd - 1));
    } else if (e.key === "End") {
      const wd = isoWeekday(cellDate);
      nextDate = addDays(cellDate, 7 - wd);
    } else if (e.key === "PageUp") {
      nextDate = shiftCalendarDate(cellDate, view, -1);
    } else if (e.key === "PageDown") {
      nextDate = shiftCalendarDate(cellDate, view, 1);
    }

    if (nextDate !== null) {
      e.preventDefault();
      focusOrNavigate(nextDate);
    }
  }

  const rows: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }

  return (
    <div className="CalendarGrid">
      <div
        ref={gridRef}
        className="hidden md:block"
        role="grid"
        aria-label={t("calendar.grid.label")}
        data-calendar-grid={view}
      >
        <div
          role="row"
          className={`mb-1 grid grid-cols-7 text-center text-xs font-semibold text-ink-secondary ${
            view === "week" ? "md:hidden" : ""
          }`}
        >
          {WEEKDAY_HEADER_KEYS.map((key) => (
            <div key={key} role="columnheader" className="py-1">
              {t(key)}
            </div>
          ))}
        </div>

        <div
          className={
            view === "month"
              ? "flex flex-col gap-0.5 md:gap-0 md:overflow-hidden md:rounded-card md:border md:border-hairline"
              : "flex flex-col gap-0.5 md:gap-0 md:overflow-hidden md:rounded-card md:border md:border-hairline"
          }
        >
          {rows.map((row, rowIdx) => (
            <div
              key={row[0]?.date ?? rowIdx}
              role="row"
              className="grid grid-cols-7 gap-0.5 md:gap-0"
            >
              {row.map((cell, colIdx) => {
                // Sự kiện đứng trước, Hóa đơn (màu trung tính cố định) đứng sau.
                const items = cell.inRange
                  ? [
                      ...(eventsByDate[cell.date] ?? []).map((ev) => ({
                        key: ev.id,
                        title: ev.title,
                        dotClass: DOT_COLOR_CLASSES[ev.color],
                        labelClass: LABEL_COLOR_CLASSES[ev.color],
                      })),
                      ...(billsByDate[cell.date] ?? []).map((bill) => ({
                        key: `${bill.source}:${bill.sourceId}`,
                        title: bill.title,
                        dotClass: BILL_DOT_CLASS,
                        labelClass: BILL_LABEL_CLASS,
                      })),
                    ]
                  : [];
                const isToday = cell.date === today;
                const isSelected = cell.date === activeDate;
                const isTabbable = cell.date === activeTabbableDate;
                const num = dayNumber(cell.date);
                const label = t("calendar.grid.cellLabel")
                  .replace("{date}", formatLongDate(cell.date))
                  .replace("{n}", String(items.length));

                const visibleDots = items.slice(0, 3);
                const extraDots = Math.max(0, items.length - 3);
                const visibleLabels =
                  view === "week" ? items : items.slice(0, 3);
                const extraLabels =
                  view === "week" ? 0 : Math.max(0, items.length - 3);

                const desktopCellClass =
                  view === "month"
                    ? "md:min-h-[104px] md:items-stretch md:rounded-none md:border-0 md:border-r md:border-b md:border-hairline md:p-1.5 md:last:border-r-0"
                    : "md:min-h-[260px] md:items-stretch md:rounded-none md:border-0 md:border-r md:border-hairline md:p-2 md:last:border-r-0";

                const selectedClass = isSelected
                  ? "border-accent bg-card-green md:outline md:outline-2 md:-outline-offset-2 md:outline-accent"
                  : "border-transparent bg-surface-base hover:bg-surface-subtle";

                const textToneClass = !cell.inRange
                  ? "text-ink-disabled"
                  : cell.inMonth
                    ? "text-ink-primary"
                    : "text-ink-secondary";

                const innerContent = (
                  <>
                    {view === "week" ? (
                      <span
                        aria-hidden="true"
                        className="hidden text-xs font-semibold text-ink-secondary md:block"
                      >
                        {t(WEEKDAY_HEADER_KEYS[colIdx])}
                      </span>
                    ) : null}
                    <span
                      aria-hidden="true"
                      className={`grid size-7 place-items-center rounded-full text-[0.9375rem] md:self-start ${
                        isToday
                          ? "bg-accent font-semibold text-on-accent"
                          : "font-medium"
                      }`}
                    >
                      {num}
                    </span>

                    {/* Điện thoại (< 768px): tối đa 3 chấm màu + "+n" */}
                    <span
                      aria-hidden="true"
                      data-calendar-dots=""
                      className="flex min-h-2 items-center gap-[3px] md:hidden"
                    >
                      {visibleDots.map((ev, idx) => (
                        <i
                          key={`${ev.key}:${idx}`}
                          className={`size-2 rounded-full border border-field ${ev.dotClass}`}
                        />
                      ))}
                      {extraDots > 0 ? (
                        <em className="text-[10px] not-italic text-ink-secondary">
                          {t("calendar.grid.moreDots").replace(
                            "{n}",
                            String(extraDots),
                          )}
                        </em>
                      ) : null}
                    </span>

                    {/* Desktop (>= 768px): nhãn chữ có viền màu (tháng tối đa 3 + "+n nữa", tuần hiện đủ) */}
                    <span
                      aria-hidden="true"
                      data-calendar-labels=""
                      className="hidden flex-col gap-1 md:flex"
                    >
                      {visibleLabels.map((ev, idx) => (
                        <span
                          key={`${ev.key}:${idx}`}
                          className={`truncate rounded-[6px] border border-field px-1.5 py-0.5 text-left text-xs leading-[1.3] text-ink-primary ${ev.labelClass}`}
                        >
                          {ev.title}
                        </span>
                      ))}
                      {extraLabels > 0 ? (
                        <span className="pl-1 text-left text-xs text-ink-secondary">
                          {t("calendar.grid.moreLabels").replace(
                            "{n}",
                            String(extraLabels),
                          )}
                        </span>
                      ) : null}
                    </span>
                  </>
                );

                return (
                  <div
                    key={cell.date}
                    role="gridcell"
                    aria-selected={isSelected}
                    className="flex"
                  >
                    {cell.inRange ? (
                      <button
                        type="button"
                        onClick={() => openDay(cell)}
                        data-calendar-date={cell.date}
                        data-in-month={cell.inMonth ? "true" : "false"}
                        tabIndex={isTabbable ? 0 : -1}
                        aria-label={label}
                        aria-current={isToday ? "date" : undefined}
                        onFocus={() => setFocusedDate(cell.date)}
                        onKeyDown={(e) => handleKeyDown(e, cell.date)}
                        className={`flex min-h-12 w-full cursor-pointer flex-col items-center gap-[3px] rounded-xl border px-0.5 py-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${desktopCellClass} ${selectedClass} ${textToneClass}`}
                      >
                        {innerContent}
                      </button>
                    ) : (
                      <span
                        data-calendar-date={cell.date}
                        data-in-month="false"
                        aria-disabled="true"
                        aria-label={label}
                        className={`flex min-h-12 w-full cursor-not-allowed flex-col items-center gap-[3px] rounded-xl border border-transparent px-0.5 py-1 opacity-50 ${desktopCellClass} ${textToneClass}`}
                      >
                        {innerContent}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <CalendarWeekCards
        date={selectedDate}
        today={today}
        activeDate={activeDate}
        eventsByDate={eventsByDate}
        billsByDate={billsByDate}
        allTypesOff={allTypesOff}
        onOpenDay={openDay}
      />

      <DayDetailSheet
        open={dayOpen}
        date={dayDate}
        onClose={() => setDayOpen(false)}
        events={eventsByDate[dayDate] ?? []}
        bills={billsByDate[dayDate] ?? []}
        allTypesOff={allTypesOff}
        onEdit={(event) => {
          setDayOpen(false);
          setReturnToDay(true);
          setEditing(event);
        }}
        onMoreDetails={(date, title) => {
          setDayOpen(false);
          setReturnToDay(true);
          setAddDraft({ date, title });
          setAddOpen(true);
        }}
        fallbackFocus={() => dayCellElement(dayDate)}
      />

      <EventSheet
        open={addOpen}
        onOpenChange={(next) => {
          setAddOpen(next);
          if (!next && returnToDay) setDayOpen(true);
        }}
        defaultDate={addDraft.date}
        defaultTitle={addDraft.title}
      />

      <EventSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (next) return;
          setEditing(null);
          if (returnToDay) setDayOpen(true);
        }}
        event={editing}
        defaultDate={dayDate}
      />
    </div>
  );
}
