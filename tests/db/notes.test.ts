import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { notes, noteTags, quotes } from "@/db/schema";
import { hasAnyUserData } from "@/features/dashboard/queries";
import {
  deleteNoteAction,
  deleteQuoteAction,
  restoreNoteAction,
  restoreQuoteAction,
  saveNoteAction,
  saveQuoteAction,
  setNotePinnedAction,
  setQuoteFavoriteAction,
} from "@/features/notes/actions";
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from "@/features/notes/constants";
import { getNote, listNotes, listQuotes } from "@/features/notes/queries";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

beforeEach(async () => {
  await db.delete(notes);
  A = await createUser("notes-a");
  B = await createUser("notes-b");
});

describe("Ghi chú — queries, actions và cách ly người dùng", () => {
  it("tạo, cập nhật upsert theo id máy khách không trùng dòng và sắp xếp mới sửa lên đầu", async () => {
    const id1 = randomUUID();
    const id2 = randomUUID();

    asUser(A);
    const r1 = await saveNoteAction({
      id: id1,
      title: "  Ghi chú 1  ",
      contentMd: "Nội dung 1",
    });
    expect(r1.ok).toBe(true);
    if (r1.ok) {
      expect(r1.data.id).toBe(id1);
      expect(r1.data.title).toBe("Ghi chú 1");
    }

    const r2 = await saveNoteAction({
      id: id2,
      title: "Ghi chú 2",
      contentMd: "Nội dung 2",
    });
    expect(r2.ok).toBe(true);

    // Cập nhật lại id1 (upsert cùng id) -> không tạo dòng mới, updatedAt mới hơn id2
    const r1Update = await saveNoteAction({
      id: id1,
      title: "Ghi chú 1 đã sửa",
      contentMd: "Mới",
    });
    expect(r1Update.ok).toBe(true);

    const { notes: listA } = await listNotes();
    expect(listA.map((n) => n.id)).toEqual([id1, id2]);
    expect(listA[0]?.title).toBe("Ghi chú 1 đã sửa");
  });

  it("cách ly hoàn toàn giữa hai người dùng: không đọc, sửa, xóa hay khôi phục được của người khác", async () => {
    const idA = randomUUID();
    asUser(A);
    await saveNoteAction({
      id: idA,
      title: "Bí mật của A",
      contentMd: "abc",
    });

    // B không thấy trong danh sách và getNote trả null
    asUser(B);
    expect((await listNotes()).notes).toEqual([]);
    expect(await getNote(idA)).toBeNull();
    expect(await getNote("khong-phai-uuid")).toBeNull();

    // B không sửa đè được bằng upsert cùng idA
    const hijack = await saveNoteAction({
      id: idA,
      title: "B sửa",
      contentMd: "hack",
    });
    expect(hijack.ok).toBe(false);
    if (!hijack.ok) {
      expect(hijack.error.message).toBe(t("common.errors.notFound"));
    }

    // Dữ liệu của A vẫn nguyên vẹn
    asUser(A);
    const stillA = await getNote(idA);
    expect(stillA?.title).toBe("Bí mật của A");

    // B không xóa được của A
    asUser(B);
    const delByB = await deleteNoteAction(idA);
    expect(delByB.ok).toBe(false);

    // A xóa mềm -> không thấy ở list/get, và saveNoteAction không hồi sinh bản đã xóa
    asUser(A);
    const delByA = await deleteNoteAction(idA);
    expect(delByA.ok).toBe(true);
    expect((await listNotes()).notes).toEqual([]);
    expect(await getNote(idA)).toBeNull();

    const resurrect = await saveNoteAction({
      id: idA,
      title: "Thử hồi sinh",
      contentMd: "",
    });
    expect(resurrect.ok).toBe(false);
    if (!resurrect.ok) {
      expect(resurrect.error.message).toBe(t("common.errors.notFound"));
    }

    // B không khôi phục được bản đã xóa của A
    asUser(B);
    const restoreByB = await restoreNoteAction(idA);
    expect(restoreByB.ok).toBe(false);

    // A khôi phục được bản đã xóa của mình
    asUser(A);
    const restoreByA = await restoreNoteAction(idA);
    expect(restoreByA.ok).toBe(true);
    const restored = await getNote(idA);
    expect(restored?.id).toBe(idA);
    expect(restored?.title).toBe("Bí mật của A");
  });

  it("từ chối tiêu đề trống hoặc vượt quá giới hạn 200 / 20.000 ký tự", async () => {
    const id = randomUUID();
    asUser(A);

    const emptyTitle = await saveNoteAction({
      id,
      title: "   ",
      contentMd: "abc",
    });
    expect(emptyTitle.ok).toBe(false);

    const longTitle = await saveNoteAction({
      id,
      title: "a".repeat(NOTE_TITLE_MAX + 1),
      contentMd: "",
    });
    expect(longTitle.ok).toBe(false);

    const longContent = await saveNoteAction({
      id,
      title: "Hợp lệ",
      contentMd: "b".repeat(NOTE_CONTENT_MAX + 1),
    });
    expect(longContent.ok).toBe(false);

    const rows = await db.select().from(notes).where(eq(notes.id, id));
    expect(rows.length).toBe(0);
  });

  it("hasAnyUserData tính cả notes kể cả bản đã xóa mềm", async () => {
    expect(await hasAnyUserData(A.id)).toBe(false);

    const id = randomUUID();
    asUser(A);
    await saveNoteAction({ id, title: "Ghi chú đầu tiên", contentMd: "" });
    expect(await hasAnyUserData(A.id)).toBe(true);
    expect(await hasAnyUserData(B.id)).toBe(false);

    await deleteNoteAction(id);
    expect(await hasAnyUserData(A.id)).toBe(true);
  });

  it("lưu thẻ cùng ghi chú; bỏ trống thì giữ thẻ; lọc, tìm bỏ dấu và danh sách thẻ", async () => {
    const id1 = randomUUID();
    const id2 = randomUUID();
    asUser(A);
    const first = await saveNoteAction({
      id: id1,
      title: "Kế hoạch tháng",
      contentMd: "",
      tags: [" Mục  tiêu ", "mục tiêu", "Đọc sách"],
    });
    expect(first.ok && first.data.tags).toEqual(["Mục tiêu", "Đọc sách"]);
    await saveNoteAction({ id: id2, title: "Đi chợ", contentMd: "mua rau" });

    const keep = await saveNoteAction({ id: id1, title: "Kế hoạch tháng 12" });
    expect(keep.ok && keep.data.tags).toEqual(["Mục tiêu", "Đọc sách"]);
    expect((await getNote(id1))?.tags).toEqual(["Mục tiêu", "Đọc sách"]);

    const found = await listNotes({ q: "ke hoach", tag: "đọc sách" });
    expect(found.notes.map((n) => n.id)).toEqual([id1]);
    expect(found.total).toBe(2);
    expect((await listNotes({ q: "rau", tag: "Mục tiêu" })).notes).toEqual([]);

    await saveNoteAction({ id: id1, title: "Kế hoạch", tags: ["Đọc sách"] });
    expect((await listNotes()).tags).toEqual(["Đọc sách"]);

    const tooMany = await saveNoteAction({
      id: id1,
      title: "Kế hoạch",
      tags: Array.from({ length: 11 }, (_, i) => `t${i}`),
    });
    expect(tooMany.ok).toBe(false);
    if (!tooMany.ok) {
      expect(tooMany.error.message).toBe(t("notes.errors.tagsMax"));
    }
    expect((await getNote(id1))?.tags).toEqual(["Đọc sách"]);

    // Xóa mềm: thẻ rời bộ lọc; Hoàn tác: thẻ và ghim còn nguyên
    await setNotePinnedAction({ id: id1, pinned: true });
    const editedAt = (await getNote(id1))?.updatedAt.getTime();
    await deleteNoteAction(id1);
    expect((await listNotes()).tags).toEqual([]);
    await restoreNoteAction(id1);
    const restored = await getNote(id1);
    expect(restored?.tags).toEqual(["Đọc sách"]);
    expect(restored?.pinned).toBe(true);
    expect(restored?.updatedAt.getTime()).toBe(editedAt);
  });

  it("ghim không đổi thời điểm sửa; lưu ghi chú đã có không đè ghim", async () => {
    const id = randomUUID();
    asUser(A);
    const created = await saveNoteAction({
      id,
      title: "Ghim sẵn",
      pinned: true,
    });
    expect(created.ok && created.data.pinned).toBe(true);

    const again = await saveNoteAction({
      id,
      title: "Ghim sẵn",
      pinned: false,
    });
    expect(again.ok && again.data.pinned).toBe(true);

    const mid = await getNote(id);
    const unpin = await setNotePinnedAction({ id, pinned: false });
    expect(unpin.ok).toBe(true);
    const after = await getNote(id);
    expect(after?.pinned).toBe(false);
    expect(after?.updatedAt.getTime()).toBe(mid?.updatedAt.getTime());
  });

  it("người khác không đọc, ghim, gắn thẻ được và không thấy thẻ", async () => {
    const id = randomUUID();
    asUser(A);
    await saveNoteAction({ id, title: "Riêng của A", tags: ["bí mật"] });

    asUser(B);
    expect((await setNotePinnedAction({ id, pinned: true })).ok).toBe(false);
    expect(
      (await saveNoteAction({ id, title: "B sửa", tags: ["của B"] })).ok,
    ).toBe(false);
    expect(await getNote(id)).toBeNull();
    const listB = await listNotes({ q: "", tag: "bí mật" });
    expect(listB).toEqual({ notes: [], tags: [], total: 0 });

    const rows = await db
      .select()
      .from(noteTags)
      .where(eq(noteTags.noteId, id));
    expect(rows.map((r) => [r.userId, r.tag])).toEqual([[A.id, "bí mật"]]);

    asUser(A);
    expect((await getNote(id))?.pinned).toBe(false);
  });
});

