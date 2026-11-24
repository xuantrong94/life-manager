import { addMonths, isoWeekday } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import {
  type CalendarView,
  EVENT_COLORS,
  type EventColor,
} from "./schema";

export type EventRecord = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  color: EventColor;
  note: string | null;
  createdAt: Date;
};

export type CalendarCell = {
  date: string;
  inMonth: boolean;
  inRange: boolean;
};

const DAY_MS = 86_400_000;
const MIN_CALENDAR_DATE = "2000-01-01";
const MAX_CALENDAR_DATE = "2100-12-31";

function parseUtcMidnight(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function formatUtcDate(utcMs: number): string {
  const dt = new Date(utcMs);
  const y = String(dt.getUTCFullYear()).padStart(4, "0");
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Cộng/trừ `n` ngày dương lịch theo UTC không kẹp biên 2000..2100 (dùng cho ô đệm của lưới). */
function addDaysUnclamped(date: string, n: number): string {
  return formatUtcDate(parseUtcMidnight(date) + n * DAY_MS);
}

function isInAllowedRange(date: string): boolean {
  return date >= MIN_CALENDAR_DATE && date <= MAX_CALENDAR_DATE;
}

/** Số ngày dương lịch từ `fromDate` tới `toDate` (`toDate === fromDate` → `0`), độc lập múi giờ máy. */
function diffDays(fromDate: string, toDate: string): number {
  return Math.round(
    (parseUtcMidnight(toDate) - parseUtcMidnight(fromDate)) / DAY_MS,
  );
}

function normalizeTimeDisplay(time: string | null | undefined): string | null {
  if (!time) return null;
  const trimmed = time.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, 5);
}

function colorLabel(color: string): string {
  const key = (EVENT_COLORS as readonly string[]).includes(color)
    ? (color as EventColor)
    : "green";
  return t(`calendar.colors.${key}` as const);
}

/**
 * Giờ bắt đầu hiệu lực của một Sự kiện trong ngày `date` để sắp xếp:
 * - Sự kiện cả ngày (`allDay = true`): `null`
 * - Sự kiện một ngày hoặc ngày đầu của Sự kiện nhiều ngày (`date === startDate`): `startTime` (nếu có)
 * - Ngày giữa hoặc ngày cuối của Sự kiện nhiều ngày (`date > startDate`): `null` (xếp nhóm đầu cùng Sự kiện cả ngày)
 */
function effectiveStartTimeOnDate(
  event: Pick<
    EventRecord,
    "startDate" | "endDate" | "startTime" | "allDay"
  >,
  date?: string,
): string | null {
  if (event.allDay) return null;
  if (date && date > event.startDate) return null;
  return normalizeTimeDisplay(event.startTime);
}

/**
 * Sắp xếp danh sách Sự kiện trong ngày `date` (AD-6):
 * 1) Nhóm "cả ngày hoặc không có giờ bắt đầu trong ngày" xếp trước,
 * 2) Nhóm có giờ bắt đầu trong ngày xếp sau theo giờ tăng dần (`HH:mm`),
 * 3) Cùng nhóm / cùng giờ xếp theo `createdAt` tăng dần.
 */
export function sortEvents<
  T extends Pick<
    EventRecord,
    "startDate" | "endDate" | "startTime" | "allDay" | "createdAt"
  >,
>(items: readonly T[], date?: string): T[] {
  return [...items].sort((a, b) => {
    const ta = effectiveStartTimeOnDate(a, date);
    const tb = effectiveStartTimeOnDate(b, date);
    if (!ta && tb) return -1;
    if (ta && !tb) return 1;
    if (ta && tb && ta !== tb) {
      return ta.localeCompare(tb);
    }
    return a.createdAt.getTime() - b.createdAt.getTime();
  });
}

/**
 * Tạo dòng phụ tiếng Việt cho một Sự kiện khi hiển thị ở ngày `date` (`YYYY-MM-DD`) (AD-6):
 * - Sự kiện một ngày (`startDate === endDate`):
 *   - `allDay` hoặc không có `startTime` → `"Cả ngày · <Tên màu>"`
 *   - Có `startTime` và `endTime` → `"09:00–10:30 · <Tên màu>"`
 *   - Chỉ có `startTime` → `"14:00 · <Tên màu>"`
 * - Sự kiện nhiều ngày (`endDate > startDate`, tổng `n` ngày, ngày thứ `k = date − startDate + 1`):
 *   - `allDay` → `"Cả ngày · Ngày k/n · <Tên màu>"`
 *   - Không `allDay`:
 *     - Ngày đầu (`k = 1`): có `startTime` → `"Ngày 1/n · từ HH:mm · <Tên màu>"`, không có → `"Ngày 1/n · Cả ngày · <Tên màu>"`
 *     - Ngày cuối (`k = n`): có `endTime` → `"Ngày n/n · đến HH:mm · <Tên màu>"`, không có → `"Ngày n/n · Cả ngày · <Tên màu>"`
 *     - Ngày giữa (`1 < k < n`) → `"Ngày k/n · Cả ngày · <Tên màu>"`
 */
export function describeEventDay(
  event: Pick<
    EventRecord,
    | "startDate"
    | "endDate"
    | "startTime"
    | "endTime"
    | "allDay"
    | "color"
  >,
  date: string,
): string {
  const start = normalizeTimeDisplay(event.startTime);
  const end = normalizeTimeDisplay(event.endTime);
  const cName = colorLabel(event.color);
  const totalDays = diffDays(event.startDate, event.endDate) + 1;

  if (totalDays <= 1) {
    if (event.allDay || !start) {
      return `${t("calendar.meta.allDay")} · ${cName}`;
    }
    const timePart = end ? `${start}–${end}` : start;
    return `${timePart} · ${cName}`;
  }

  const rawIndex = diffDays(event.startDate, date) + 1;
  const k = Math.min(Math.max(rawIndex, 1), totalDays);
  const dayLabel = t("calendar.meta.dayOfTotal")
    .replace("{k}", String(k))
    .replace("{n}", String(totalDays));

  if (event.allDay) {
    return `${t("calendar.meta.allDay")} · ${dayLabel} · ${cName}`;
  }

  if (k === 1 && start) {
    const fromLabel = t("calendar.meta.fromTime").replace("{time}", start);
    return `${dayLabel} · ${fromLabel} · ${cName}`;
  }
  if (k === totalDays && end) {
    const untilLabel = t("calendar.meta.untilTime").replace("{time}", end);
    return `${dayLabel} · ${untilLabel} · ${cName}`;
  }

  return `${dayLabel} · ${t("calendar.meta.allDay")} · ${cName}`;
}

/**
 * Dựng lưới tháng cố định 6 hàng × 7 cột = 42 ô cho tháng chứa `date` (`YYYY-MM-DD`),
 * bắt đầu từ Thứ Hai của tuần chứa ngày mùng 1 của tháng đó (AD-6).
 * Ô ngoài `2000-01-01..2100-12-31` có `inRange = false`.
 */
export function buildMonthGrid(date: string): CalendarCell[] {
  const monthPrefix = date.slice(0, 7);
  const firstOfMonth = `${monthPrefix}-01`;
  const offset = isoWeekday(firstOfMonth) - 1;
  const startDate = addDaysUnclamped(firstOfMonth, -offset);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = addDaysUnclamped(startDate, i);
    cells.push({
      date: d,
      inMonth: d.slice(0, 7) === monthPrefix,
      inRange: isInAllowedRange(d),
    });
  }
  return cells;
}

