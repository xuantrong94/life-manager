import { addDays, isoWeekday } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import type { TodoRepeat, TodoView } from "./schema";

export type TodoRecord = {
  id: string;
  title: string;
  dueDate: string;
  dueTime: string | null;
  durationMin: number | null;
  tag: string | null;
  repeat?: TodoRepeat | null;
  repeatDays?: number[] | null;
  repeatUntil?: string | null;
  /** Thứ tự sắp xếp thủ công (`1..n`); `null` / `undefined` khi chưa từng được sắp xếp thủ công. */
  sortOrder?: number | null;
  /** Ngày phát sinh của lần hiển thị này (`YYYY-MM-DD`); với Việc thường bằng `dueDate`, với Việc lặp là ngày đang xem hoặc ngày đã tick. */
  occurrenceDate?: string;
  done: boolean;
  doneAt: Date | null;
  createdAt: Date;
};

export type TodoRepeatRule = {
  dueDate: string;
  repeat?: TodoRepeat | string | null;
  repeatDays?: readonly number[] | null;
  repeatUntil?: string | null;
};

const WEEKDAY_KEYS = [
  "todo.repeat.weekdays.d1",
  "todo.repeat.weekdays.d2",
  "todo.repeat.weekdays.d3",
  "todo.repeat.weekdays.d4",
  "todo.repeat.weekdays.d5",
  "todo.repeat.weekdays.d6",
  "todo.repeat.weekdays.d7",
] as const;

/**
 * Kiểm tra một Việc (có hoặc không có quy tắc lặp) có xuất hiện ở ngày `date` (`YYYY-MM-DD`) không (AD-6):
 * - Không lặp (`repeat` null): chỉ xuất hiện khi `date === dueDate`
 * - Có lặp (`daily` | `weekly`): `date >= dueDate`, (`repeatUntil` null hoặc `date <= repeatUntil`),
 *   và nếu `weekly` thì `isoWeekday(date)` phải thuộc `repeatDays`.
 */
export function todoOccursOn(rule: TodoRepeatRule, date: string): boolean {
  if (!rule.repeat) {
    return date === rule.dueDate;
  }
  if (date < rule.dueDate) {
    return false;
  }
  if (rule.repeatUntil && date > rule.repeatUntil) {
    return false;
  }
  if (rule.repeat === "daily") {
    return true;
  }
  if (rule.repeat === "weekly") {
    if (!rule.repeatDays || rule.repeatDays.length === 0) {
      return false;
    }
    return rule.repeatDays.includes(isoWeekday(date));
  }
  return false;
}

/**
 * Ngày mở khi chạm một chuỗi Việc từ Tìm kiếm chung: lần sắp tới gần nhất tính từ `today`;
 * chuỗi đã hết thì lần cuối. Việc không lặp dùng hạn của nó.
 */
export function nextTodoOccurrenceDate(
  rule: TodoRepeatRule,
  today: string,
): string {
  if (!rule.repeat) return rule.dueDate;
  const from = rule.dueDate > today ? rule.dueDate : today;
  // Lặp hằng ngày hoặc hằng tuần: một lần kế tiếp luôn nằm trong 7 ngày.
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(from, i);
    if (todoOccursOn(rule, date)) return date;
  }
  const end = rule.repeatUntil ?? today;
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(end, -i);
    if (todoOccursOn(rule, date)) return date;
  }
  return rule.dueDate;
}

/**
 * Mô tả ngắn quy tắc lặp bằng tiếng Việt (AD-6):
 * - Không lặp → `""`
 * - `daily` → `"Hằng ngày"`
 * - `weekly` → các thứ tăng dần `"T2, T4, T6"`
 */
export function describeRepeat(
  rule: Pick<TodoRepeatRule, "repeat" | "repeatDays">,
): string {
  if (rule.repeat === "daily") {
    return t("todo.repeat.daily");
  }
  if (rule.repeat === "weekly") {
    const days = Array.from(
      new Set(
        (rule.repeatDays ?? []).filter(
          (d) => Number.isInteger(d) && d >= 1 && d <= 7,
        ),
      ),
    ).sort((a, b) => a - b);
    if (days.length === 0) return t("todo.repeat.weekly");
    return days.map((d) => t(WEEKDAY_KEYS[d - 1])).join(", ");
  }
  return "";
}

