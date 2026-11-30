import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { habitItems, habitLogs, habits } from "@/db/schema";
import {
  createHabitAction,
  createHabitItemAction,
  deleteHabitItemAction,
  restoreHabitItemAction,
  setHabitItemStatusAction,
  updateHabitAction,
  updateHabitItemAction,
} from "@/features/habits/actions";
import { HABIT_STUDY_PRESET } from "@/features/habits/logic";
import { getHabitDetail, listHabitItems } from "@/features/habits/queries";
import { toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

async function habit(patch: Record<string, unknown> = {}) {
  const res = await createHabitAction({
    ...HABIT_STUDY_PRESET,
    name: "Học tập",
    unit: "",
    ...patch,
  });
  if (!res.ok) throw new Error(res.error.message);
  return res.data;
}

const itemInput = (habitId: string) => ({
  habitId,
  title: "Bài đọc",
  dueDate: "2026-12-04",
  status: "todo",
});

async function add(habitId: string) {
  const res = await createHabitItemAction(itemInput(habitId));
  if (!res.ok) throw new Error(res.error.message);
  return res.data;
}

beforeEach(async () => {
  await db.delete(habits);
  A = await createUser("habit-items-a");
  B = await createUser("habit-items-b");
  asUser(A);
});

afterAll(() => {
  asUser(null);
});

describe("mẫu Học tập", () => {
  it("lưu preset; sửa Thói quen không đổi preset", async () => {
    const created = await habit();
    expect(created).toMatchObject({ preset: "study", targetValue: 600 });
    const res = await updateHabitAction({
      ...HABIT_STUDY_PRESET,
      preset: "custom",
      id: created.id,
      name: "Ôn thi",
      unit: "",
    });
    expect(res).toMatchObject({ ok: true, data: { preset: "study" } });
  });
});

describe("Bài tập", () => {
  it("thêm, đổi trạng thái, sửa; không tạo Bản ghi và không đổi tiến độ", async () => {
    const h = await habit();
    const item = await add(h.id);
    const today = toLocalDate(new Date());
    const before = await getHabitDetail(A.id, h.id, today);
    expect(
      await setHabitItemStatusAction({ id: item.id, status: "done" }),
    ).toMatchObject({ ok: true, data: { status: "done" } });
    expect(
      await updateHabitItemAction({
        id: item.id,
        title: "Báo cáo",
        dueDate: null,
        status: "doing",
      }),
    ).toMatchObject({ ok: true });
    expect(await listHabitItems(A.id, h.id)).toEqual([
      { ...item, title: "Báo cáo", dueDate: null, status: "doing" },
    ]);
    expect(await db.select().from(habitLogs)).toHaveLength(0);
    expect(await getHabitDetail(A.id, h.id, today)).toEqual(before);
  });

  it("xóa mềm rồi khôi phục đúng id", async () => {
    const h = await habit();
    const item = await add(h.id);
    expect((await deleteHabitItemAction({ id: item.id })).ok).toBe(true);
    expect(await listHabitItems(A.id, h.id)).toEqual([]);
    expect((await deleteHabitItemAction({ id: item.id })).ok).toBe(false);
    expect(
      (await setHabitItemStatusAction({ id: item.id, status: "done" })).ok,
    ).toBe(false);
    expect((await restoreHabitItemAction({ id: item.id })).ok).toBe(true);
    expect(await listHabitItems(A.id, h.id)).toEqual([item]);
    expect((await restoreHabitItemAction({ id: item.id })).ok).toBe(false);
  });

  it("người khác không đọc, không ghi được", async () => {
    const h = await habit();
    const item = await add(h.id);
    const gone = await add(h.id);
    await deleteHabitItemAction({ id: gone.id });
    asUser(B);
    expect(await listHabitItems(B.id, h.id)).toEqual([]);
    const attempts = [
      await createHabitItemAction(itemInput(h.id)),
      await updateHabitItemAction({
        id: item.id,
        title: "Của B",
        dueDate: null,
        status: "done",
      }),
      await setHabitItemStatusAction({ id: item.id, status: "done" }),
      await deleteHabitItemAction({ id: item.id }),
      await restoreHabitItemAction({ id: gone.id }),
    ];
    expect(attempts.map((r) => r.ok)).toEqual(attempts.map(() => false));
    expect(await listHabitItems(A.id, h.id)).toEqual([item]);
  });

  it("chặn Thói quen không phải mẫu và Thói quen đã lưu trữ", async () => {
    const plain = await habit({ preset: "custom", name: "Tự học" });
    expect((await createHabitItemAction(itemInput(plain.id))).ok).toBe(false);
    const h = await habit();
    const item = await add(h.id);
    await db
      .update(habits)
      .set({ archivedAt: new Date() })
      .where(eq(habits.id, h.id));
    expect(await listHabitItems(A.id, h.id)).toEqual([]);
    expect((await createHabitItemAction(itemInput(h.id))).ok).toBe(false);
    expect((await deleteHabitItemAction({ id: item.id })).ok).toBe(false);
  });

  it("tối đa 200 mục chưa xóa, kể cả khi khôi phục", async () => {
    const h = await habit();
    const first = await add(h.id);
    await db.insert(habitItems).values(
      Array.from({ length: 199 }, (_, i) => ({
        userId: A.id,
        habitId: h.id,
        title: `Bài ${i}`,
        status: i % 2 ? "done" : "todo",
      })),
    );
    const full = {
      ok: false,
      error: { message: t("habits.items.errors.limitReached") },
    };
    expect(await createHabitItemAction(itemInput(h.id))).toMatchObject(full);
    await deleteHabitItemAction({ id: first.id });
    await add(h.id);
    expect(await restoreHabitItemAction({ id: first.id })).toMatchObject(full);
  });

  it("chưa đăng nhập thì không ghi được", async () => {
    const h = await habit();
    asUser(null);
    expect((await createHabitItemAction(itemInput(h.id))).ok).toBe(false);
  });
});
