import { addDays, addMonths, isoWeekday } from "@/lib/dates";
import { t, type ViKey } from "@/lib/i18n/vi";
import {
  type CalendarView,
  EVENT_COLORS,
  type EventColor,
  type EventRepeat,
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
  repeat?: EventRepeat | null;
  repeatDays?: number[] | null;
  repeatUntil?: string | null;
  createdAt: Date;
};

export type EventOccurrence = EventRecord & {
  occurrenceStart: string;
  occurrenceEnd: string;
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

const WEEKDAY_LABEL_KEYS: Record<number, ViKey> = {
  1: "calendar.weekdays.d1",
  2: "calendar.weekdays.d2",
  3: "calendar.weekdays.d3",
  4: "calendar.weekdays.d4",
  5: "calendar.weekdays.d5",
  6: "calendar.weekdays.d6",
  7: "calendar.weekdays.d7",
};

/**
 * Khoảng cách ngày tối thiểu giữa 2 lần xảy ra liên tiếp của một quy tắc lặp (AD-6):
 * - `null` / `undefined`: `Infinity` (không lặp)
 * - `"daily"`: `1`
 * - `"weekly"`: khoảng cách nhỏ nhất trên vòng 7 ngày giữa các thứ đã chọn (chọn 1 thứ → `7`; `[1, 3]` → `min(2, 5) = 2`)
 * - `"monthly"`: `28` (tháng ngắn nhất)
 * - `"yearly"`: `365` (năm thường)
 */
export function minRepeatGapDays(
  repeat: EventRepeat | null | undefined,
  repeatDays?: readonly number[] | null,
): number {
  if (!repeat) return Number.POSITIVE_INFINITY;
  if (repeat === "daily") return 1;
  if (repeat === "monthly") return 28;
  if (repeat === "yearly") return 365;
  if (repeat === "weekly") {
    const valid = Array.from(
      new Set(
        (repeatDays ?? []).filter(
          (n) => Number.isInteger(n) && n >= 1 && n <= 7,
        ),
      ),
    ).sort((a, b) => a - b);
    if (valid.length === 0) return 0;
    if (valid.length === 1) return 7;
    let minGap = 7;
    for (let i = 0; i < valid.length; i += 1) {
      const cur = valid[i];
      const next = i + 1 < valid.length ? valid[i + 1] : valid[0] + 7;
      const gap = next - cur;
      if (gap < minGap) minGap = gap;
    }
    return minGap;
  }
  return Number.POSITIVE_INFINITY;
}

/**
 * Kiểm tra tính hợp lệ của quy tắc lặp đối với độ dài Sự kiện (`startDate..endDate`) (AD-6):
 * - Nếu không lặp (`repeat = null`) → `null`
 * - `"weekly"` không có thứ hợp lệ → lỗi tại `repeatDays`
 * - `repeatUntil < startDate` → lỗi tại `repeatUntil`
 * - Độ dài `L = diffDays(startDate, endDate) + 1 > minRepeatGapDays(repeat, repeatDays)` →
 *   lỗi tại `repeat` kèm thông điệp tiếng Việt `"Sự kiện dài {L} ngày không thể lặp {chu kỳ} (tối đa {max} ngày)"`.
 */
export function validateEventRepeat(input: {
  startDate: string;
  endDate?: string | null;
  repeat?: EventRepeat | null;
  repeatDays?: readonly number[] | null;
  repeatUntil?: string | null;
}): {
  field: "repeat" | "repeatDays" | "repeatUntil";
  key: ViKey;
  message: string;
} | null {
  const repeat = input.repeat ?? null;
  if (!repeat) return null;

  if (repeat === "weekly") {
    const validDays = (input.repeatDays ?? []).filter(
      (n) => Number.isInteger(n) && n >= 1 && n <= 7,
    );
    if (validDays.length === 0) {
      return {
        field: "repeatDays",
        key: "calendar.errors.repeatDaysRequired",
        message: t("calendar.errors.repeatDaysRequired"),
      };
    }
  }

  if (input.repeatUntil && input.repeatUntil < input.startDate) {
    return {
      field: "repeatUntil",
      key: "calendar.errors.repeatUntilBeforeStart",
      message: t("calendar.errors.repeatUntilBeforeStart"),
    };
  }

  const effectiveEnd = input.endDate || input.startDate;
  const span = diffDays(input.startDate, effectiveEnd) + 1;
  const maxSpan = minRepeatGapDays(repeat, input.repeatDays);
  if (span > maxSpan) {
    const cycleLabel = t(`calendar.repeat.cycles.${repeat}` as const);
    const message = t("calendar.errors.repeatSpanExceedsCycle")
      .replace("{span}", String(span))
      .replace("{cycle}", cycleLabel)
      .replace("{max}", String(maxSpan));
    return {
      field: "repeat",
      key: "calendar.errors.repeatSpanExceedsCycle",
      message,
    };
  }

  return null;
}

/**
 * Mô tả ngắn quy tắc lặp bằng tiếng Việt để hiển thị ở dòng phụ của Sự kiện lặp (AD-6):
 * - Không lặp → `""`
 * - `"daily"` → `"Hằng ngày"`
 * - `"weekly"` → `"Hằng tuần · T2, T4"` (sắp thứ tự Thứ Hai → Chủ nhật)
 * - `"monthly"` → `"Hằng tháng · ngày 23"` (lấy số ngày dương của `startDate`)
 * - `"yearly"` → `"Hằng năm"`
 */
export function describeEventRepeat(
  event: Pick<EventRecord, "startDate" | "repeat" | "repeatDays">,
): string {
  const repeat = event.repeat ?? null;
  if (!repeat) return "";
  if (repeat === "daily") return t("calendar.repeat.daily");
  if (repeat === "yearly") return t("calendar.repeat.yearly");
  if (repeat === "monthly") {
    const dayNum = Number(event.startDate.split("-")[2]);
    return t("calendar.repeat.monthlySummary").replace(
      "{day}",
      String(dayNum),
    );
  }
  if (repeat === "weekly") {
    const valid = Array.from(
      new Set(
        (event.repeatDays ?? []).filter(
          (n) => Number.isInteger(n) && n >= 1 && n <= 7,
        ),
      ),
    ).sort((a, b) => a - b);
    if (valid.length === 0) return t("calendar.repeat.weekly");
    const labels = valid.map((d) => t(WEEKDAY_LABEL_KEYS[d]));
    return t("calendar.repeat.weeklySummary").replace(
      "{days}",
      labels.join(", "),
    );
  }
  return "";
}

/**
 * Mở rộng một Sự kiện (đơn hoặc lặp) thành danh sách các lần xảy ra (`EventOccurrence`)
 * có giao với khoảng `[from, to]` (`YYYY-MM-DD`) (AD-6):
 * - Sự kiện không lặp (`repeat = null`): trả tối đa 1 phần tử với `occurrenceStart = startDate`, `occurrenceEnd = endDate` nếu chồng lên `[from, to]`.
 * - Sự kiện lặp (`daily` | `weekly` | `monthly` | `yearly`):
 *   mỗi lần xảy ra có độ dài `L = diffDays(startDate, endDate) + 1` ngày,
 *   ngày bắt đầu `s` thỏa `s >= startDate`, `s <= repeatUntil` (nếu có), `s <= "2100-12-31"`,
 *   và đoạn `[s, s + L - 1]` giao với `[from, to]`.
 *   Lặp tháng/năm ở ngày 29–31 tự kẹp về ngày cuối tháng khi tháng đích ngắn hơn (`addMonths(startDate, k)` / `addMonths(startDate, k * 12)`).
 */
export function expandEventOccurrences(
  event: EventRecord,
  from: string,
  to: string,
): EventOccurrence[] {
  if (from > to) return [];
  const rawSpan = diffDays(event.startDate, event.endDate);
  const spanDays = rawSpan >= 0 ? rawSpan : 0;
  const repeat = event.repeat ?? null;

  if (!repeat) {
    if (event.startDate <= to && event.endDate >= from) {
      return [
        {
          ...event,
          occurrenceStart: event.startDate,
          occurrenceEnd: event.endDate,
        },
      ];
    }
    return [];
  }

  // Không mở rộng nếu độ dài sự kiện vượt quá chu kỳ lặp
  if (spanDays + 1 > minRepeatGapDays(repeat, event.repeatDays)) {
    return [];
  }

  const maxStart =
    event.repeatUntil && event.repeatUntil < to ? event.repeatUntil : to;
  const hardMaxStart =
    maxStart < MAX_CALENDAR_DATE ? maxStart : MAX_CALENDAR_DATE;
  if (event.startDate > hardMaxStart) return [];

  // Một lần xảy ra bắt đầu tại `s` giao với `[from, to]` khi `s <= to` và `s + spanDays >= from`
  // <=> `s >= from - spanDays`
  const earliestOverlapStart = addDaysUnclamped(from, -spanDays);
  const minCandidateStart =
    event.startDate > earliestOverlapStart
      ? event.startDate
      : earliestOverlapStart;
  if (minCandidateStart > hardMaxStart) return [];

  const occurrences: EventOccurrence[] = [];

  if (repeat === "daily") {
    const total = diffDays(minCandidateStart, hardMaxStart);
    for (let i = 0; i <= total; i += 1) {
      const occStart = addDaysUnclamped(minCandidateStart, i);
      const occEnd = addDaysUnclamped(occStart, spanDays);
      occurrences.push({
        ...event,
        occurrenceStart: occStart,
        occurrenceEnd: occEnd,
      });
    }
    return occurrences;
  }

  if (repeat === "weekly") {
    const daySet = new Set(
      (event.repeatDays ?? []).filter(
        (n) => Number.isInteger(n) && n >= 1 && n <= 7,
      ),
    );
    if (daySet.size === 0) return [];
    const total = diffDays(minCandidateStart, hardMaxStart);
    for (let i = 0; i <= total; i += 1) {
      const occStart = addDaysUnclamped(minCandidateStart, i);
      if (daySet.has(isoWeekday(occStart))) {
        const occEnd = addDaysUnclamped(occStart, spanDays);
        occurrences.push({
          ...event,
          occurrenceStart: occStart,
          occurrenceEnd: occEnd,
        });
      }
    }
    return occurrences;
  }

  const stepMonths = repeat === "yearly" ? 12 : 1;
  const [startY, startM] = event.startDate.split("-").map(Number);
  const [minY, minM] = minCandidateStart.split("-").map(Number);
  const approxMonthsDiff = (minY - startY) * 12 + (minM - startM);
  let k = Math.max(0, Math.floor(approxMonthsDiff / stepMonths) - 1);

  while (true) {
    const occStart = addMonths(event.startDate, k * stepMonths);
    if (occStart > hardMaxStart) break;
    const occEnd = addDaysUnclamped(occStart, spanDays);
    if (occStart >= event.startDate && occEnd >= from && occStart <= to) {
      occurrences.push({
        ...event,
        occurrenceStart: occStart,
        occurrenceEnd: occEnd,
      });
    }
    k += 1;
    if (k > 2400) break;
  }

  return occurrences;
}

/**
 * Giờ bắt đầu hiệu lực của một Sự kiện trong ngày `date` để sắp xếp:
 * - Sự kiện cả ngày (`allDay = true`): `null`
 * - Sự kiện một ngày hoặc ngày đầu của lần xảy ra (`date === occurrenceStart`): `startTime` (nếu có)
 * - Ngày giữa hoặc ngày cuối của lần xảy ra nhiều ngày (`date > occurrenceStart`): `null` (xếp nhóm đầu cùng Sự kiện cả ngày)
 */
function effectiveStartTimeOnDate(
  event: Pick<EventRecord, "startDate" | "endDate" | "startTime" | "allDay"> & {
    occurrenceStart?: string;
  },
  date?: string,
): string | null {
  if (event.allDay) return null;
  const effStart = event.occurrenceStart ?? event.startDate;
  if (date && date > effStart) return null;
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
  > & {
    occurrenceStart?: string;
  },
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
 * - Nếu là một lần xảy ra của Sự kiện lặp (`occurrenceStart` / `occurrenceEnd`), tính `"Ngày k/n"` theo lần xảy ra đó;
 *   nếu không có thì tính theo `startDate` / `endDate`.
 * - Sự kiện một ngày (`effStart === effEnd`):
 *   - `allDay` hoặc không có `startTime` → `"Cả ngày · <Tên màu>"`
 *   - Có `startTime` và `endTime` → `"09:00–10:30 · <Tên màu>"`
 *   - Chỉ có `startTime` → `"14:00 · <Tên màu>"`
 * - Sự kiện nhiều ngày (`effEnd > effStart`, tổng `n` ngày, ngày thứ `k = date − effStart + 1`):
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
  > & {
    occurrenceStart?: string;
    occurrenceEnd?: string;
  },
  date: string,
): string {
  const effStart = event.occurrenceStart ?? event.startDate;
  const effEnd = event.occurrenceEnd ?? event.endDate;
  const start = normalizeTimeDisplay(event.startTime);
  const end = normalizeTimeDisplay(event.endTime);
  const cName = colorLabel(event.color);
  const totalDays = diffDays(effStart, effEnd) + 1;

  if (totalDays <= 1) {
    if (event.allDay || !start) {
      return `${t("calendar.meta.allDay")} · ${cName}`;
    }
    const timePart = end ? `${start}–${end}` : start;
    return `${timePart} · ${cName}`;
  }

  const rawIndex = diffDays(effStart, date) + 1;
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
 * Nhóm danh sách Sự kiện (đơn và lặp) theo từng ngày trong khoảng `[from, to]` (`YYYY-MM-DD`) (AD-6):
 * mỗi Sự kiện được mở rộng qua `expandEventOccurrences(ev, from, to)` và xuất hiện ở mọi ngày
 * trong giao của `[occ.occurrenceStart, occ.occurrenceEnd]` với `[from, to]`,
 * danh sách của mỗi ngày được sắp bằng `sortEvents(items, day)`.
 */
export function groupEventsByDate(
  events: readonly EventRecord[],
  from: string,
  to: string,
): Record<string, EventOccurrence[]> {
  const buckets: Record<string, EventOccurrence[]> = {};
  if (from > to) return buckets;

  for (const ev of events) {
    const occurrences = expandEventOccurrences(ev, from, to);
    for (const occ of occurrences) {
      const s = occ.occurrenceStart > from ? occ.occurrenceStart : from;
      const e = occ.occurrenceEnd < to ? occ.occurrenceEnd : to;
      if (s > e) continue;
      const span = diffDays(s, e);
      for (let i = 0; i <= span; i += 1) {
        const d = addDaysUnclamped(s, i);
        const list = buckets[d];
        if (list) {
          list.push(occ);
        } else {
          buckets[d] = [occ];
        }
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

/**
 * Ngày mở khi chạm một Sự kiện từ Tìm kiếm chung: lần chưa kết thúc gần nhất tính từ `today`;
 * chuỗi đã hết thì lần cuối. Sự kiện không lặp dùng ngày bắt đầu.
 */
export function nextEventOccurrenceDate(
  event: EventRecord,
  today: string,
): string {
  if (!event.repeat) return event.startDate;
  // Thử cửa sổ hẹp trước để chuỗi dày không phải mở rộng hàng trăm lần; 800 ngày phủ hơn chu kỳ dài nhất (hằng năm).
  const [upcoming] = [8, 800].reduce<EventOccurrence[]>(
    (found, days) =>
      found.length > 0
        ? found
        : expandEventOccurrences(event, today, addDays(today, days)),
    [],
  );
  if (upcoming) return upcoming.occurrenceStart;
  const end = event.repeatUntil ?? today;
  const past = expandEventOccurrences(event, addDays(end, -800), end);
  return past.at(-1)?.occurrenceStart ?? event.startDate;
}

/** Màu mặc định của Sự kiện tạo nhanh, trùng mặc định của EventSheet. */
const QUICK_EVENT_COLOR: EventColor = "green";

/**
 * Dữ liệu gửi `createEventAction` khi nhập nhanh trong chi tiết ngày (feat-0088):
 * Sự kiện cả ngày, một ngày, màu mặc định, không lặp, không ghi chú; tiêu đề được cắt khoảng trắng hai đầu.
 */
export function buildQuickEventInput(title: string, date: string) {
  return {
    title: title.trim(),
    startDate: date,
    endDate: date,
    allDay: true,
    startTime: null,
    endTime: null,
    color: QUICK_EVENT_COLOR,
    note: null,
    repeat: null,
    repeatDays: null,
    repeatUntil: null,
  };
}

/** Một dòng tóm tắt trên card ngày của tuần trên điện thoại (feat-0089). */
export type DaySummaryLine = {
  key: string;
  title: string;
  /** "HH:MM", "Cả ngày" hoặc "Hóa đơn". */
  timeLabel: string;
  /** Màu Sự kiện, hoặc `bill` cho Hóa đơn. */
  tone: EventColor | "bill";
};

/**
 * Tóm tắt mục của một ngày cho card tuần trên điện thoại (feat-0089): Sự kiện trước (giữ thứ tự đã sắp),
 * Hóa đơn sau; tối đa `max` dòng, phần còn lại trả về `more`. Giờ chỉ hiện ở ngày bắt đầu của Sự kiện có giờ;
 * Sự kiện cả ngày, không giờ hoặc các ngày tiếp theo của Sự kiện nhiều ngày ghi "Cả ngày".
 */
export function summarizeDayItems(
  events: readonly (EventRecord | EventOccurrence)[],
  bills: readonly { sourceId: string; title: string }[],
  date: string,
  max = 3,
): { lines: DaySummaryLine[]; more: number } {
  const all: DaySummaryLine[] = [
    ...events.map((event) => {
      const start =
        "occurrenceStart" in event && event.occurrenceStart
          ? event.occurrenceStart
          : event.startDate;
      const timed = !event.allDay && Boolean(event.startTime) && start === date;
      return {
        key: `event:${event.id}:${start}`,
        title: event.title,
        timeLabel: timed
          ? (event.startTime ?? "").slice(0, 5)
          : t("calendar.meta.allDay"),
        tone: event.color,
      };
    }),
    ...bills.map((bill) => ({
      key: `bill:${bill.sourceId}`,
      title: bill.title,
      timeLabel: t("calendar.types.finance"),
      tone: "bill" as const,
    })),
  ];
  const limit = Math.max(0, max);
  return { lines: all.slice(0, limit), more: Math.max(0, all.length - limit) };
}