export type TodoViewCriteria = {
  /** Lọc đúng một ngày (`due_date = exactDate`). */
  exactDate?: string;
  /** Lọc việc sau ngày này (`due_date > afterDate`). */
  afterDate?: string;
  /** Lọc việc trước ngày này (`due_date < beforeDate`). */
  beforeDate?: string;
  /** Lọc theo trạng thái hoàn thành (`done = true | false`). */
  done?: boolean;
  /** Cách sắp xếp kết quả: `'time'` (giờ tăng dần trong ngày/ngày tăng dần) hoặc `'doneAtDesc'` (mới xong trước). */
  order: "time" | "doneAtDesc";
};

/**
 * Chuyển `TodoView` (`{ date, filter }`) và ngày `today` (`YYYY-MM-DD`) thành tiêu chí lọc thuần (AD-6):
 * - Không lọc (`filter: null`): việc của ngày `view.date`
 * - `today`: việc của ngày `today`
 * - `upcoming`: `due_date > today` và `done = false`
 * - `overdue`: `due_date < today` và `done = false`
 * - `done`: `done = true` ở mọi ngày, sắp theo `done_at` giảm dần
 */
export function todoViewCriteria(
  view: TodoView,
  today: string,
): TodoViewCriteria {
  switch (view.filter) {
    case "today":
      return { exactDate: today, order: "time" };
    case "upcoming":
      return { afterDate: today, done: false, order: "time" };
    case "overdue":
      return { beforeDate: today, done: false, order: "time" };
    case "done":
      return { done: true, order: "doneAtDesc" };
    default:
      return { exactDate: view.date, order: "time" };
  }
}

export type TaskProgress = {
  done: number;
  total: number;
  percent: number;
  label: string;
};

/**
 * Tính tiến độ x/y việc đã xong của một ngày (AD-6):
 * 0 việc trả về `null` để ẩn khối tiến độ; có việc trả `{ done, total, percent, label }`.
 */
export function taskProgress(
  items: readonly Pick<TodoRecord, "done">[],
): TaskProgress | null {
  const total = items.length;
  if (total === 0) return null;
  const done = items.reduce((acc, item) => acc + (item.done ? 1 : 0), 0);
  const percent = Math.round((done / total) * 100);
  const label = t("todo.progress.doneOfTotal")
    .replace("{x}", String(done))
    .replace("{y}", String(total));
  return { done, total, percent, label };
}

function normalizeTimeDisplay(
  dueTime: string | null | undefined,
): string | null {
  if (!dueTime) return null;
  const trimmed = dueTime.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, 5);
}

function compareByTimeAndCreated(
  a: Pick<TodoRecord, "dueTime" | "createdAt">,
  b: Pick<TodoRecord, "dueTime" | "createdAt">,
): number {
  const ta = normalizeTimeDisplay(a.dueTime);
  const tb = normalizeTimeDisplay(b.dueTime);
  if (ta && tb) {
    if (ta !== tb) return ta.localeCompare(tb);
  } else if (ta && !tb) {
    return -1;
  } else if (!ta && tb) {
    return 1;
  }
  return a.createdAt.getTime() - b.createdAt.getTime();
}

/**
 * Sắp xếp danh sách Việc theo giờ và thời điểm tạo (dùng cho các bộ lọc nhiều ngày) (AD-6):
 * 1) Việc có giờ xếp trước theo giờ tăng dần (HH:mm),
 * 2) Việc không có giờ xếp ở cuối,
 * 3) Cùng giờ (hoặc cùng không có giờ) xếp theo thời điểm tạo tăng dần.
 */
export function sortTodos<T extends Pick<TodoRecord, "dueTime" | "createdAt">>(
  items: readonly T[],
): T[] {
  return [...items].sort(compareByTimeAndCreated);
}

/**
 * Sắp xếp danh sách Việc cho chế độ xem theo một ngày (AD-6, Story 2.3):
 * 1) Việc đã có `sortOrder` hợp lệ (`typeof sortOrder === "number"`) xếp trước theo `sortOrder` tăng dần
 *    (nếu hai Việc trùng `sortOrder` thì xếp theo `createdAt` tăng dần),
 * 2) Việc chưa có `sortOrder` (`null` / `undefined`, kể cả Việc mới tạo) xếp sau theo quy tắc `sortTodos`
 *    (có giờ trước theo giờ tăng dần, không có giờ sau, rồi theo `createdAt` tăng dần).
 */
