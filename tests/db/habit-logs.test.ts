import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { habitLogs, habits } from "@/db/schema";
import {
  createHabitAction,
  listHabitsTodayAction,
  logHabitAction,
  setHabitCheckAction,
  undoHabitLogAction,
} from "@/features/habits/actions";
import { listHabitsToday } from "@/features/habits/queries";
import { toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;
const today = () => toLocalDate(new Date());

async function habit(name: string, kind = "count", period = "day") {
  const res = await createHabitAction({
    name,
    kind,
    period,
    targetValue: 1,
    unit: "ly",
    icon: "droplet",
    color: "blue",
  });
  if (!res.ok) throw new Error(res.error.message);
  return res.data.id;
}

const logs = (habitId: string) =>
  db.select().from(habitLogs).where(eq(habitLogs.habitId, habitId));

beforeEach(async () => {
  await db.delete(habits);
  A = await createUser("habit-logs-a");
  B = await createUser("habit-logs-b");
  asUser(A);
});

afterAll(() => {
  asUser(null);
});

describe("ghi nhận", () => {
  it("ghi đúng người, đúng hôm nay, kèm ghi chú; mỗi lần là một Bản ghi", async () => {
    const id = await habit("Uống nước");
    await logHabitAction({ habitId: id, value: 1 });
    await logHabitAction({ habitId: id, value: 2, note: " ly to " });
    const rows = await logs(id);
    expect(rows).toHaveLength(2);
    expect(rows.every((r) => r.userId === A.id && r.date === today())).toBe(
      true,
    );
    expect(rows.map((r) => r.note).sort()).toEqual(["ly to", null].sort());
    const [row] = await listHabitsToday(A.id, today());
    expect(row).toMatchObject({ total: 3, doneToday: true, todayNote: null });
  });

  it("bỏ qua ngày do client gửi; chặn số lượng sai và Kiểu đánh dấu", async () => {
    const id = await habit("Học", "duration");
    const res = await logHabitAction({
      habitId: id,
      value: 15,
      date: "2020-01-01",
    });
    expect(res.ok).toBe(true);
    expect((await logs(id))[0].date).toBe(today());
    expect((await logHabitAction({ habitId: id, value: 1441 })).ok).toBe(false);
    expect((await logHabitAction({ habitId: id, value: 0 })).ok).toBe(false);
    const check = await habit("Ngủ sớm", "check");
    expect((await logHabitAction({ habitId: check, value: 1 })).ok).toBe(false);
    expect((await setHabitCheckAction({ habitId: id, done: true })).ok).toBe(
      false,
    );
    expect(await logs(id)).toHaveLength(1);
  });

  it("Hoàn tác xóa đúng Bản ghi vừa tạo", async () => {
    const id = await habit("Uống nước");
    const first = await logHabitAction({ habitId: id, value: 1 });
    const second = await logHabitAction({ habitId: id, value: 5 });
    if (!first.ok || !second.ok) throw new Error("không ghi được");
    expect((await undoHabitLogAction({ id: second.data.id })).ok).toBe(true);
    expect((await logs(id)).map((r) => r.id)).toEqual([first.data.id]);
    expect((await undoHabitLogAction({ id: second.data.id })).ok).toBe(false);
  });

  it("đánh dấu: gửi đồng thời chỉ có một Bản ghi", async () => {
    const id = await habit("Ngủ sớm", "check");
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        setHabitCheckAction({ habitId: id, done: true }),
      ),
    );
    expect(results.every((r) => r.ok)).toBe(true);
    expect(results.filter((r) => r.ok && r.data.changed)).toHaveLength(1);
    expect(await logs(id)).toHaveLength(1);
  });

  it("đánh dấu: sửa ghi chú, bỏ đánh dấu trả ghi chú để khôi phục", async () => {
    const id = await habit("Ngủ sớm", "check");
    await setHabitCheckAction({ habitId: id, done: true, note: "đầu" });
    await setHabitCheckAction({ habitId: id, done: true });
    expect((await logs(id))[0].note).toBe("đầu");
    await setHabitCheckAction({ habitId: id, done: true, note: "sửa" });
    const [row] = await listHabitsToday(A.id, today());
    expect(row).toMatchObject({ total: 1, doneToday: true, todayNote: "sửa" });
    const off = await setHabitCheckAction({ habitId: id, done: false });
    expect(off).toEqual({ ok: true, data: { changed: true, note: "sửa" } });
    expect(await logs(id)).toHaveLength(0);
    const again = await setHabitCheckAction({ habitId: id, done: false });
    expect(again).toEqual({ ok: true, data: { changed: false, note: null } });
    await setHabitCheckAction({ habitId: id, done: true, note: "sửa" });
    expect((await logs(id))[0].note).toBe("sửa");
  });

  it("tổng Kỳ chỉ gồm Bản ghi trong Kỳ, kể cả tuần vắt qua năm", async () => {
    const week = await habit("Tuần", "count", "week");
    const year = await habit("Năm", "count", "year");
    for (const habitId of [week, year]) {
      await db.insert(habitLogs).values(
        ["2026-12-27", "2026-12-28", "2027-01-01"].map((date) => ({
          userId: A.id,
          habitId,
          date,
          value: 2,
        })),
      );
    }
    const rows = await listHabitsToday(A.id, "2027-01-01");
    expect(rows.map((r) => r.total)).toEqual([4, 2]);
  });

  it("giữa năm: tổng tháng và năm gồm cả Bản ghi trước tuần hiện tại", async () => {
    const month = await habit("Tháng", "count", "month");
    const year = await habit("Năm", "count", "year");
    for (const habitId of [month, year]) {
      await db.insert(habitLogs).values(
        ["2026-02-10", "2026-07-02", "2026-07-15"].map((date) => ({
          userId: A.id,
          habitId,
          date,
          value: 3,
        })),
      );
    }
    const rows = await listHabitsToday(A.id, "2026-07-15");
    expect(rows.map((r) => r.total)).toEqual([6, 9]);
  });

  it("đánh dấu chỉ đụng Bản ghi hôm nay của đúng Thói quen", async () => {
    const id = await habit("Ngủ sớm", "check", "week");
    const other = await habit("Giãn cơ", "check");
    await db.insert(habitLogs).values({
      userId: A.id,
      habitId: id,
      date: "2020-01-01",
      value: 1,
      note: "cũ",
    });
    await setHabitCheckAction({ habitId: other, done: true, note: "khác" });
    const [before] = await listHabitsToday(A.id, today());
    expect(before).toMatchObject({ doneToday: false, todayNote: null });
    await setHabitCheckAction({ habitId: id, done: true, note: "mới" });
    expect(await logs(id)).toHaveLength(2);
    await setHabitCheckAction({ habitId: id, done: true, note: "" });
    const cleared = (await logs(id)).find((r) => r.date === today());
    expect(cleared?.note).toBeNull();
    await setHabitCheckAction({ habitId: id, done: false });
    expect((await logs(id)).map((r) => r.note)).toEqual(["cũ"]);
    expect((await logs(other)).map((r) => r.note)).toEqual(["khác"]);
  });

  it("Hoàn tác không xóa được Bản ghi cũ", async () => {
    const id = await habit("Uống nước");
    const [old] = await db
      .insert(habitLogs)
      .values({
        userId: A.id,
        habitId: id,
        date: today(),
        value: 1,
        createdAt: new Date(Date.now() - 11 * 60 * 1000),
      })
      .returning({ id: habitLogs.id });
    expect((await undoHabitLogAction({ id: old.id })).ok).toBe(false);
    expect(await logs(id)).toHaveLength(1);
  });

  it("Thói quen đã lưu trữ không nhận Bản ghi", async () => {
    const id = await habit("Cũ");
    await db
      .update(habits)
      .set({ archivedAt: new Date() })
      .where(eq(habits.id, id));
    const res = await logHabitAction({ habitId: id, value: 1 });
    expect(res).toEqual({
      ok: false,
      error: { message: t("common.errors.notFound") },
    });
    expect(await logs(id)).toHaveLength(0);
    const check = await habit("Cũ nữa", "check");
    await db
      .update(habits)
      .set({ archivedAt: new Date() })
      .where(eq(habits.id, check));
    expect((await setHabitCheckAction({ habitId: check, done: true })).ok).toBe(
      false,
    );
    expect(await logs(check)).toHaveLength(0);
  });
});

