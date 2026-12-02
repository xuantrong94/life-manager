import { TZDate } from "@date-fns/tz";
import type { CalendarItem, CalendarItemSource } from "@/lib/aggregate-types";
import { DEFAULT_TIMEZONE } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

export type GreetingPeriod =
  | "morning"
  | "noon"
  | "afternoon"
  | "evening"
  | "lateNight";

/** Lấy giờ địa phương (0–23) của thời điểm `now` theo múi giờ `tz` (không đọc đồng hồ hệ thống). */
export function localHour(now: Date, tz: string = DEFAULT_TIMEZONE): number {
  return new TZDate(now, tz).getHours();
}

/**
 * Xác định buổi trong ngày theo giờ (0–23):
 * - 5..10: sáng (`morning`)
 * - 11..13: trưa (`noon`)
 * - 14..17: chiều (`afternoon`)
 * - 18..21: tối (`evening`)
 * - 22..23, 0..4: khuya (`lateNight`)
 */
export function greetingForHour(hour: number): GreetingPeriod {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  if (normalized >= 5 && normalized < 11) return "morning";
  if (normalized >= 11 && normalized < 14) return "noon";
  if (normalized >= 14 && normalized < 18) return "afternoon";
  if (normalized >= 18 && normalized < 22) return "evening";
  return "lateNight";
}

export const DASHBOARD_TODO_LIMIT = 8;

/** Cắt danh sách Việc hiển thị trên Dashboard tối đa `limit` mục (mặc định 8) và trả số Việc còn lại. */
export function limitTodos<T>(
  items: readonly T[],
  limit: number = DASHBOARD_TODO_LIMIT,
): { visible: T[]; remaining: number } {
  const safeLimit = Math.max(0, Math.floor(limit));
  const visible = items.slice(0, safeLimit);
  return {
    visible,
    remaining: Math.max(0, items.length - visible.length),
  };
}

/** Ghép lời chào theo giờ kèm tên người dùng (ví dụ "Chào buổi sáng, Lan"). */
export function formatGreeting(name: string, hour: number): string {
  const period = greetingForHour(hour);
  const phrase = t(`dashboard.greeting.${period}` as const);
  const trimmed = name.trim();
  return trimmed ? `${phrase}, ${trimmed}` : phrase;
}

const DOT_SOURCE_ORDER: readonly CalendarItemSource[] = [
  "calendar",
  "finance",
  "habits",
  "meals",
];

/**
 * Gom Mục lịch theo ngày (`YYYY-MM-DD`) thành danh sách loại không trùng theo thứ tự cố định
 * để hiển thị chấm màu trên lưới Lịch tháng thu gọn (FR-7).
 */
export function calendarDots(
  items: readonly Pick<CalendarItem, "date" | "source">[],
): Record<string, CalendarItemSource[]> {
  const map = new Map<string, Set<CalendarItemSource>>();
  for (const item of items) {
    let set = map.get(item.date);
    if (!set) {
      set = new Set();
      map.set(item.date, set);
    }
    set.add(item.source);
  }
  const result: Record<string, CalendarItemSource[]> = {};
  for (const [date, set] of map.entries()) {
    result[date] = DOT_SOURCE_ORDER.filter((source) => set.has(source));
  }
  return result;
}
