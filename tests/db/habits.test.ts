import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { habits } from "@/db/schema";
import {
  createHabitAction,
  updateHabitAction,
} from "@/features/habits/actions";
import { readingLibraryHref } from "@/features/habits/logic";
import { listHabits } from "@/features/habits/queries";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

const input = {
  name: "Uống nước",
  kind: "count",
  period: "day",
  targetValue: 8,
  unit: "ly",
  icon: "droplet",
  color: "blue",
};

async function create(patch: Record<string, unknown> = {}) {
  const res = await createHabitAction({ ...input, ...patch });
  if (!res.ok) throw new Error(res.error.message);
  return res.data;
}

beforeEach(async () => {
  await db.delete(habits);
  A = await createUser("habits-a");
  B = await createUser("habits-b");
  asUser(A);
});

afterAll(() => {
  asUser(null);
});

describe("tạo và đọc", () => {
  it("lưu đủ thông tin, giá trị mặc định cho story sau", async () => {
    const created = await create();
    expect(await listHabits(A.id)).toEqual([created]);
    expect(created).toMatchObject({ ...input, targetValue: 8 });
    const [row] = await db
      .select()
      .from(habits)
      .where(eq(habits.id, created.id));
    expect(row).toMatchObject({
      userId: A.id,
      preset: "custom",
      showInTodo: true,
      archivedAt: null,
    });
  });

  it("đủ bốn Kiểu theo dõi và bốn Kỳ, đơn vị cố định cho check và duration", async () => {
    await create({
      name: "a",
      kind: "check",
      period: "week",
      targetValue: 3,
      unit: "x",
    });
    await create({
      name: "b",
      kind: "duration",
      period: "month",
      targetValue: 600,
    });
    await create({ name: "c", kind: "count", period: "day" });
    await create({
      name: "d",
      kind: "progress",
      period: "year",
      targetValue: 24,
      unit: "cuốn",
    });
    expect(
      (await listHabits(A.id)).map((h) => [h.kind, h.period, h.unit]),
    ).toEqual([
      ["check", "week", "lần"],
      ["duration", "month", "phút"],
      ["count", "day", "ly"],
      ["progress", "year", "cuốn"],
    ]);
  });

  it("chưa đăng nhập thì không tạo được", async () => {
    asUser(null);
    const res = await createHabitAction(input);
    expect(res.ok).toBe(false);
    expect(await db.select().from(habits)).toHaveLength(0);
  });

  it("dữ liệu sai bị từ chối ở server", async () => {
    const res = await createHabitAction({
      ...input,
      kind: "check",
      period: "week",
      targetValue: 8,
    });
    expect(res).toMatchObject({
      ok: false,
      error: { message: "Kỳ tuần tối đa 7 lần." },
    });
    expect(await listHabits(A.id)).toHaveLength(0);
  });
});

