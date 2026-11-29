"use server";

import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { habitLogs, habits } from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { ownedBy, ownedById } from "@/lib/ownership";
import { type HabitKind, type HabitRow, validateHabitLogValue } from "./logic";
import {
  habitCheckSchema,
  habitLogIdSchema,
  habitLogSchema,
  habitSchema,
  MAX_HABITS_PER_USER,
  normalizeHabitText,
  updateHabitSchema,
} from "./schema";

const returning = {
  id: habits.id,
  name: habits.name,
  kind: habits.kind,
  period: habits.period,
  targetValue: habits.targetValue,
  unit: habits.unit,
  icon: habits.icon,
  color: habits.color,
};

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Một người dùng chỉ ghi Thói quen lần lượt: kiểm trùng tên và giới hạn không bị chạy song song vượt qua. */
async function lockHabits(tx: Tx, userId: string) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtext(${`${userId}:habits`}))`,
  );
}

const nameKey = (name: string) =>
  normalizeHabitText(name).toLocaleLowerCase("vi-VN");

/** `idSchema` trả khóa i18n; các lỗi còn lại của schema đã là câu tiếng Việt. */
function inputError(issues: { message: string }[]) {
  const message = issues[0].message;
  return fail(
    message === "common.errors.invalidId"
      ? t("common.errors.invalidId")
      : message,
  );
}

function revalidateHabitPages() {
  try {
    revalidatePath("/habits");
    // Trang động phải ghi đúng đường dẫn file, gồm cả nhóm route, thì tag mới khớp.
    revalidatePath("/(site)/habits/[id]", "page");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

/** Tạo Thói quen tùy chỉnh cho người dùng đang đăng nhập (Story 4.1, FR-26). */
export async function createHabitAction(
  input: unknown,
): Promise<ActionResult<HabitRow>> {
  return safeAction(async (user) => {
    const parsed = habitSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    try {
      const result = await db.transaction(async (tx) => {
        await lockHabits(tx, user.id);
        const existing = await tx
          .select({ name: habits.name })
          .from(habits)
          .where(ownedBy(habits, user.id));
        if (existing.length >= MAX_HABITS_PER_USER) {
          return fail(t("habits.errors.limitReached"));
        }
        const wanted = nameKey(parsed.data.name);
        if (existing.some((h) => nameKey(h.name) === wanted)) {
          return fail(t("habits.errors.duplicateName"));
        }
        const [created] = await tx
          .insert(habits)
          .values({ ...parsed.data, userId: user.id })
          .returning(returning);
        return ok(created as HabitRow);
      });
      if (result.ok) revalidateHabitPages();
      return result;
    } catch {
      return fail(t("habits.toasts.saveFailed"));
    }
  });
}

/** Sửa Thói quen của chính người dùng; Kiểu theo dõi không đổi được. */
export async function updateHabitAction(
  input: unknown,
): Promise<ActionResult<HabitRow>> {
  return safeAction(async (user) => {
    const parsed = updateHabitSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const { id, kind, name, period, targetValue, unit, icon, color } =
      parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        await lockHabits(tx, user.id);
        const existing = await tx
          .select({ id: habits.id, name: habits.name, kind: habits.kind })
          .from(habits)
          .where(ownedBy(habits, user.id));
        const target = existing.find((h) => h.id === id);
        if (!target) return fail(t("common.errors.notFound"));
        if (target.kind !== kind) return fail(t("habits.errors.kindLocked"));
        const wanted = nameKey(name);
        if (existing.some((h) => h.id !== id && nameKey(h.name) === wanted)) {
          return fail(t("habits.errors.duplicateName"));
        }
        const [updated] = await tx
          .update(habits)
          .set({
            name,
            period,
            targetValue,
            unit,
            icon,
            color,
            updatedAt: new Date(),
          })
          .where(ownedById(habits, user.id, id))
          .returning(returning);
        return updated
          ? ok(updated as HabitRow)
          : fail(t("common.errors.notFound"));
      });
      if (result.ok) revalidateHabitPages();
      return result;
    } catch {
      return fail(t("habits.toasts.saveFailed"));
    }
  });
}

/** Mỗi Thói quen chỉ nhận một lượt ghi tại một thời điểm: giữ tối đa một Bản ghi đánh dấu mỗi ngày. */
async function lockHabitLogs(tx: Tx, userId: string, habitId: string) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtext(${`${userId}:habit-log:${habitId}`}))`,
  );
}

