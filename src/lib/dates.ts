import { TZDate } from "@date-fns/tz";
import {
  format,
  startOfMonth as fnsStartOfMonth,
  startOfWeek as fnsStartOfWeek,
} from "date-fns";

export const DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh";

const DATE_FORMAT = "yyyy-MM-dd";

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