describe("trùng tên và giới hạn", () => {
  it("không trùng tên trong cùng người dùng, người khác dùng được", async () => {
    await create();
    const dup = await createHabitAction({ ...input, name: "  uống   NƯỚC " });
    expect(dup).toMatchObject({
      ok: false,
      error: { message: t("habits.errors.duplicateName") },
    });
    asUser(B);
    expect((await createHabitAction(input)).ok).toBe(true);
  });

  it("hai yêu cầu cùng tên chạy đồng thời chỉ tạo một", async () => {
    const results = await Promise.all([
      createHabitAction(input),
      createHabitAction(input),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await listHabits(A.id)).toHaveLength(1);
  });

  it("tối đa 100 Thói quen, kể cả khi hai yêu cầu cuối chạy đồng thời", async () => {
    await db.insert(habits).values(
      Array.from({ length: 99 }, (_, i) => ({
        ...input,
        name: `Thói quen ${i}`,
        userId: A.id,
      })),
    );
    const results = await Promise.all([
      createHabitAction({ ...input, name: "Cuối 1" }),
      createHabitAction({ ...input, name: "Cuối 2" }),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.find((r) => !r.ok)).toMatchObject({
      error: { message: t("habits.errors.limitReached") },
    });
    expect(await listHabits(A.id)).toHaveLength(100);
  });
});

describe("sửa và cách ly người dùng", () => {
  it("đổi được mọi trường trừ Kiểu theo dõi", async () => {
    const h = await create();
    const patch = {
      name: "Uống trà",
      period: "week",
      targetValue: 20,
      unit: "tách",
      icon: "moon",
      color: "pink",
    };
    const res = await updateHabitAction({ ...input, ...patch, id: h.id });
    expect(res).toMatchObject({ ok: true, data: { ...patch, kind: "count" } });
    expect(await listHabits(A.id)).toEqual([res.ok ? res.data : null]);
  });

  it("server từ chối đổi Kiểu theo dõi", async () => {
    const h = await create();
    const res = await updateHabitAction({
      ...input,
      id: h.id,
      kind: "progress",
    });
    expect(res).toMatchObject({
      ok: false,
      error: { message: t("habits.errors.kindLocked") },
    });
    expect(await listHabits(A.id)).toEqual([h]);
  });

  it("giữ nguyên tên của chính nó được, đổi sang tên đã có thì không", async () => {
    const h = await create();
    await create({ name: "Đi bộ" });
    expect((await updateHabitAction({ ...input, id: h.id })).ok).toBe(true);
    const dup = await updateHabitAction({ ...input, id: h.id, name: "đi bộ" });
    expect(dup).toMatchObject({
      ok: false,
      error: { message: t("habits.errors.duplicateName") },
    });
  });

  it("B không đọc hay sửa được Thói quen của A, kể cả khi biết id", async () => {
    const h = await create();
    asUser(B);
    expect(await listHabits(B.id)).toEqual([]);
    const res = await updateHabitAction({ ...input, id: h.id, name: "Bị sửa" });
    const missing = await updateHabitAction({
      ...input,
      id: "3f2b8f0a-6c1e-4d8e-9a55-2f1f0c9b7a11",
    });
    expect(res).toMatchObject({
      ok: false,
      error: { message: t("common.errors.notFound") },
    });
    expect(res).toEqual(missing);
    expect(await listHabits(A.id)).toEqual([h]);
  });
});

describe("bổ sung sau code review", () => {
  it("hai lần đổi tên đồng thời sang cùng một tên chỉ một lần thành công", async () => {
    const a = await create({ name: "Một" });
    const b = await create({ name: "Hai" });
    const results = await Promise.all([
      updateHabitAction({ ...input, id: a.id, name: "Chung" }),
      updateHabitAction({ ...input, id: b.id, name: "Chung" }),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    const names = (await listHabits(A.id)).map((h) => h.name);
    expect(names.filter((n) => n === "Chung")).toHaveLength(1);
  });

  it("listHabits bỏ Thói quen đã lưu trữ", async () => {
    const kept = await create({ name: "Còn dùng" });
    const old = await create({ name: "Đã cất" });
    await db
      .update(habits)
      .set({ archivedAt: new Date() })
      .where(eq(habits.id, old.id));
    expect(await listHabits(A.id)).toEqual([kept]);
  });

  it("id sai hoặc dữ liệu không phải đối tượng trả câu tiếng Việt, không phải khóa", async () => {
    const bad = await updateHabitAction({ ...input, id: "x" });
    expect(bad).toMatchObject({
      ok: false,
      error: { message: t("common.errors.invalidId") },
    });
    for (const res of [
      await createHabitAction(null),
      await updateHabitAction("x"),
    ]) {
      expect(res).toMatchObject({
        ok: false,
        error: { message: t("common.errors.generic") },
      });
    }
  });

  it("readingLibraryHref chỉ đọc thói quen Đọc sách của người đăng nhập", async () => {
    const readingA = await create({
      name: "Đọc sách của A",
      kind: "progress",
      period: "year",
      targetValue: 12,
      unit: "cuốn",
    });
    await db
      .update(habits)
      .set({ preset: "reading" })
      .where(eq(habits.id, readingA.id));

    expect(readingLibraryHref(await listHabits(A.id))).toBe(
      `/habits/${readingA.id}`,
    );
    expect(readingLibraryHref(await listHabits(B.id))).toBe("/habits");
  });
});
