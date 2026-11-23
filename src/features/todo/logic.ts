import { t } from "@/lib/i18n/vi";
import type { TodoView } from "./schema";

export type TodoRecord = {
  id: string;
  title: string;
  dueDate: string;
  dueTime: string | null;
  durationMin: number | null;
  tag: string | null;
  done: boolean;
  doneAt: Date | null;
  createdAt: Date;
};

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

function normalizeTimeDisplay(dueTime: string | null | undefined): string | null {
  if (!dueTime) return null;
  const trimmed = dueTime.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, 5);
}

/**
 * Sắp xếp danh sách Việc trong một ngày (AD-6):
 * 1) Việc có giờ xếp trước theo giờ tăng dần (HH:mm),
 * 2) Việc không có giờ xếp ở cuối,
 * 3) Cùng giờ (hoặc cùng không có giờ) xếp theo thời điểm tạo tăng dần.
 */
export function sortTodos<T extends Pick<TodoRecord, "dueTime" | "createdAt">>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => {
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
  });
}

/**
 * Tạo dòng phụ "09:00 · 60 phút · Công việc" (hoặc kèm "24/11" ở đầu khi đang xem bộ lọc nhiều ngày)
 * từ ngày, giờ, thời lượng và thẻ của Việc; rỗng trả về "".
 */
export function formatTodoMeta(
  todo: Pick<TodoRecord, "dueTime" | "durationMin" | "tag"> & {
    dueDate?: string;
  },
  options?: { includeDate?: boolean },
): string {
  const parts: string[] = [];
  if (options?.includeDate && todo.dueDate) {
    const [, m, d] = todo.dueDate.split("-");
    if (d && m) parts.push(`${d}/${m}`);
  }
  const time = normalizeTimeDisplay(todo.dueTime);
  if (time) parts.push(time);
  if (typeof todo.durationMin === "number" && todo.durationMin > 0) {
    parts.push(`${todo.durationMin}${t("todo.meta.minutesSuffix")}`);
  }
  const tag = todo.tag?.trim();
  if (tag) parts.push(tag);
  return parts.join(" · ");
}
