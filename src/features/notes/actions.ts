"use server";

import { and, isNotNull, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notes } from "@/db/schema";
import { fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from "./constants";
import type { NoteRecord } from "./logic";
import { saveNoteSchema } from "./schema";

const noteReturning = {
  id: notes.id,
  title: notes.title,
  contentMd: notes.contentMd,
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
      return fail(t("common.errors.generic"));
    }

    const { id, title, contentMd } = parsed.data;
    const now = new Date();

    const rows = await db
      .insert(notes)
      .values({
        id,
        userId: user.id,
        title,
        contentMd,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: notes.id,
        set: {
          title,
          contentMd,
          updatedAt: now,
        },
        where: and(ownedBy(notes, user.id), isNull(notes.deletedAt)),
      })
      .returning(noteReturning);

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
      .set({ deletedAt: new Date() })
      .where(and(ownedById(notes, user.id, parsed.data), isNull(notes.deletedAt)))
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
      .set({ deletedAt: null })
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