/**
 * Dựng 7 ô ngày (Thứ Hai → Chủ nhật) của tuần chứa `date` (`YYYY-MM-DD`) (AD-6).
 * `inMonth` là `true` nếu ngày đó cùng tháng với `date`; `inRange` kiểm trong `2000-01-01..2100-12-31`.
 */
export function buildWeekDays(date: string): CalendarCell[] {
  const monthPrefix = date.slice(0, 7);
  const offset = isoWeekday(date) - 1;
  const startDate = addDaysUnclamped(date, -offset);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 7; i += 1) {
    const d = addDaysUnclamped(startDate, i);
    cells.push({
      date: d,
      inMonth: d.slice(0, 7) === monthPrefix,
      inRange: isInAllowedRange(d),
    });
  }
  return cells;
}

/**
 * Nhóm danh sách Sự kiện theo từng ngày trong khoảng `[from, to]` (`YYYY-MM-DD`) (AD-6):
 * mỗi Sự kiện xuất hiện ở mọi ngày trong giao của `[event.startDate, event.endDate]` và `[from, to]`,
 * danh sách của mỗi ngày được sắp bằng `sortEvents(items, day)`.
 */
export function groupEventsByDate(
  events: readonly EventRecord[],
  from: string,
  to: string,
): Record<string, EventRecord[]> {
  const buckets: Record<string, EventRecord[]> = {};
  if (from > to) return buckets;

  for (const ev of events) {
    const s = ev.startDate > from ? ev.startDate : from;
    const e = ev.endDate < to ? ev.endDate : to;
    if (s > e) continue;
    const span = diffDays(s, e);
    for (let i = 0; i <= span; i += 1) {
      const d = addDaysUnclamped(s, i);
      const list = buckets[d];
      if (list) {
        list.push(ev);
      } else {
        buckets[d] = [ev];
      }
    }
  }

  for (const [d, list] of Object.entries(buckets)) {
    buckets[d] = sortEvents(list, d);
  }
  return buckets;
}

/**
 * Dịch ngày đang chọn theo chế độ xem (`"month"` hoặc `"week"`) và hướng `dir` (`-1` | `1`) (AD-6):
 * - `"month"`: cộng/trừ `dir` tháng (tự kẹp về ngày cuối tháng khi tháng đích ngắn hơn, ví dụ `31/01 → 28/02` hoặc `29/02`)
 * - `"week"`: cộng/trừ `dir * 7` ngày
 * Trả về `null` nếu ngày kết quả nằm ngoài `2000-01-01..2100-12-31`.
 */
export function shiftCalendarDate(
  date: string,
  view: CalendarView,
  dir: -1 | 1,
): string | null {
  const next =
    view === "month"
      ? addMonths(date, dir)
      : addDaysUnclamped(date, dir * 7);
  if (!isInAllowedRange(next)) {
    return null;
  }
  return next;
}
