"use server";

import { and, asc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notes, noteTags } from "@/db/schema";
import { fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import { NOTE_CONTENT_MAX, NOTE_TAGS_MAX, NOTE_TITLE_MAX } from "./constants";
import { normalizeNoteTags, type NoteRecord } from "./logic";
import { saveNoteSchema, setNotePinnedSchema } from "./schema";

const noteReturning = {
  id: notes.id,
  title: notes.title,
  contentMd: notes.contentMd,
  pinned: notes.pinned,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};

/** Lưu ghi chú kiểu upsert theo id máy khách; chỉ đụng dòng của chính người dùng và không hồi sinh bản đã xóa. */
export async function saveNoteAction(input: unknown) {
  return safeAction<NoteRecord>(async (user) => {
    const parsed = saveNoteSchema.safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const field = issue?.path[0];
      if (field === "id") return fail(t("common.errors.invalidId"));
      if (field === "title") {
        const rawTitle =
          typeof (input as { title?: unknown })?.title === "string"
            ? (input as { title: string }).title.trim()
            : "";
        if (rawTitle.length > NOTE_TITLE_MAX) {
          return fail(t("notes.errors.titleMax"));
        }
        return fail(t("notes.errors.titleRequired"));
      }
      if (field === "contentMd") {
        const rawContent =
          typeof (input as { contentMd?: unknown })?.contentMd === "string"
            ? (input as { contentMd: string }).contentMd
            : "";
        if (rawContent.length > NOTE_CONTENT_MAX) {
          return fail(t("notes.errors.contentMax"));
        }
      }
      if (field === "tags") {
        const rawTags = (input as { tags?: unknown })?.tags;
        const tooMany =
          Array.isArray(rawTags) &&
          rawTags.every((x) => typeof x === "string") &&
          normalizeNoteTags(rawTags).length > NOTE_TAGS_MAX;
        return fail(
          t(tooMany ? "notes.errors.tagsMax" : "notes.errors.tagMax"),
        );
      }
      return fail(t("common.errors.generic"));
    }

    const { id, title, contentMd, tags, pinned } = parsed.data;
    const now = new Date();

    const saved = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(notes)
        .values({
          id,
          userId: user.id,
          title,
          contentMd,
          pinned: pinned ?? false,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: notes.id,
          set: { title, contentMd, updatedAt: now },
          where: and(ownedBy(notes, user.id), isNull(notes.deletedAt)),
        })
        .returning(noteReturning);
      if (!row) return null;

      const ownTags = and(ownedBy(noteTags, user.id), eq(noteTags.noteId, id));
      if (tags !== undefined) {
        await tx.delete(noteTags).where(ownTags);
        if (tags.length > 0) {
          // createdAt lệch từng mili giây để giữ đúng thứ tự người dùng gắn thẻ.
          await tx.insert(noteTags).values(
            tags.map((tag, index) => ({
              userId: user.id,
              noteId: id,
              tag,
              createdAt: new Date(now.getTime() + index),
            })),
          );
        }
        return { ...row, tags };
      }
      const current = await tx
        .select({ tag: noteTags.tag })
        .from(noteTags)
        .where(ownTags)
        .orderBy(asc(noteTags.createdAt));
      return { ...row, tags: current.map((x) => x.tag) };
    });

    if (!saved) {
      return fail(t("common.errors.notFound"));
    }

    revalidatePath("/notes");
    revalidatePath(`/notes/${id}`);
    return ok(saved);
  });
}

/** Ghim hoặc bỏ ghim ghi chú; không đổi thời điểm sửa gần nhất. */
export async function setNotePinnedAction(input: unknown) {
  return safeAction<{ id: string; pinned: boolean }>(async (user) => {
    const parsed = setNotePinnedSchema.safeParse(input);
    if (!parsed.success) return fail(t("common.errors.invalidId"));
    const { id, pinned } = parsed.data;

    const rows = await db
      .update(notes)
      // Gán lại chính cột updated_at để $onUpdate không đẩy ghi chú lên đầu.
      .set({ pinned, updatedAt: sql`${notes.updatedAt}` })
      .where(and(ownedById(notes, user.id, id), isNull(notes.deletedAt)))
      .returning({ id: notes.id, pinned: notes.pinned });

    if (rows.length === 0) {
      return fail(t("common.errors.notFound"));
    }

    revalidatePath("/notes");
    revalidatePath(`/notes/${id}`);
    return ok(rows[0]);
  });
}

/** Xóa mềm ghi chú để hỗ trợ Hoàn tác trong 6 giây. */
export async function deleteNoteAction(input: unknown) {
  return safeAction<{ id: string }>(async (user) => {
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return fail(t("common.errors.invalidId"));

    const rows = await db
      .update(notes)
      .set({ deletedAt: new Date(), updatedAt: sql`${notes.updatedAt}` })
      .where(
        and(ownedById(notes, user.id, parsed.data), isNull(notes.deletedAt)),
      )
      .returning({ id: notes.id });

    if (rows.length === 0) {
      return fail(t("common.errors.notFound"));
    }

    revalidatePath("/notes");
    revalidatePath(`/notes/${parsed.data}`);
    return ok(rows[0]);
  });
}

/** Khôi phục ghi chú vừa xóa mềm (Hoàn tác). */
export async function restoreNoteAction(input: unknown) {
  return safeAction<{ id: string }>(async (user) => {
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return fail(t("common.errors.invalidId"));

    const rows = await db
      .update(notes)
      .set({ deletedAt: null, updatedAt: sql`${notes.updatedAt}` })
      .where(
        and(ownedById(notes, user.id, parsed.data), isNotNull(notes.deletedAt)),
      )
      .returning({ id: notes.id });

    if (rows.length === 0) {
      return fail(t("common.errors.notFound"));
    }

    revalidatePath("/notes");
    revalidatePath(`/notes/${parsed.data}`);
    return ok(rows[0]);
  });
}
