import { and, asc, between, eq, isNull, lte, sql } from "drizzle-orm";
import { cache } from "react";
import { habitItems, habitLogs, habits } from "@/db/schema";
import { startOfWeek } from "@/lib/dates";
import { db } from "@/lib/db";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import {
  buildHabitHeatmap,
  currentStreak,
  type HabitDetailData,
  type HabitItem,
  habitPeriodStart,
  type HabitRow,
  type HabitTodayRow,
  longestStreak,
  periodProgress,
} from "./logic";

/** Cột trả ra ngoài feature; kiểu hẹp của kind/period/icon/color đã được kiểm khi ghi. */
const habitColumns = {
  id: habits.id,
  preset: habits.preset,
  name: habits.name,
  kind: habits.kind,
  period: habits.period,
  targetValue: habits.targetValue,
  unit: habits.unit,
  icon: habits.icon,
  color: habits.color,
};

const listHabitsCached = cache(async (userId: string): Promise<HabitRow[]> => {
  const rows = await db
    .select(habitColumns)
    .from(habits)
    .where(and(ownedBy(habits, userId), isNull(habits.archivedAt)))
    .orderBy(asc(habits.createdAt), asc(habits.id));
  return rows as HabitRow[];
});

/** Thói quen chưa lưu trữ của người dùng, cũ trước mới sau (khử trùng trong cùng request, AD-1). */
export async function listHabits(userId: string): Promise<HabitRow[]> {
  return listHabitsCached(userId);
}

/** Thói quen chưa lưu trữ kèm tổng Kỳ hiện tại tính đến `today` (Story 4.2, FR-27). */
export async function listHabitsToday(
  userId: string,
  today: string,
): Promise<HabitTodayRow[]> {
  const yearStart = habitPeriodStart("year", today);
  const weekStart = startOfWeek(today);
  // Tuần đầu năm có thể bắt đầu từ năm trước.
  const from = weekStart < yearStart ? weekStart : yearStart;
  const [rows, days, notes] = await Promise.all([
    listHabits(userId),
    db
      .select({
        habitId: habitLogs.habitId,
        date: habitLogs.date,
        value: sql<number>`sum(${habitLogs.value})`.mapWith(Number),
      })
      .from(habitLogs)
      .where(
        and(ownedBy(habitLogs, userId), between(habitLogs.date, from, today)),
      )
      .groupBy(habitLogs.habitId, habitLogs.date),
    db
      .select({ habitId: habitLogs.habitId, note: habitLogs.note })
      .from(habitLogs)
      .where(and(ownedBy(habitLogs, userId), eq(habitLogs.date, today))),
  ]);
  // Không dùng Map.groupBy: dự án chưa ghim Node 21 trở lên.
  const byHabit = new Map<string, typeof days>();
  for (const day of days) {
    const list = byHabit.get(day.habitId);
    if (list) list.push(day);
    else byHabit.set(day.habitId, [day]);
  }
  const todayNotes = new Map(notes.map((n) => [n.habitId, n.note]));
  return rows.map((habit) => {
    const logs = byHabit.get(habit.id) ?? [];
    return {
      ...habit,
      total: periodProgress(habit, logs, today).total,
      doneToday: todayNotes.has(habit.id),
      todayNote:
        habit.kind === "check" ? (todayNotes.get(habit.id) ?? null) : null,
    };
  });
}

/** Chi tiết một Thói quen; `null` khi mã sai, không thuộc người dùng hoặc đã lưu trữ (AD-1). */
export async function getHabitDetail(
  userId: string,
  id: string,
  today: string,
): Promise<HabitDetailData | null> {
  if (!idSchema.safeParse(id).success) return null;
  const [rows, days] = await Promise.all([
    db
      .select(habitColumns)
      .from(habits)
      .where(and(ownedById(habits, userId, id), isNull(habits.archivedAt))),
    // Chuỗi dài nhất cần toàn bộ lịch sử; gộp theo ngày để giới hạn số dòng.
    db
      .select({
        date: habitLogs.date,
        value: sql<number>`sum(${habitLogs.value})`.mapWith(Number),
      })
      .from(habitLogs)
      .where(
        and(
          ownedBy(habitLogs, userId),
          eq(habitLogs.habitId, id),
          lte(habitLogs.date, today),
        ),
      )
      .groupBy(habitLogs.date),
  ]);
  const habit = rows[0] as HabitRow | undefined;
  if (!habit) return null;
  return {
    habit,
    total: periodProgress(habit, days, today).total,
    currentStreak: currentStreak(habit, days, today),
    longestStreak: longestStreak(habit, days, today),
    heatmap: buildHabitHeatmap(habit, days, today),
  };
}

/** Bài tập chưa xóa của một Thói quen mẫu Học tập đang dùng, theo thứ tự tạo (AD-1). */
export async function listHabitItems(
  userId: string,
  habitId: string,
): Promise<HabitItem[]> {
  if (!idSchema.safeParse(habitId).success) return [];
  const rows = await db
    .select({
      id: habitItems.id,
      habitId: habitItems.habitId,
      title: habitItems.title,
      status: habitItems.status,
      dueDate: habitItems.dueDate,
    })
    .from(habitItems)
    .innerJoin(habits, eq(habits.id, habitItems.habitId))
    .where(
      and(
        ownedBy(habitItems, userId),
        ownedBy(habits, userId),
        eq(habitItems.habitId, habitId),
        eq(habits.preset, "study"),
        isNull(habits.archivedAt),
        isNull(habitItems.deletedAt),
      ),
    )
    .orderBy(asc(habitItems.createdAt), asc(habitItems.id));
  return rows as HabitItem[];
}

export type HabitDashboardItem = {
  habitId: string;
  name: string;
  kind: HabitRow["kind"];
  period: HabitRow["period"];
  targetValue: number;
  unit: string;
  total: number;
};

export type HabitsDashboardSummary = {
  study: HabitDashboardItem | null;
  reading: HabitDashboardItem | null;
};

function toDashboardItem(h: HabitTodayRow | undefined): HabitDashboardItem | null {
  if (!h) return null;
  return {
    habitId: h.id,
    name: h.name,
    kind: h.kind,
    period: h.period,
    targetValue: h.targetValue,
    unit: h.unit,
    total: h.total,
  };
}

/**
 * Tổng hợp Thói quen Học tập và Đọc sách cho Thẻ tổng quan Dashboard (AR7, AD-1).
 * Lấy thói quen chưa lưu trữ đầu tiên của mẫu `study` và mẫu `reading` trong một truy vấn `listHabitsToday`;
 * không có cả hai thì trả `null`.
 */
export async function getSummary(
  userId: string,
  today: string,
): Promise<HabitsDashboardSummary | null> {
  const list = await listHabitsToday(userId, today);
  const study = toDashboardItem(list.find((h) => h.preset === "study"));
  const reading = toDashboardItem(list.find((h) => h.preset === "reading"));
  if (!study && !reading) return null;
  return { study, reading };
}
