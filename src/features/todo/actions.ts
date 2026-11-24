"use server";

import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { todoCompletions, todos } from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t, type ViKey } from "@/lib/i18n/vi";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import { todoOccursOn, type TodoRecord } from "./logic";
import {
  type TodoRepeat,
  todoSchema,
  toggleTodoSchema,
  updateTodoSchema,
} from "./schema";

async function revalidateTodoPage() {
  try {
    revalidatePath("/todo");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

function firstErrorMessage(issues: { message: string }[]): string {
  const key = issues[0]?.message;
  if (key && key.startsWith("todo.errors.")) {
    return t(key as ViKey);
  }
  if (key === "common.errors.invalidId") {
    return t("common.errors.invalidId");
  }
  return t("todo.toasts.saveFailed");
}

const todoReturning = {
  id: todos.id,
  title: todos.title,
  dueDate: todos.dueDate,
  dueTime: todos.dueTime,
  durationMin: todos.durationMin,
  tag: todos.tag,
  repeat: todos.repeat,
  repeatDays: todos.repeatDays,
  repeatUntil: todos.repeatUntil,
  done: todos.done,
  doneAt: todos.doneAt,
  createdAt: todos.createdAt,
};

function normalizeTodoRow(
  row: {
    id: string;
    title: string;
    dueDate: string;
    dueTime: string | null;
    durationMin: number | null;
    tag: string | null;
    repeat: string | null;
    repeatDays: number[] | null;
    repeatUntil: string | null;
    done: boolean;
    doneAt: Date | null;
    createdAt: Date;
  },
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
    ...row,
    dueTime: row.dueTime ? row.dueTime.slice(0, 5) : null,
    repeat,
    repeatDays: repeat === "weekly" ? (row.repeatDays ?? null) : null,
    repeatUntil: repeat ? (row.repeatUntil ?? null) : null,
    occurrenceDate: overrides?.occurrenceDate ?? row.dueDate,
    done: overrides?.done ?? row.done,
    doneAt: overrides?.doneAt !== undefined ? overrides.doneAt : row.doneAt,
  };
}

/** Tạo một Việc mới (thường hoặc lặp) cho người dùng đang đăng nhập (AD-1, AD-2). */
export async function createTodoAction(
  input: unknown,
): Promise<ActionResult<TodoRecord>> {
  return safeAction(async (user) => {
    const parsed = todoSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const [created] = await db
        .insert(todos)
        .values({
          userId: user.id,
          title: parsed.data.title,
          dueDate: parsed.data.dueDate,
          dueTime: parsed.data.dueTime,
          durationMin: parsed.data.durationMin,
          tag: parsed.data.tag,
          repeat: parsed.data.repeat,
          repeatDays: parsed.data.repeatDays,
          repeatUntil: parsed.data.repeatUntil,
        })
        .returning(todoReturning);
      if (!created) return fail(t("todo.toasts.saveFailed"));
      await revalidateTodoPage();
      return ok(normalizeTodoRow(created));
    } catch {
      return fail(t("todo.toasts.saveFailed"));
    }
  });
}

/** Cập nhật một Việc chưa bị xóa mềm của chính người dùng đang đăng nhập (AD-1, AD-2). */
export async function updateTodoAction(
  input: unknown,
): Promise<ActionResult<TodoRecord>> {
  return safeAction(async (user) => {
    const parsed = updateTodoSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const [updated] = await db
        .update(todos)
        .set({
          title: parsed.data.title,
          dueDate: parsed.data.dueDate,
          dueTime: parsed.data.dueTime,
          durationMin: parsed.data.durationMin,
          tag: parsed.data.tag,
          repeat: parsed.data.repeat,
          repeatDays: parsed.data.repeatDays,
          repeatUntil: parsed.data.repeatUntil,
          updatedAt: new Date(),
        })
        .where(
          and(ownedById(todos, user.id, parsed.data.id), isNull(todos.deletedAt)),
        )
        .returning(todoReturning);
      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateTodoPage();
      return ok(normalizeTodoRow(updated));
    } catch {
      return fail(t("todo.toasts.saveFailed"));
    }
  });
}

/**
 * Đặt trạng thái hoàn thành tuyệt đối cho một Việc chưa xóa mềm của chính người dùng đang đăng nhập (AD-1, AD-2, idempotent):
 * - Việc thường (`repeat IS NULL`): cập nhật `todos.done` và `todos.done_at`.
 * - Việc lặp (`repeat IS NOT NULL`): yêu cầu `date` hợp lệ thuộc quy tắc lặp `todoOccursOn`,
 *   chèn (`ON CONFLICT DO NOTHING`) hoặc xóa dòng trong `todo_completions` của ngày đó.
 */
