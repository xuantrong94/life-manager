import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { habitLogs, habits } from "@/db/schema";
import {
  createHabitAction,
  updateHabitAction,
} from "@/features/habits/actions";
import { getHabitDetail } from "@/features/habits/queries";
import { addDays, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;
const today = () => toLocalDate(new Date());

async function habit(name: string) {
  const res = await createHabitAction({
    name,
    kind: "count",
    period: "day",
    targetValue: 2,
    unit: "ly",
    icon: "droplet",
    color: "blue",
  });
  if (!res.ok) throw new Error(res.error.message);
  return res.data.id;
}

beforeEach(async () => {
  await db.delete(habits);
  A = await createUser("habit-detail-a");
  B = await createUser("habit-detail-b");
  asUser(A);
});

afterAll(() => {
  asUser(null);
});

describe("chi tiết Thói quen", () => {
  it("trả tổng Kỳ và hai chuỗi, gộp nhiều Bản ghi cùng ngày", async () => {
    const id = await habit("Uống nước");
    const log = (offset: number, value: number) => ({
      userId: A.id,
      habitId: id,
      date: addDays(today(), offset),
      value,
    });
    await db
      .insert(habitLogs)
      .values([
        log(-5, 2),
        log(-4, 2),
        log(-3, 2),
        log(-1, 1),
        log(-1, 1),
        log(0, 1),
        log(1, 5),
      ]);
    const detail = await getHabitDetail(A.id, id, today());
    expect(detail).toMatchObject({
      habit: { id, name: "Uống nước" },
      total: 1,
      currentStreak: 1,
      longestStreak: 3,
    });
  });

  it("người khác, mã không tồn tại, mã sai và đã lưu trữ đều trả null", async () => {
    const id = await habit("Riêng của A");
    expect(await getHabitDetail(B.id, id, today())).toBeNull();
    expect(
      await getHabitDetail(
        A.id,
        "00000000-0000-4000-8000-000000000000",
        today(),
      ),
    ).toBeNull();
    expect(await getHabitDetail(A.id, "khong-phai-uuid", today())).toBeNull();
    await db
      .update(habits)
      .set({ archivedAt: new Date() })
      .where(eq(habits.id, id));
    expect(await getHabitDetail(A.id, id, today())).toBeNull();
  });

  it("không cộng Bản ghi mang user_id của người khác", async () => {
    const id = await habit("Đọc");
    await db
      .insert(habitLogs)
      .values({ userId: B.id, habitId: id, date: today(), value: 9 });
    expect(await getHabitDetail(A.id, id, today())).toMatchObject({
      total: 0,
      longestStreak: 0,
    });
  });

  it("không cộng Bản ghi của Thói quen khác cùng người dùng", async () => {
    const day = today();
    const id = await habit("Uống nước");
    const other = await habit("Đi bộ");
    await db.insert(habitLogs).values(
      [0, -1, -2].map((offset) => ({
        userId: A.id,
        habitId: other,
        date: addDays(day, offset),
        value: 5,
      })),
    );
    expect(await getHabitDetail(A.id, id, day)).toMatchObject({
      total: 0,
      currentStreak: 0,
      longestStreak: 0,
    });
  });

  it("đổi mục tiêu hoặc Kỳ thì tính lại toàn bộ lịch sử", async () => {
    const day = today();
    const id = await habit("Chạy");
    await db.insert(habitLogs).values(
      [0, -1].map((offset) => ({
        userId: A.id,
        habitId: id,
        date: addDays(day, offset),
        value: 1,
      })),
    );
    expect(await getHabitDetail(A.id, id, day)).toMatchObject({
      currentStreak: 0,
      longestStreak: 0,
    });
    const edit = {
      id,
      name: "Chạy",
      kind: "count",
      unit: "ly",
      icon: "droplet",
      color: "blue",
    };
    await updateHabitAction({ ...edit, period: "day", targetValue: 1 });
    expect(await getHabitDetail(A.id, id, day)).toMatchObject({
      currentStreak: 2,
      longestStreak: 2,
    });
    await updateHabitAction({ ...edit, period: "year", targetValue: 1 });
    const yearly = await getHabitDetail(A.id, id, day);
    // Hai ngày liền nhau có thể thuộc hai năm.
    const years = new Set([day, addDays(day, -1)].map((d) => d.slice(0, 4)));
    expect(yearly).toMatchObject({
      currentStreak: years.size,
      longestStreak: years.size,
    });
  });

  it("biểu đồ 12 tuần chỉ gồm Bản ghi của đúng Thói quen và đúng người", async () => {
    const day = today();
    const id = await habit("Uống nước");
    const other = await habit("Đi bộ");
    const log = (userId: string, habitId: string, offset: number) => ({
      userId,
      habitId,
      date: addDays(day, offset),
      value: 2,
    });
    await db
      .insert(habitLogs)
      .values([
        log(A.id, id, 0),
        log(A.id, id, -100),
        log(A.id, other, -1),
        log(B.id, id, -2),
      ]);
    const detail = await getHabitDetail(A.id, id, day);
    expect(detail?.heatmap.days).toHaveLength(84);
    expect(detail?.heatmap.days.filter((c) => c.value > 0)).toEqual([
      { date: day, value: 2, level: "full" },
    ]);
  });
});
