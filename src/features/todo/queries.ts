import { and, desc, eq, gt, isNull, lt, type SQL } from "drizzle-orm";
import { todos } from "@/db/schema";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import {
  sortTodos,
  todoViewCriteria,
  type TodoRecord,
} from "./logic";
import type { TodoView } from "./schema";

const todoSelectFields = {
  id: todos.id,
  title: todos.title,
  dueDate: todos.dueDate,
  dueTime: todos.dueTime,
  durationMin: todos.durationMin,
  tag: todos.tag,
  done: todos.done,
  doneAt: todos.doneAt,
  createdAt: todos.createdAt,
};

function normalizeRows(rows: TodoRecord[]): TodoRecord[] {
  return rows.map((r) => ({
    ...r,
    dueTime: r.dueTime ? r.dueTime.slice(0, 5) : null,
  }));
}

/**
 * Lấy danh sách Việc của người dùng trong một ngày (`YYYY-MM-DD`),
 * loại bỏ các Việc đã xóa mềm (`deleted_at IS NOT NULL`) và sắp xếp bằng `sortTodos` (AD-1).
 */
export async function listTodosByDate(
  userId: string,
  date: string,
): Promise<TodoRecord[]> {
  return listTodosForView(userId, { date, filter: null }, date);
}

/**
 * Lấy danh sách Việc của người dùng theo `TodoView` (`date` và `filter`) và ngày `today`,
 * lọc trực tiếp ở DB qua `todoViewCriteria`, `ownedBy(todos, userId)` và `deleted_at IS NULL` (AD-1).
 */
export async function listTodosForView(
  userId: string,
  view: TodoView,
  today: string,
): Promise<TodoRecord[]> {
  const criteria = todoViewCriteria(view, today);
  const conditions: SQL[] = [
    ownedBy(todos, userId),
    isNull(todos.deletedAt),
  ];

  if (criteria.exactDate) {
    conditions.push(eq(todos.dueDate, criteria.exactDate));
  }
  if (criteria.afterDate) {
    conditions.push(gt(todos.dueDate, criteria.afterDate));
  }
  if (criteria.beforeDate) {
    conditions.push(lt(todos.dueDate, criteria.beforeDate));
  }
  if (typeof criteria.done === "boolean") {
    conditions.push(eq(todos.done, criteria.done));
  }

  if (criteria.order === "doneAtDesc") {
    const rows = await db
      .select(todoSelectFields)
      .from(todos)
      .where(and(...conditions))
      .orderBy(desc(todos.doneAt), desc(todos.createdAt));
    return normalizeRows(rows);
  }

  const rows = await db
    .select(todoSelectFields)
    .from(todos)
    .where(and(...conditions));
  const normalized = normalizeRows(rows);

  if (criteria.exactDate) {
    return sortTodos(normalized);
  }

  // Với Sắp tới / Quá hạn (nhiều ngày): xếp theo ngày tăng dần, trong cùng ngày xếp bằng sortTodos.
  const byDate = new Map<string, TodoRecord[]>();
  for (const item of normalized) {
    const list = byDate.get(item.dueDate) ?? [];
    list.push(item);
    byDate.set(item.dueDate, list);
  }
  return [...byDate.entries()]
    .sort(([d1], [d2]) => d1.localeCompare(d2))
    .flatMap(([, items]) => sortTodos(items));
}
