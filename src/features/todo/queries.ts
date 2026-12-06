import {
  and,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  or,
  type SQL,
} from "drizzle-orm";
import { todoCompletions, todos } from "@/db/schema";
import type { SearchHit } from "@/lib/aggregate-types";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import { toSearchKey } from "@/lib/search-key";
import {
  describeRepeat,
  nextTodoOccurrenceDate,
  sortTodos,
  sortTodosManual,
  todoOccursOn,
  todoViewCriteria,
  type TodoRecord,
} from "./logic";
import type { TodoRepeat, TodoView } from "./schema";

const DONE_VIEW_LIMIT = 200;

const todoSelectFields = {
  id: todos.id,
  title: todos.title,
  dueDate: todos.dueDate,
  dueTime: todos.dueTime,
  durationMin: todos.durationMin,
  tag: todos.tag,
  repeat: todos.repeat,
  repeatDays: todos.repeatDays,
  repeatUntil: todos.repeatUntil,
  sortOrder: todos.sortOrder,
  done: todos.done,
  doneAt: todos.doneAt,
  createdAt: todos.createdAt,
};

type RawTodoRow = {
  id: string;
  title: string;
  dueDate: string;
  dueTime: string | null;
  durationMin: number | null;
  tag: string | null;
  repeat: string | null;
  repeatDays: number[] | null;
  repeatUntil: string | null;
  sortOrder: number | null;
  done: boolean;
  doneAt: Date | null;
  createdAt: Date;
};

function normalizeRow(
  row: RawTodoRow,
  overrides?: {
    occurrenceDate?: string;
    done?: boolean;
    doneAt?: Date | null;
  },
): TodoRecord {
  const repeat =
    row.repeat === "daily" || row.repeat === "weekly"
      ? (row.repeat as TodoRepeat)
      : null;
  return {
    id: row.id,
    title: row.title,
    dueDate: row.dueDate,
    dueTime: row.dueTime ? row.dueTime.slice(0, 5) : null,
    durationMin: row.durationMin,
    tag: row.tag,
    repeat,
    repeatDays: repeat === "weekly" ? (row.repeatDays ?? null) : null,
    repeatUntil: repeat ? (row.repeatUntil ?? null) : null,
    sortOrder: row.sortOrder ?? null,
    occurrenceDate: overrides?.occurrenceDate ?? row.dueDate,
    done: overrides?.done ?? row.done,
    doneAt: overrides?.doneAt !== undefined ? overrides.doneAt : row.doneAt,
    createdAt: row.createdAt,
  };
}

/**
 * Lấy danh sách Việc của người dùng trong một ngày (`YYYY-MM-DD`),
 * loại bỏ các Việc đã xóa mềm (`deleted_at IS NOT NULL`) và sắp xếp bằng `sortTodosManual` (AD-1).
 */
export async function listTodosByDate(
  userId: string,
  date: string,
): Promise<TodoRecord[]> {
  return listTodosForView(userId, { date, filter: null }, date);
}

/**
 * Lấy danh sách Việc của người dùng theo `TodoView` (`date` và `filter`) và ngày `today` (AD-1):
 * - Xem theo ngày cụ thể (`filter === null`): gộp Việc thường của ngày `D` và Việc lặp xuất hiện ở `D`
 *   (trạng thái `done` lấy từ `todo_completions` của ngày `D`), sắp xếp bằng `sortTodosManual` (ưu tiên `sort_order`).
 * - Bộ lọc `today`: gộp Việc của ngày `today`, sắp xếp bằng `sortTodos`.
 * - `upcoming` / `overdue`: chỉ tính Việc thường (`repeat IS NULL`), sắp theo ngày và `sortTodos`.
 * - `done`: gộp Việc thường đã xong (`repeat IS NULL AND done = true`) và các lần lặp đã tick trong `todo_completions`
 *   (của Việc đang có `repeat IS NOT NULL`), mới nhất trước, tối đa 200 dòng.
 */