describe("cách ly người dùng", () => {
  it("B không đọc, ghi, đánh dấu, bỏ hay hoàn tác được Bản ghi của A", async () => {
    const id = await habit("Uống nước");
    const check = await habit("Ngủ sớm", "check");
    const mine = await logHabitAction({ habitId: id, value: 1, note: "của A" });
    await setHabitCheckAction({ habitId: check, done: true, note: "riêng" });
    if (!mine.ok) throw new Error(mine.error.message);
    asUser(B);
    const notFound = {
      ok: false,
      error: { message: t("common.errors.notFound") },
    };
    expect(await logHabitAction({ habitId: id, value: 1 })).toEqual(notFound);
    expect(
      await setHabitCheckAction({ habitId: check, done: true, note: "B" }),
    ).toEqual(notFound);
    expect(await setHabitCheckAction({ habitId: check, done: false })).toEqual(
      notFound,
    );
    expect(await undoHabitLogAction({ id: mine.data.id })).toEqual(notFound);
    expect(await listHabitsToday(B.id, today())).toEqual([]);
    expect(await logs(id)).toHaveLength(1);
    expect((await logs(check))[0].note).toBe("riêng");
  });

  it("chưa đăng nhập thì không ghi", async () => {
    const id = await habit("Uống nước");
    asUser(null);
    expect((await logHabitAction({ habitId: id, value: 1 })).ok).toBe(false);
    expect(await logs(id)).toHaveLength(0);
  });
});

describe("danh sách chọn của menu +", () => {
  it("chỉ trả Thói quen chưa lưu trữ của người đăng nhập, kèm tiến độ hôm nay", async () => {
    const mine = await habit("Uống nước");
    const archived = await habit("Cũ");
    await db
      .update(habits)
      .set({ archivedAt: new Date() })
      .where(eq(habits.id, archived));
    await logHabitAction({ habitId: mine, value: 2 });
    asUser(B);
    await habit("Của B");
    asUser(A);
    const res = await listHabitsTodayAction();
    if (!res.ok) throw new Error(res.error.message);
    expect(res.data.today).toBe(today());
    expect(res.data.habits.map((h) => h.id)).toEqual([mine]);
    expect(res.data.habits[0]).toMatchObject({ total: 2, doneToday: true });
  });

  it("chưa đăng nhập thì không đọc được", async () => {
    asUser(null);
    expect((await listHabitsTodayAction()).ok).toBe(false);
  });
});
