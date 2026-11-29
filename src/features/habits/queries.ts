import { and, asc, between, eq, isNull, sql } from "drizzle-orm";
import { habitLogs, habits } from "@/db/schema";
import { startOfWeek } from "@/lib/dates";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import {
  habitPeriodStart,
  type HabitRow,
  type HabitTodayRow,
  periodProgress,
} from "./logic";

/** Cột trả ra ngoài feature; kiểu hẹp của kind/period/icon/color đã được kiểm khi ghi. */
const habitColumns = {
  id: habits.id,
  name: habits.name,
  kind: habits.kind,
  period: habits.period,
  targetValue: habits.targetValue,
  unit: habits.unit,
  icon: habits.icon,
  color: habits.color,
};

/** Thói quen chưa lưu trữ của người dùng, cũ trước mới sau (AD-1). */
export async function listHabits(userId: string): Promise<HabitRow[]> {
  const rows = await db
    .select(habitColumns)
    .from(habits)
    .where(and(ownedBy(habits, userId), isNull(habits.archivedAt)))
    .orderBy(asc(habits.createdAt), asc(habits.id));
  return rows as HabitRow[];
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
