import { TZDate } from "@date-fns/tz";
import {
  addDays as fnsAddDays,
  addMonths as fnsAddMonths,
  format,
  startOfMonth as fnsStartOfMonth,
  startOfWeek as fnsStartOfWeek,
} from "date-fns";

export const DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh";

const DATE_FORMAT = "yyyy-MM-dd";
const MIN_DATE = "2000-01-01";
const MAX_DATE = "2100-12-31";

/** Ngày dạng YYYY-MM-DD -> Date cục bộ trưa (tránh lệch múi giờ khi tính toán). */
function parse(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

/** Quy một thời điểm về ngày (YYYY-MM-DD) theo múi giờ. */
export function toLocalDate(now: Date, tz: string = DEFAULT_TIMEZONE): string {
  return format(new TZDate(now, tz), DATE_FORMAT);
}

/** Thứ Hai đầu tuần chứa `date`. */
export function startOfWeek(date: string): string {
  return format(fnsStartOfWeek(parse(date), { weekStartsOn: 1 }), DATE_FORMAT);
}

/** Ngày đầu tháng chứa `date`. */
export function startOfMonth(date: string): string {
  return format(fnsStartOfMonth(parse(date)), DATE_FORMAT);
}

/** Cộng/trừ `n` ngày theo lịch dương cho `date` (YYYY-MM-DD), kẹp trong khoảng 2000-01-01..2100-12-31. */
export function addDays(date: string, n: number): string {
  const res = format(fnsAddDays(parse(date), n), DATE_FORMAT);
  if (res < MIN_DATE) return MIN_DATE;
  if (res > MAX_DATE) return MAX_DATE;
  return res;
}

/** "Chủ nhật, 22 tháng 11, 2026" (Intl vi-VN). */
export function formatLongDate(date: string): string {
  const text = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
  return text.replace("Chủ Nhật", "Chủ nhật");
}

/** "Thứ Ba, 24/11/2026" (Intl vi-VN). */
export function formatWeekdayShort(date: string): string {
  const [y, m, d] = date.split("-");
  const weekday = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    timeZone: "UTC",
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replace("Chủ Nhật", "Chủ nhật");
  return `${weekday}, ${d}/${m}/${y}`;
}

/** "Thứ Hai, 30/11": thứ kèm ngày/tháng, không năm. */
export function formatWeekdayDayMonth(date: string): string {
  return formatWeekdayShort(date).slice(0, -"/yyyy".length);
}

const SHORT_WEEKDAYS: Record<number, string> = {
  1: "Thứ 2",
  2: "Thứ 3",
  3: "Thứ 4",
  4: "Thứ 5",
  5: "Thứ 6",
  6: "Thứ 7",
  7: "Chủ nhật",
};

/**
 * Định dạng ngày trên khung ứng dụng:
 * - `"long"` (desktop/tablet): `"Thứ Tư, 02/12/2026"`
 * - `"short"` (điện thoại): `"Thứ 4, 02/12/2026"`
 */
export function formatShellDate(
  date: string,
  style: "long" | "short" = "long",
): string {
  if (style === "long") return formatWeekdayShort(date);
  const [y, m, d] = date.split("-");
  const weekday = SHORT_WEEKDAYS[isoWeekday(date)] ?? "Chủ nhật";
  return `${weekday}, ${d}/${m}/${y}`;
}

/** Thứ ISO trong tuần của `date` (YYYY-MM-DD) tính theo lịch dương: 1 = Thứ Hai .. 7 = Chủ nhật (độc lập múi giờ máy). */
export function isoWeekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return utcDay === 0 ? 7 : utcDay;
}

/** Cộng/trừ `n` tháng cho `date` (YYYY-MM-DD), tự kẹp về ngày cuối tháng khi tháng đích ngắn hơn (31/1 -> 28 hoặc 29/2); không kẹp biên 2000..2100. */
export function addMonths(date: string, n: number): string {
  return format(fnsAddMonths(parse(date), n), DATE_FORMAT);
}

/** Định dạng tiêu đề tháng "Tháng 11, 2026" cho `date` (YYYY-MM-DD). */
export function formatMonthYear(date: string): string {
  const [y, m] = date.split("-").map(Number);
  return `Tháng ${m}, ${y}`;
}

/**
 * Định dạng tiêu đề tuần (Thứ Hai -> Chủ nhật chứa `date`):
 * - Cùng tháng & năm: `"23 – 29 tháng 11, 2026"`
 * - Khác tháng cùng năm: `"30 tháng 11 – 6 tháng 12, 2026"`
 * - Khác năm: `"28 tháng 12, 2026 – 3 tháng 1, 2027"`
 */
export function formatWeekRange(date: string): string {
  const start = startOfWeek(date);
  const end = format(fnsAddDays(parse(start), 6), DATE_FORMAT);
  const [y1, m1, d1] = start.split("-").map(Number);
  const [y2, m2, d2] = end.split("-").map(Number);
  if (y1 === y2 && m1 === m2) {
    return `${d1} – ${d2} tháng ${m1}, ${y1}`;
  }
  if (y1 === y2) {
    return `${d1} tháng ${m1} – ${d2} tháng ${m2}, ${y1}`;
  }
  return `${d1} tháng ${m1}, ${y1} – ${d2} tháng ${m2}, ${y2}`;
}
