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

import { notes } from "@/db/schema";
import { hasAnyUserData } from "@/features/dashboard/queries";
import {
  deleteNoteAction,
  restoreNoteAction,
  saveNoteAction,
} from "@/features/notes/actions";
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from "@/features/notes/constants";
import { getNote, listNotes } from "@/features/notes/queries";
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

    const listA = await listNotes();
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
    expect(await listNotes()).toEqual([]);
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
    expect(await listNotes()).toEqual([]);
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
});
