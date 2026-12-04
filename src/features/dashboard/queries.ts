import { sql } from "drizzle-orm";
import {
  events,
  finBills,
  finBudgets,
  finSavingsGoals,
  finTransactions,
  habits,
  mealPlans,
  mealRecipes,
  notes,
  todos,
} from "@/db/schema";
import { getMyRoom } from "@/features/meals/access";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";

/**
 * Kiểm tra người dùng đã từng tạo bất kỳ dữ liệu nào chưa (gồm cả mục xóa mềm)
 * hoặc đang tham gia Phòng Nấu cùng nhau (AD-1). Ví và Danh mục mặc định không tính.
 */
export async function hasAnyUserData(userId: string): Promise<boolean> {
  const [room, rows] = await Promise.all([
    getMyRoom(userId),
    db
      .select({
        has: sql<boolean>`(
          exists (select 1 from ${todos} where ${ownedBy(todos, userId)})
          or exists (select 1 from ${events} where ${ownedBy(events, userId)})
          or exists (select 1 from ${finTransactions} where ${ownedBy(finTransactions, userId)})
          or exists (select 1 from ${finBudgets} where ${ownedBy(finBudgets, userId)})
          or exists (select 1 from ${finBills} where ${ownedBy(finBills, userId)})
          or exists (select 1 from ${finSavingsGoals} where ${ownedBy(finSavingsGoals, userId)})
          or exists (select 1 from ${habits} where ${ownedBy(habits, userId)})
          or exists (select 1 from ${mealPlans} where ${ownedBy(mealPlans, userId)})
          or exists (select 1 from ${mealRecipes} where ${ownedBy(mealRecipes, userId)})
          or exists (select 1 from ${notes} where ${ownedBy(notes, userId)})
        )`,
      })
      .from(sql`(select 1) as _probe`),
  ]);

  return Boolean(room) || Boolean(rows[0]?.has);
}