/** Kiểu theo dõi của Thói quen chưa lưu trữ thuộc người dùng; `null` nếu không có. */
async function findActiveHabitKind(
  tx: Tx,
  userId: string,
  habitId: string,
): Promise<HabitKind | null> {
  const [row] = await tx
    .select({ kind: habits.kind })
    .from(habits)
    .where(and(ownedById(habits, userId, habitId), isNull(habits.archivedAt)));
  return (row?.kind as HabitKind | undefined) ?? null;
}

/** Ghi một lần thực hiện cho hôm nay với Kiểu duration, count, progress (Story 4.2, FR-27). */
export async function logHabitAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return safeAction(async (user) => {
    const parsed = habitLogSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const { habitId, value, note } = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        const kind = await findActiveHabitKind(tx, user.id, habitId);
        if (!kind) return fail(t("common.errors.notFound"));
        if (kind === "check") return fail(t("common.errors.generic"));
        const invalid = validateHabitLogValue(kind, value);
        if (invalid) return fail(invalid);
        const [created] = await tx
          .insert(habitLogs)
          .values({
            userId: user.id,
            habitId,
            // Ngày do máy chủ tính theo múi giờ người dùng (AD-4), không nhận từ client.
            date: toLocalDate(new Date()),
            value,
            note: note ?? null,
          })
          .returning({ id: habitLogs.id });
        return ok(created);
      });
      if (result.ok) revalidateHabitPages();
      return result;
    } catch {
      return fail(t("habits.log.toasts.saveFailed"));
    }
  });
}

/** Hoàn tác chỉ xóa được Bản ghi vừa tạo; toast 6 giây có thể bị giữ lâu hơn khi rê chuột. */
const UNDO_WINDOW = sql`now() - interval '10 minutes'`;

/** Hoàn tác một lần ghi: xóa đúng Bản ghi vừa tạo của chính người dùng. */
export async function undoHabitLogAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return safeAction(async (user) => {
    const parsed = habitLogIdSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    try {
      const [removed] = await db
        .delete(habitLogs)
        .where(
          and(
            ownedById(habitLogs, user.id, parsed.data.id),
            gt(habitLogs.createdAt, UNDO_WINDOW),
          ),
        )
        .returning({ id: habitLogs.id });
      if (!removed) return fail(t("common.errors.notFound"));
      revalidateHabitPages();
      return ok(removed);
    } catch {
      return fail(t("habits.log.toasts.undoFailed"));
    }
  });
}

/**
 * Đặt trạng thái đánh dấu của hôm nay (gọi lặp vẫn cho cùng kết quả).
 * `changed` cho biết trạng thái có đổi; khi bỏ đánh dấu, `note` là ghi chú vừa xóa để Hoàn tác.
 */
export async function setHabitCheckAction(
  input: unknown,
): Promise<ActionResult<{ changed: boolean; note: string | null }>> {
  return safeAction(async (user) => {
    const parsed = habitCheckSchema.safeParse(input);
    if (!parsed.success) return inputError(parsed.error.issues);
    const { habitId, done, note } = parsed.data;
    try {
      const result = await db.transaction(async (tx) => {
        await lockHabitLogs(tx, user.id, habitId);
        const kind = await findActiveHabitKind(tx, user.id, habitId);
        if (!kind) return fail(t("common.errors.notFound"));
        if (kind !== "check") return fail(t("common.errors.generic"));
        const today = toLocalDate(new Date());
        const todayLog = and(
          ownedBy(habitLogs, user.id),
          eq(habitLogs.habitId, habitId),
          eq(habitLogs.date, today),
        );
        if (!done) {
          const removed = await tx
            .delete(habitLogs)
            .where(todayLog)
            .returning({ note: habitLogs.note });
          return ok({
            changed: removed.length > 0,
            note: removed[0]?.note ?? null,
          });
        }
        const [existing] = await tx
          .select({ note: habitLogs.note })
          .from(habitLogs)
          .where(todayLog);
        if (existing) {
          if (note !== undefined) {
            await tx
              .update(habitLogs)
              .set({ note, updatedAt: new Date() })
              .where(todayLog);
          }
          return ok({
            changed: false,
            note: note === undefined ? existing.note : note,
          });
        }
        await tx.insert(habitLogs).values({
          userId: user.id,
          habitId,
          date: today,
          value: 1,
          note: note ?? null,
        });
        return ok({ changed: true, note: note ?? null });
      });
      if (result.ok) revalidateHabitPages();
      return result;
    } catch {
      return fail(t("habits.log.toasts.saveFailed"));
    }
  });
}