export async function listTodosForView(
  userId: string,
  view: TodoView,
  today: string,
): Promise<TodoRecord[]> {
  const criteria = todoViewCriteria(view, today);

  // 1. Chế độ theo ngày cụ thể hoặc bộ lọc Hôm nay
  if (criteria.exactDate) {
    const targetDate = criteria.exactDate;
    const [regularRows, repeatCandidates] = await Promise.all([
      db
        .select(todoSelectFields)
        .from(todos)
        .where(
          and(
            ownedBy(todos, userId),
            isNull(todos.deletedAt),
            isNull(todos.repeat),
            eq(todos.dueDate, targetDate),
          ),
        ),
      db
        .select(todoSelectFields)
        .from(todos)
        .where(
          and(
            ownedBy(todos, userId),
            isNull(todos.deletedAt),
            isNotNull(todos.repeat),
            lte(todos.dueDate, targetDate),
            or(
              isNull(todos.repeatUntil),
              gte(todos.repeatUntil, targetDate),
            ),
          ),
        ),
    ]);

    const matchingRepeats = repeatCandidates.filter((row) =>
      todoOccursOn(row, targetDate),
    );

    const completionMap = new Map<string, Date>();
    if (matchingRepeats.length > 0) {
      const repeatIds = matchingRepeats.map((r) => r.id);
      const completions = await db
        .select({
          todoId: todoCompletions.todoId,
          createdAt: todoCompletions.createdAt,
        })
        .from(todoCompletions)
        .where(
          and(
            ownedBy(todoCompletions, userId),
            eq(todoCompletions.date, targetDate),
            inArray(todoCompletions.todoId, repeatIds),
          ),
        );
      for (const comp of completions) {
        completionMap.set(comp.todoId, comp.createdAt);
      }
    }

    const combined: TodoRecord[] = [
      ...regularRows.map((row) =>
        normalizeRow(row, { occurrenceDate: targetDate }),
      ),
      ...matchingRepeats.map((row) => {
        const doneAt = completionMap.get(row.id) ?? null;
        return normalizeRow(row, {
          occurrenceDate: targetDate,
          done: doneAt !== null,
          doneAt,
        });
      }),
    ];

    return view.filter === null
      ? sortTodosManual(combined)
      : sortTodos(combined);
  }

  // 2. Bộ lọc Đã xong: Việc thường đã xong + các lần lặp đã tick (tối đa 200 dòng mới nhất)
  if (criteria.order === "doneAtDesc") {
    const [regularDoneRows, completionRows] = await Promise.all([
      db
        .select(todoSelectFields)
        .from(todos)
        .where(
          and(
            ownedBy(todos, userId),
            isNull(todos.deletedAt),
            isNull(todos.repeat),
            eq(todos.done, true),
          ),
        )
        .orderBy(desc(todos.doneAt), desc(todos.createdAt))
        .limit(DONE_VIEW_LIMIT),
      db
        .select({
          todo: todoSelectFields,
          completionDate: todoCompletions.date,
          completionCreatedAt: todoCompletions.createdAt,
        })
        .from(todoCompletions)
        .innerJoin(todos, eq(todoCompletions.todoId, todos.id))
        .where(
          and(
            ownedBy(todoCompletions, userId),
            ownedBy(todos, userId),
            isNull(todos.deletedAt),
            isNotNull(todos.repeat),
          ),
        )
        .orderBy(desc(todoCompletions.createdAt), desc(todoCompletions.date))
        .limit(DONE_VIEW_LIMIT),
    ]);

    const items: TodoRecord[] = [
      ...regularDoneRows.map((row) =>
        normalizeRow(row, { occurrenceDate: row.dueDate }),
      ),
      ...completionRows.map((row) =>
        normalizeRow(row.todo, {
          occurrenceDate: row.completionDate,
          done: true,
          doneAt: row.completionCreatedAt,
        }),
      ),
    ];

    items.sort((a, b) => {
      const ta = (a.doneAt ?? a.createdAt).getTime();
      const tb = (b.doneAt ?? b.createdAt).getTime();
      if (tb !== ta) return tb - ta;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    return items.slice(0, DONE_VIEW_LIMIT);
  }

  // 3. Bộ lọc Sắp tới / Quá hạn: chỉ Việc thường (repeat IS NULL)
  const conditions: SQL[] = [
    ownedBy(todos, userId),
    isNull(todos.deletedAt),
    isNull(todos.repeat),
  ];

  if (criteria.afterDate) {
    conditions.push(gt(todos.dueDate, criteria.afterDate));
  }
  if (criteria.beforeDate) {
    conditions.push(lt(todos.dueDate, criteria.beforeDate));
  }
  if (typeof criteria.done === "boolean") {
    conditions.push(eq(todos.done, criteria.done));
  }

  const rows = await db
    .select(todoSelectFields)
    .from(todos)
    .where(and(...conditions));
  const normalized = rows.map((row) =>
    normalizeRow(row, { occurrenceDate: row.dueDate }),
  );

  // Xếp theo ngày tăng dần, trong cùng ngày xếp bằng sortTodos.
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

/**
 * Việc chưa xóa của người dùng có tiêu đề hoặc thẻ khớp từ khóa (FR-41). Việc lặp là một dòng, trỏ tới lần gần nhất;
 * chưa xong đứng trước, rồi ngày gần `today` nhất.
 */
export async function searchTodos(
  userId: string,
  query: string,
  today: string,
): Promise<SearchHit[]> {
  const key = toSearchKey(query);
  if (!key) return [];
  const rows = await db
    .select(todoSelectFields)
    .from(todos)
    .where(and(ownedBy(todos, userId), isNull(todos.deletedAt)));
  const matched = rows
    .filter(
      (row) =>
        toSearchKey(row.title).includes(key) ||
        toSearchKey(row.tag ?? "").includes(key),
    )
    .map((row) => {
      const todo = normalizeRow(row);
      return { todo, date: nextTodoOccurrenceDate(todo, today) };
    });
  const repeating = matched.filter(({ todo }) => todo.repeat);
  const ticks = repeating.length
    ? await db
        .select({ todoId: todoCompletions.todoId, date: todoCompletions.date })
        .from(todoCompletions)
        .where(
          and(
            ownedBy(todoCompletions, userId),
            inArray(
              todoCompletions.todoId,
              repeating.map(({ todo }) => todo.id),
            ),
            inArray(
              todoCompletions.date,
              repeating.map(({ date }) => date),
            ),
          ),
        )
    : [];
  const ticked = new Set(ticks.map((x) => `${x.todoId}:${x.date}`));
  const distance = (date: string) =>
    Math.abs(Date.parse(date) - Date.parse(today));
  return matched
    .map(({ todo, date }) => ({
      source: "todo" as const,
      sourceId: todo.id,
      title: todo.title,
      href: `/todo?date=${date}&edit=${todo.id}`,
      date,
      time: todo.dueTime,
      details: todo.tag ? [todo.tag] : [],
      repeatLabel: todo.repeat ? describeRepeat(todo) : null,
      done: todo.repeat ? ticked.has(`${todo.id}:${date}`) : todo.done,
    }))
    .sort(
      (a, b) =>
        Number(a.done) - Number(b.done) ||
        distance(a.date) - distance(b.date) ||
        a.title.localeCompare(b.title, "vi"),
    );
}
