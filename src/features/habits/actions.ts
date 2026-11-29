"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { habits } from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { ownedBy, ownedById } from "@/lib/ownership";
import type { HabitRow } from "./logic";
import {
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

function revalidateHabitsPage() {
  try {
    revalidatePath("/habits");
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
      if (result.ok) revalidateHabitsPage();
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
      if (result.ok) revalidateHabitsPage();
      return result;
    } catch {
      return fail(t("habits.toasts.saveFailed"));
    }
  });
}