export async function toggleTodoDoneAction(
  input: unknown,
): Promise<ActionResult<TodoRecord>> {
  return safeAction(async (user) => {
    const parsed = toggleTodoSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    const now = new Date();
    try {
      const [existing] = await db
        .select(todoReturning)
        .from(todos)
        .where(
          and(ownedById(todos, user.id, parsed.data.id), isNull(todos.deletedAt)),
        );
      if (!existing) return fail(t("common.errors.notFound"));

      if (existing.repeat) {
        const targetDate = parsed.data.date;
        if (!targetDate || !todoOccursOn(existing, targetDate)) {
          return fail(t("todo.errors.dueDateInvalid"));
        }
        if (parsed.data.done) {
          await db
            .insert(todoCompletions)
            .values({
              userId: user.id,
              todoId: existing.id,
              date: targetDate,
              createdAt: now,
            })
            .onConflictDoNothing({
              target: [todoCompletions.todoId, todoCompletions.date],
            });
          const [comp] = await db
            .select({ createdAt: todoCompletions.createdAt })
            .from(todoCompletions)
            .where(
              and(
                ownedBy(todoCompletions, user.id),
                eq(todoCompletions.todoId, existing.id),
                eq(todoCompletions.date, targetDate),
              ),
            );
          await revalidateTodoPage();
          return ok(
            normalizeTodoRow(existing, {
              occurrenceDate: targetDate,
              done: true,
              doneAt: comp?.createdAt ?? now,
            }),
          );
        } else {
          await db
            .delete(todoCompletions)
            .where(
              and(
                ownedBy(todoCompletions, user.id),
                eq(todoCompletions.todoId, existing.id),
                eq(todoCompletions.date, targetDate),
              ),
            );
          await revalidateTodoPage();
          return ok(
            normalizeTodoRow(existing, {
              occurrenceDate: targetDate,
              done: false,
              doneAt: null,
            }),
          );
        }
      }

      const [updated] = await db
        .update(todos)
        .set({
          done: parsed.data.done,
          doneAt: parsed.data.done ? now : null,
          updatedAt: now,
        })
        .where(
          and(ownedById(todos, user.id, parsed.data.id), isNull(todos.deletedAt)),
        )
        .returning(todoReturning);
      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateTodoPage();
      return ok(normalizeTodoRow(updated));
    } catch {
      return fail(t("todo.toasts.saveFailed"));
    }
  });
}

/** Xóa mềm một Việc (`deleted_at = now()`) của chính người dùng đang đăng nhập để có thể Hoàn tác (AD-1, UX-DR9). */
export async function deleteTodoAction(
  idInput: unknown,
): Promise<ActionResult<{ id: string }>> {
  return safeAction(async (user) => {
    const parsed = idSchema.safeParse(idInput);
    if (!parsed.success) return fail(t("common.errors.invalidId"));
    try {
      const [deleted] = await db
        .update(todos)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(ownedById(todos, user.id, parsed.data), isNull(todos.deletedAt)),
        )
        .returning({ id: todos.id });
      if (!deleted) return fail(t("common.errors.notFound"));
      await revalidateTodoPage();
      return ok(deleted);
    } catch {
      return fail(t("todo.toasts.saveFailed"));
    }
  });
}

/** Khôi phục một Việc vừa xóa mềm (`deleted_at = null`) của chính người dùng đang đăng nhập (AD-1, UX-DR9). */
export async function restoreTodoAction(
  idInput: unknown,
): Promise<ActionResult<TodoRecord>> {
  return safeAction(async (user) => {
    const parsed = idSchema.safeParse(idInput);
    if (!parsed.success) return fail(t("todo.toasts.restoreFailed"));
    try {
      const [restored] = await db
        .update(todos)
        .set({ deletedAt: null, updatedAt: new Date() })
        .where(
          and(
            ownedById(todos, user.id, parsed.data),
            isNotNull(todos.deletedAt),
          ),
        )
        .returning(todoReturning);
      if (!restored) return fail(t("todo.toasts.restoreFailed"));
      await revalidateTodoPage();
      return ok(normalizeTodoRow(restored));
    } catch {
      return fail(t("todo.toasts.restoreFailed"));
    }
  });
}
