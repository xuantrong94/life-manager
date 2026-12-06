import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { notes, noteTags, quotes } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import type { SearchHit } from "@/lib/aggregate-types";
import { toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import { toSearchKey } from "@/lib/search-key";
import {
  filterNotes,
  listNoteTags,
  type NoteRecord,
  type NoteView,
  type QuoteRecord,
} from "./logic";

const noteColumns = {
  id: notes.id,
  title: notes.title,
  contentMd: notes.contentMd,
  pinned: notes.pinned,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};

export type NoteListResult = {
  /** Ghi chú khớp điều kiện xem, sửa gần nhất đứng đầu. */
  notes: NoteRecord[];
  /** Thẻ đang được ghi chú chưa xóa sử dụng. */
  tags: string[];
  /** Số ghi chú chưa xóa, không tính điều kiện xem. */
  total: number;
};

/** Liệt kê ghi chú chưa xóa của người đang đăng nhập theo từ khóa và thẻ, kèm danh sách thẻ đang dùng. */
export async function listNotes(
  view: NoteView = { q: "", tag: "" },
): Promise<NoteListResult> {
  const user = await requireUser();
  const [rows, tagRows] = await Promise.all([
    db
      .select(noteColumns)
      .from(notes)
      .where(and(ownedBy(notes, user.id), isNull(notes.deletedAt)))
      .orderBy(desc(notes.updatedAt), desc(notes.createdAt)),
    db
      .select({ noteId: noteTags.noteId, tag: noteTags.tag })
      .from(noteTags)
      .innerJoin(notes, eq(notes.id, noteTags.noteId))
      .where(
        and(
          ownedBy(noteTags, user.id),
          ownedBy(notes, user.id),
          isNull(notes.deletedAt),
        ),
      )
      .orderBy(asc(noteTags.createdAt)),
  ]);
  const byNote = new Map<string, string[]>();
  for (const { noteId, tag } of tagRows) {
    byNote.set(noteId, [...(byNote.get(noteId) ?? []), tag]);
  }
  const all = rows.map((row) => ({ ...row, tags: byNote.get(row.id) ?? [] }));
  return {
    notes: filterNotes(all, view),
    tags: listNoteTags(all),
    total: all.length,
  };
}

/** Đọc một ghi chú chưa xóa (kèm thẻ) của người đang đăng nhập; id lạ, đã xóa hoặc của người khác trả null. */
export async function getNote(id: string): Promise<NoteRecord | null> {
  const user = await requireUser();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return null;
  const [row] = await db
    .select(noteColumns)
    .from(notes)
    .where(and(ownedById(notes, user.id, parsed.data), isNull(notes.deletedAt)))
    .limit(1);
  if (!row) return null;
  const tagRows = await db
    .select({ tag: noteTags.tag })
    .from(noteTags)
    .where(and(ownedBy(noteTags, user.id), eq(noteTags.noteId, row.id)))
    .orderBy(asc(noteTags.createdAt));
  return { ...row, tags: tagRows.map((x) => x.tag) };
}

/** Câu nói hay chưa xóa của người đang đăng nhập, mới thêm đứng đầu. */
export async function listQuotes(): Promise<QuoteRecord[]> {
  const user = await requireUser();
  return db
    .select({
      id: quotes.id,
      text: quotes.text,
      source: quotes.source,
      favorite: quotes.favorite,
      createdAt: quotes.createdAt,
    })
    .from(quotes)
    .where(and(ownedBy(quotes, user.id), isNull(quotes.deletedAt)))
    .orderBy(desc(quotes.createdAt), desc(quotes.id));
}

/** Ghi chú chưa xóa của người đang đăng nhập có tiêu đề hoặc nội dung khớp từ khóa (FR-41), sửa gần nhất đứng đầu. */
export async function searchNotes(query: string): Promise<SearchHit[]> {
  const key = toSearchKey(query);
  if (!key) return [];
  const user = await requireUser();
  const rows = await db
    .select(noteColumns)
    .from(notes)
    .where(and(ownedBy(notes, user.id), isNull(notes.deletedAt)))
    .orderBy(desc(notes.updatedAt), desc(notes.createdAt));
  return filterNotes(
    rows.map((row) => ({ ...row, tags: [] })),
    { q: query, tag: "" },
  ).map((note) => ({
    source: "notes",
    sourceId: note.id,
    title: note.title,
    href: `/notes/${note.id}`,
    date: toLocalDate(note.updatedAt),
    snippet: toSearchKey(note.contentMd).includes(key) ? note.contentMd : null,
  }));
}
