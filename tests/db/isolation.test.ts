import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { z } from "zod";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { users } from "@/db/schema";
import { fail, ok, safeAction } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import {
  asUser,
  createIsoTable,
  createUser,
  isoNotes,
  type TestUser,
} from "./harness";

// ---- Mẫu queries.ts và actions.ts (đúng khuôn trong docs/khuon-feature.md) ----
async function listNotes() {
  const user = await requireUser();
  return db.select().from(isoNotes).where(ownedBy(isoNotes, user.id));
}

async function getNote(id: string) {
  const user = await requireUser();
  const [row] = await db
    .select()
    .from(isoNotes)
    .where(ownedById(isoNotes, user.id, id));
  return row ?? null;
}

/** Gọi chéo feature: userId truyền tường minh (AD-1). */
async function listNotesFor(userId: string) {
  return db.select().from(isoNotes).where(ownedBy(isoNotes, userId));
}

const renameInput = z.object({ id: idSchema, title: z.string().trim().min(1) });

function renameNote(input: unknown) {
  return safeAction(async (user) => {
    const parsed = renameInput.safeParse(input);
    if (!parsed.success) return fail(t("common.errors.invalidId"));
    const rows = await db
      .update(isoNotes)
      .set({ title: parsed.data.title })
      .where(ownedById(isoNotes, user.id, parsed.data.id))
      .returning({ id: isoNotes.id });
    return rows.length === 0 ? fail(t("common.errors.notFound")) : ok(rows[0]);
  });
}

function deleteNote(input: unknown) {
  return safeAction(async (user) => {
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return fail(t("common.errors.invalidId"));
    const rows = await db
      .delete(isoNotes)
      .where(ownedById(isoNotes, user.id, parsed.data))
      .returning({ id: isoNotes.id });
    return rows.length === 0 ? fail(t("common.errors.notFound")) : ok(rows[0]);
  });
}

// ---- Kiểm thử ----
let A: TestUser;
let B: TestUser;
let noteA: string;
let noteB: string;

beforeAll(async () => {
  await createIsoTable();
});

beforeEach(async () => {
  await db.delete(isoNotes);
  A = await createUser("a");
  B = await createUser("b");
  const [a] = await db
    .insert(isoNotes)
    .values({ userId: A.id, title: "của A" })
    .returning();
  const [b] = await db
    .insert(isoNotes)
    .values({ userId: B.id, title: "của B" })
    .returning();
  noteA = a.id;
  noteB = b.id;
  asUser(A);
});

afterAll(async () => {
  asUser(null);
});

const allNotes = () => db.select().from(isoNotes);

describe("đối chứng: bảng thử thật sự chứa dữ liệu của cả hai người", () => {
  it("không lọc thì thấy cả hai (nên bộ lọc mới có ý nghĩa)", async () => {
    expect((await allNotes()).map((n) => n.title).sort()).toEqual([
      "của A",
      "của B",
    ]);
  });
});

describe("đọc", () => {
  it("mỗi người chỉ thấy bản ghi của mình", async () => {
    expect((await listNotes()).map((n) => n.title)).toEqual(["của A"]);
    asUser(B);
    expect((await listNotes()).map((n) => n.title)).toEqual(["của B"]);
  });

  it("đoán id của người khác trả null, giống id không tồn tại", async () => {
    expect(await getNote(noteB)).toBeNull();
    expect(await getNote(randomUUID())).toBeNull();
    expect((await getNote(noteA))?.title).toBe("của A");
  });

  it("gọi chéo feature: userId truyền tường minh, không lẫn người khác", async () => {
    expect((await listNotesFor(B.id)).map((n) => n.title)).toEqual(["của B"]);
  });
});

describe("ghi và xóa", () => {
  it("A sửa bản ghi của B: báo không tìm thấy, B nguyên vẹn", async () => {
    const r = await renameNote({ id: noteB, title: "bị chiếm" });
    expect(r).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    const [row] = await db
      .select()
      .from(isoNotes)
      .where(eq(isoNotes.id, noteB));
    expect(row.title).toBe("của B");
  });

  it("thông báo khi đoán id người khác trùng thông báo id không tồn tại (không lộ)", async () => {
    const other = await renameNote({ id: noteB, title: "x" });
    const missing = await renameNote({ id: randomUUID(), title: "x" });
    expect(other).toEqual(missing);
  });

  it("A xóa bản ghi của B: 0 dòng bị đổi, B vẫn còn", async () => {
    const r = await deleteNote(noteB);
    expect(r).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(await allNotes()).toHaveLength(2);
  });

  it("A sửa và xóa bản ghi của chính mình thì được", async () => {
    expect((await renameNote({ id: noteA, title: "mới" })).ok).toBe(true);
    expect((await getNote(noteA))?.title).toBe("mới");
    expect((await deleteNote(noteA)).ok).toBe(true);
    expect(await getNote(noteA)).toBeNull();
    expect(await allNotes()).toHaveLength(1);
  });
});

describe("đầu vào và phiên", () => {
  it("id không phải UUID bị Zod từ chối trước khi chạm DB", async () => {
    const update = vi.spyOn(db, "update");
    const del = vi.spyOn(db, "delete");
    expect(await renameNote({ id: "khong-phai-uuid", title: "x" })).toEqual({
      ok: false,
      error: { message: "Mục này không hợp lệ." },
    });
    expect(await deleteNote("123")).toEqual({
      ok: false,
      error: { message: "Mục này không hợp lệ." },
    });
    expect(update).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
    update.mockRestore();
    del.mockRestore();
  });

  it("chưa đăng nhập: action trả ok false tiếng Việt, query ném UNAUTHENTICATED", async () => {
    asUser(null);
    expect(await renameNote({ id: noteA, title: "x" })).toEqual({
      ok: false,
      error: { message: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé." },
    });
    await expect(listNotes()).rejects.toThrow("UNAUTHENTICATED");
    expect(await allNotes()).toHaveLength(2);
  });
});

describe("xóa người dùng", () => {
  it("dữ liệu của họ bị xóa theo (cascade), của người khác nguyên vẹn", async () => {
    await db.delete(users).where(eq(users.id, A.id));
    expect((await allNotes()).map((n) => n.title)).toEqual(["của B"]);
  });
});
