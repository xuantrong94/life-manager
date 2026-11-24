"use server";

import { and, isNotNull, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { events } from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t, type ViKey } from "@/lib/i18n/vi";
import { idSchema, ownedById } from "@/lib/ownership";
import { type EventRecord, validateEventRepeat } from "./logic";
import {
  EVENT_COLORS,
  type EventColor,
  type EventRepeat,
  eventSchema,
  updateEventSchema,
} from "./schema";

const VALID_EVENT_REPEATS: readonly EventRepeat[] = [
  "daily",
  "weekly",
  "monthly",
  "yearly",
];

async function revalidateCalendarPage() {
  try {
    revalidatePath("/calendar");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

function firstErrorMessage(issues: { message: string }[]): string {
  const key = issues[0]?.message;
  if (key && key.startsWith("calendar.errors.")) {
    return t(key as ViKey);
  }
  if (key === "common.errors.invalidId") {
    return t("common.errors.invalidId");
  }
  return t("calendar.toasts.saveFailed");
}

const eventReturning = {
  id: events.id,
  title: events.title,
  startDate: events.startDate,
  endDate: events.endDate,
  startTime: events.startTime,
  endTime: events.endTime,
  allDay: events.allDay,
  color: events.color,
  note: events.note,
  repeat: events.repeat,
  repeatDays: events.repeatDays,
  repeatUntil: events.repeatUntil,
  createdAt: events.createdAt,
};

function normalizeEventRow(row: {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  color: string;
  note: string | null;
  repeat: string | null;
  repeatDays: number[] | null;
  repeatUntil: string | null;
  createdAt: Date;
}): EventRecord {
  const color: EventColor = (EVENT_COLORS as readonly string[]).includes(
    row.color,
  )
    ? (row.color as EventColor)
    : "green";
  const repeat: EventRepeat | null =
    row.repeat &&
    (VALID_EVENT_REPEATS as readonly string[]).includes(row.repeat)
      ? (row.repeat as EventRepeat)
      : null;
  return {
    ...row,
    startTime: row.startTime ? row.startTime.slice(0, 5) : null,
    endTime: row.endTime ? row.endTime.slice(0, 5) : null,
    color,
    repeat,
    repeatDays: repeat === "weekly" ? (row.repeatDays ?? []) : null,
    repeatUntil: repeat ? (row.repeatUntil ?? null) : null,
  };
}

/** Tạo một Sự kiện mới (đơn hoặc lặp, một hoặc nhiều ngày) cho người dùng đang đăng nhập (AD-1, AD-2). */
export async function createEventAction(
  input: unknown,
): Promise<ActionResult<EventRecord>> {
  return safeAction(async (user) => {
    const parsed = eventSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    const repeatErr = validateEventRepeat(parsed.data);
    if (repeatErr) {
      return fail(repeatErr.message);
    }
    try {
      const [created] = await db
        .insert(events)
        .values({
          userId: user.id,
          title: parsed.data.title,
          startDate: parsed.data.startDate,
          endDate: parsed.data.endDate,
          startTime: parsed.data.startTime,
          endTime: parsed.data.endTime,
          allDay: parsed.data.allDay,
          color: parsed.data.color,
          note: parsed.data.note,
          repeat: parsed.data.repeat,
          repeatDays: parsed.data.repeatDays,
          repeatUntil: parsed.data.repeatUntil,
        })
        .returning(eventReturning);
      if (!created) return fail(t("calendar.toasts.saveFailed"));
      await revalidateCalendarPage();
      return ok(normalizeEventRow(created));
    } catch {
      return fail(t("calendar.toasts.saveFailed"));
    }
  });
}

/** Cập nhật một Sự kiện (hoặc cả chuỗi Sự kiện lặp) chưa bị xóa mềm của chính người dùng đang đăng nhập (AD-1, AD-2). */
export async function updateEventAction(
  input: unknown,
): Promise<ActionResult<EventRecord>> {
  return safeAction(async (user) => {
    const parsed = updateEventSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    const repeatErr = validateEventRepeat(parsed.data);
    if (repeatErr) {
      return fail(repeatErr.message);
    }
    try {
      const [updated] = await db
        .update(events)
        .set({
          title: parsed.data.title,
          startDate: parsed.data.startDate,
          endDate: parsed.data.endDate,
          startTime: parsed.data.startTime,
          endTime: parsed.data.endTime,
          allDay: parsed.data.allDay,
          color: parsed.data.color,
          note: parsed.data.note,
          repeat: parsed.data.repeat,
          repeatDays: parsed.data.repeatDays,
          repeatUntil: parsed.data.repeatUntil,
          updatedAt: new Date(),
        })
        .where(
          and(
            ownedById(events, user.id, parsed.data.id),
            isNull(events.deletedAt),
          ),
        )
        .returning(eventReturning);
      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateCalendarPage();
      return ok(normalizeEventRow(updated));
    } catch {
      return fail(t("calendar.toasts.saveFailed"));
    }
  });
}

/** Xóa mềm một Sự kiện (`deleted_at = now()`) của chính người dùng đang đăng nhập để có thể Hoàn tác (AD-1, UX-DR9). */
export async function deleteEventAction(
  idInput: unknown,
): Promise<ActionResult<{ id: string }>> {
  return safeAction(async (user) => {
    const parsed = idSchema.safeParse(idInput);
    if (!parsed.success) return fail(t("common.errors.invalidId"));
    try {
      const [deleted] = await db
        .update(events)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(ownedById(events, user.id, parsed.data), isNull(events.deletedAt)),
        )
        .returning({ id: events.id });
      if (!deleted) return fail(t("common.errors.notFound"));
      await revalidateCalendarPage();
      return ok(deleted);
    } catch {
      return fail(t("calendar.toasts.saveFailed"));
    }
  });
}

/** Khôi phục một Sự kiện vừa xóa mềm (`deleted_at = null`) của chính người dùng đang đăng nhập (AD-1, UX-DR9). */
export async function restoreEventAction(
  idInput: unknown,
): Promise<ActionResult<EventRecord>> {
  return safeAction(async (user) => {
    const parsed = idSchema.safeParse(idInput);
    if (!parsed.success) return fail(t("calendar.toasts.restoreFailed"));
    try {
      const [restored] = await db
        .update(events)
        .set({ deletedAt: null, updatedAt: new Date() })
        .where(
          and(
            ownedById(events, user.id, parsed.data),
            isNotNull(events.deletedAt),
          ),
        )
        .returning(eventReturning);
      if (!restored) return fail(t("calendar.toasts.restoreFailed"));
      await revalidateCalendarPage();
      return ok(normalizeEventRow(restored));
    } catch {
      return fail(t("calendar.toasts.restoreFailed"));
    }
  });
}