describe("Câu nói hay — actions và cách ly người dùng", () => {
  beforeEach(async () => {
    await db.delete(quotes);
  });

  it("thêm, sửa theo id, cho trùng nội dung và xếp mới thêm trước", async () => {
    const first = randomUUID();
    const second = randomUUID();
    asUser(A);
    const added = await saveQuoteAction({
      id: first,
      text: "  Câu một\ndòng hai ",
      source: "",
    });
    expect(added.ok).toBe(true);
    if (added.ok) {
      expect(added.data.text).toBe("Câu một\ndòng hai");
      expect(added.data.source).toBeNull();
      expect(added.data.favorite).toBe(false);
    }
    await db
      .update(quotes)
      .set({ createdAt: new Date("2026-01-01T00:00:00Z") })
      .where(eq(quotes.id, first));
    expect(
      (await saveQuoteAction({ id: second, text: "Câu một\ndòng hai" })).ok,
    ).toBe(true);
    expect(
      (
        await saveQuoteAction({
          id: first,
          text: "Đã sửa",
          source: " Tác giả ",
        })
      ).ok,
    ).toBe(true);

    const list = await listQuotes();
    expect(list.map((q) => q.id)).toEqual([second, first]);
    expect(list[1]).toMatchObject({ text: "Đã sửa", source: "Tác giả" });
  });

  it("máy chủ chặn nội dung rỗng, quá dài và nguồn quá dài", async () => {
    asUser(A);
    const empty = await saveQuoteAction({ id: randomUUID(), text: "   " });
    const long = await saveQuoteAction({
      id: randomUUID(),
      text: "a".repeat(501),
    });
    const source = await saveQuoteAction({
      id: randomUUID(),
      text: "a",
      source: "b".repeat(101),
    });
    expect(empty).toMatchObject({
      ok: false,
      error: { message: t("notes.quotes.errors.textRequired") },
    });
    expect(long).toMatchObject({
      ok: false,
      error: { message: t("notes.quotes.errors.textMax") },
    });
    expect(source).toMatchObject({
      ok: false,
      error: { message: t("notes.quotes.errors.sourceMax") },
    });
    expect(await listQuotes()).toEqual([]);
  });

  it("yêu thích không đổi thứ tự; xóa rồi Hoàn tác giữ yêu thích; câu đã xóa không sửa hay hồi sinh bằng lưu", async () => {
    const first = randomUUID();
    const second = randomUUID();
    asUser(A);
    await saveQuoteAction({ id: first, text: "Một" });
    await db
      .update(quotes)
      .set({ createdAt: new Date("2026-01-01T00:00:00Z") })
      .where(eq(quotes.id, first));
    await saveQuoteAction({ id: second, text: "Hai" });

    expect(
      (await setQuoteFavoriteAction({ id: first, favorite: true })).ok,
    ).toBe(true);
    expect((await listQuotes()).map((q) => q.id)).toEqual([second, first]);

    expect((await deleteQuoteAction(first)).ok).toBe(true);
    expect((await listQuotes()).map((q) => q.id)).toEqual([second]);
    expect((await saveQuoteAction({ id: first, text: "Hồi sinh" })).ok).toBe(
      false,
    );
    expect(
      (await setQuoteFavoriteAction({ id: first, favorite: false })).ok,
    ).toBe(false);
    expect((await deleteQuoteAction(first)).ok).toBe(false);

    expect((await restoreQuoteAction(first)).ok).toBe(true);
    const list = await listQuotes();
    expect(list.map((q) => q.id)).toEqual([second, first]);
    expect(list[1]).toMatchObject({ text: "Một", favorite: true });
  });

  it("người khác không đọc, sửa, xóa, khôi phục hay yêu thích được", async () => {
    const id = randomUUID();
    asUser(A);
    await saveQuoteAction({ id, text: "Của A" });

    asUser(B);
    expect(await listQuotes()).toEqual([]);
    expect((await saveQuoteAction({ id, text: "B ghi đè" })).ok).toBe(false);
    expect((await setQuoteFavoriteAction({ id, favorite: true })).ok).toBe(
      false,
    );
    expect((await deleteQuoteAction(id)).ok).toBe(false);

    asUser(A);
    expect((await deleteQuoteAction(id)).ok).toBe(true);
    asUser(B);
    expect((await restoreQuoteAction(id)).ok).toBe(false);

    const [row] = await db.select().from(quotes).where(eq(quotes.id, id));
    expect(row).toMatchObject({ text: "Của A", favorite: false });
    expect(row?.deletedAt).not.toBeNull();
  });
});