export function sortTodosManual<
  T extends Pick<TodoRecord, "dueTime" | "createdAt"> & {
    sortOrder?: number | null;
  },
>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => {
    const sa =
      typeof a.sortOrder === "number" && Number.isFinite(a.sortOrder)
        ? a.sortOrder
        : null;
    const sb =
      typeof b.sortOrder === "number" && Number.isFinite(b.sortOrder)
        ? b.sortOrder
        : null;
    if (sa !== null && sb !== null) {
      if (sa !== sb) return sa - sb;
      return a.createdAt.getTime() - b.createdAt.getTime();
    }
    if (sa !== null && sb === null) return -1;
    if (sa === null && sb !== null) return 1;
    return compareByTimeAndCreated(a, b);
  });
}

/**
 * Di chuyển phần tử tại `fromIndex` sang `toIndex` trong danh sách `ids` (hàm thuần, AD-6).
 * Nếu chỉ số nằm ngoài biên `0..ids.length - 1` hoặc `fromIndex === toIndex`, trả về bản sao giữ nguyên thứ tự.
 */
export function reorderIds(
  ids: readonly string[],
  fromIndex: number,
  toIndex: number,
): string[] {
  const len = ids.length;
  if (
    !Number.isInteger(fromIndex) ||
    !Number.isInteger(toIndex) ||
    fromIndex < 0 ||
    fromIndex >= len ||
    toIndex < 0 ||
    toIndex >= len ||
    fromIndex === toIndex
  ) {
    return [...ids];
  }
  const next = [...ids];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/**
 * Di chuyển một `id` lên (`"up"`) hoặc xuống (`"down"`) 1 vị trí liền kề trong `ids` (hàm thuần, AD-6).
 * Nếu `id` không nằm trong `ids`, hoặc đã ở đầu khi `"up"` / ở cuối khi `"down"`, trả về bản sao giữ nguyên thứ tự.
 */
export function moveTodoIds(
  ids: readonly string[],
  id: string,
  direction: "up" | "down",
): string[] {
  const idx = ids.indexOf(id);
  if (idx < 0) return [...ids];
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  return reorderIds(ids, idx, targetIdx);
}

/**
 * Tạo câu thông báo trợ năng tiếng Việt khi một Việc được chuyển tới vị trí `position` (1..total) (AD-6):
 * `"Đã chuyển “{title}” lên vị trí {position}/{total}."`
 */
export function describeTodoMove(
  title: string,
  position: number,
  total: number,
): string {
  return t("todo.reorder.movedAnnouncement")
    .replace("{title}", title)
    .replace("{position}", String(position))
    .replace("{total}", String(total));
}

/**
 * Tạo dòng phụ "09:00 · 60 phút · Công việc" (hoặc kèm "24/11" ở đầu khi đang xem bộ lọc nhiều ngày)
 * từ ngày, giờ, thời lượng và thẻ của Việc; rỗng trả về "".
 */
/** Tách thông tin phụ của một Việc (ngày, giờ, thời lượng, thẻ) thành danh sách nhãn gọn. */
export function todoMetaParts(
  todo: Pick<TodoRecord, "dueTime" | "durationMin" | "tag"> & {
    dueDate?: string;
    occurrenceDate?: string;
  },
  options?: { includeDate?: boolean; fallbackAllDay?: boolean },
): string[] {
  const parts: string[] = [];
  const displayDate = todo.occurrenceDate ?? todo.dueDate;
  if (options?.includeDate && displayDate) {
    const [, m, d] = displayDate.split("-");
    if (d && m) parts.push(`${d}/${m}`);
  }
  const time = normalizeTimeDisplay(todo.dueTime);
  if (time) parts.push(time);
  if (typeof todo.durationMin === "number" && todo.durationMin > 0) {
    parts.push(`${todo.durationMin}${t("todo.meta.minutesSuffix")}`);
  }
  const tag = todo.tag?.trim();
  if (tag) parts.push(tag);
  if (parts.length === 0 && options?.fallbackAllDay) {
    parts.push(t("dashboard.todo.allDay"));
  }
  return parts;
}

export function formatTodoMeta(
  todo: Pick<TodoRecord, "dueTime" | "durationMin" | "tag"> & {
    dueDate?: string;
    occurrenceDate?: string;
  },
  options?: { includeDate?: boolean },
): string {
  return todoMetaParts(todo, options).join(" · ");
}
