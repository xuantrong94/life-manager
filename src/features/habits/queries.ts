import { and, asc, isNull } from "drizzle-orm";
import { habits } from "@/db/schema";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import type { HabitRow } from "./logic";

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
