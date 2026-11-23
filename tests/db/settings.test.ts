import { eq } from "drizzle-orm";
import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { users, userSettings } from "@/db/schema";
import {
  updateProfileAction,
  updateThemeAction,
} from "@/features/settings/actions";
import { getSettings } from "@/features/settings/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

beforeEach(async () => {
  await db.delete(userSettings);
  A = await createUser("settings-a");
  B = await createUser("settings-b");
  asUser(A);
});

afterAll(async () => {
  asUser(null);
});

describe("getSettings và mặc định", () => {
  it("người dùng chưa có bản ghi user_settings nhận mặc định system", async () => {
    expect(await getSettings(A.id)).toEqual({ theme: "system" });
    const rows = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, A.id));
    expect(rows).toHaveLength(0);
  });
});

describe("updateThemeAction: upsert, cách ly và đồng thời", () => {
  it("lưu lần đầu tạo bản ghi, lưu lần sau cập nhật (upsert theo user_id)", async () => {
    const first = await updateThemeAction("dark");
    expect(first).toEqual({ ok: true, data: { theme: "dark" } });
    expect(await getSettings(A.id)).toEqual({ theme: "dark" });

    const second = await updateThemeAction("light");
    expect(second).toEqual({ ok: true, data: { theme: "light" } });
    expect(await getSettings(A.id)).toEqual({ theme: "light" });

    const rows = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, A.id));
    expect(rows).toHaveLength(1);
  });

  it("hai lần lưu đồng thời cho cùng người dùng không lỗi và chỉ có 1 bản ghi", async () => {
    const [r1, r2] = await Promise.all([
      updateThemeAction("dark"),
      updateThemeAction("light"),
    ]);
    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
    const rows = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, A.id));
    expect(rows).toHaveLength(1);
    expect(["dark", "light"]).toContain(rows[0].theme);
  });

  it("cách ly giữa A và B: A đổi giao diện không ảnh hưởng tới B", async () => {
    asUser(B);
    await updateThemeAction("light");

    asUser(A);
    await updateThemeAction("dark");

    expect(await getSettings(A.id)).toEqual({ theme: "dark" });
    expect(await getSettings(B.id)).toEqual({ theme: "light" });
  });

  it("từ chối giá trị giao diện không hợp lệ trước khi chạm DB", async () => {
    const res = await updateThemeAction("invalid-theme");
    expect(res).toEqual({
      ok: false,
      error: { message: "Không lưu được, thử lại" },
    });
    const rows = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, A.id));
    expect(rows).toHaveLength(0);
  });
});

describe("updateProfileAction: đổi tên và cách ly", () => {
  it("cập nhật tên hiển thị của chính người dùng đang đăng nhập, không đụng người khác", async () => {
    const formData = new FormData();
    formData.set("name", "  Trọng Mới  ");
    const res = await updateProfileAction(formData);
    expect(res).toEqual({ ok: true, data: { name: "Trọng Mới" } });

    const [rowA] = await db.select().from(users).where(eq(users.id, A.id));
    const [rowB] = await db.select().from(users).where(eq(users.id, B.id));
    expect(rowA.name).toBe("Trọng Mới");
    expect(rowB.name).toBe(B.name);
  });

  it("từ chối tên rỗng hoặc quá 80 ký tự", async () => {
    expect(await updateProfileAction({ name: "   " })).toEqual({
      ok: false,
      error: { message: "Tên cần từ 1 đến 80 ký tự" },
    });
    expect(await updateProfileAction({ name: "X".repeat(81) })).toEqual({
      ok: false,
      error: { message: "Tên cần từ 1 đến 80 ký tự" },
    });
  });

  it("chưa đăng nhập trả về lỗi phiên hết hạn tiếng Việt", async () => {
    asUser(null);
    expect(await updateProfileAction({ name: "Trọng" })).toEqual({
      ok: false,
      error: { message: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé." },
    });
    expect(await updateThemeAction("dark")).toEqual({
      ok: false,
      error: { message: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé." },
    });
  });
});

describe("cascade khi xóa người dùng", () => {
  it("xóa người dùng A thì user_settings của A bị xóa theo, của B còn nguyên", async () => {
    await updateThemeAction("dark");
    asUser(B);
    await updateThemeAction("light");

    await db.delete(users).where(eq(users.id, A.id));
    const all = await db.select().from(userSettings);
    expect(all.map((r) => r.userId)).toEqual([B.id]);
  });
});
