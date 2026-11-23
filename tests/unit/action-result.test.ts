import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
vi.mock("@/lib/auth", () => ({ requireUser: () => requireUser() }));

import { fail, ok, safeAction } from "@/lib/action-result";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { PgDialect } from "drizzle-orm/pg-core";

const notes = pgTable("notes", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id").notNull(),
  title: text("title"),
});
const dialect = new PgDialect();

describe("ok / fail", () => {
  it("ok mang dữ liệu, fail mang thông báo", () => {
    expect(ok(5)).toEqual({ ok: true, data: 5 });
    expect(fail("Lỗi")).toEqual({ ok: false, error: { message: "Lỗi" } });
  });
});

describe("safeAction", () => {
  beforeEach(() => {
    requireUser.mockReset();
  });

  it("chưa đăng nhập: trả ok false tiếng Việt, không ném lỗi", async () => {
    requireUser.mockRejectedValue(new Error("UNAUTHENTICATED"));
    const fn = vi.fn();
    const r = await safeAction(fn);
    expect(r).toEqual({
      ok: false,
      error: { message: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé." },
    });
    expect(fn).not.toHaveBeenCalled();
  });

  it("đã đăng nhập: truyền user cho hàm và trả kết quả của nó", async () => {
    requireUser.mockResolvedValue({ id: "u1" });
    const r = await safeAction(async (user) => ok(user.id));
    expect(r).toEqual({ ok: true, data: "u1" });
  });

  it("lỗi khác không bị nuốt", async () => {
    requireUser.mockRejectedValue(new Error("DB hỏng"));
    await expect(safeAction(async () => ok(1))).rejects.toThrow("DB hỏng");
  });
});

describe("ownership", () => {
  it("ownedBy lọc theo user_id, ownedById thêm điều kiện id", () => {
    const u = "11111111-1111-4111-8111-111111111111";
    const id = "22222222-2222-4222-8222-222222222222";
    const a = dialect.sqlToQuery(ownedBy(notes, u));
    expect(a.sql).toBe('"notes"."user_id" = $1');
    expect(a.params).toEqual([u]);
    const b = dialect.sqlToQuery(ownedById(notes, u, id));
    expect(b.sql).toBe('("notes"."user_id" = $1 and "notes"."id" = $2)');
    expect(b.params).toEqual([u, id]);
  });

  it("idSchema từ chối id không phải UUID", () => {
    expect(idSchema.safeParse("không-phải-uuid").success).toBe(false);
    expect(
      idSchema.safeParse("22222222-2222-4222-8222-222222222222").success,
    ).toBe(true);
  });
});
