import { and, desc, isNull } from "drizzle-orm";
import { notes } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import type { NoteRecord } from "./logic";

const noteColumns = {
  id: notes.id,
  title: notes.title,
  contentMd: notes.contentMd,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};

/** Liệt kê ghi chú chưa xóa của người đang đăng nhập, sửa gần nhất đứng đầu. */
export async function listNotes(): Promise<NoteRecord[]> {
  const user = await requireUser();
  return db
    .select(noteColumns)
    .from(notes)
    .where(and(ownedBy(notes, user.id), isNull(notes.deletedAt)))
    .orderBy(desc(notes.updatedAt), desc(notes.createdAt));
}

/** Đọc một ghi chú chưa xóa của người đang đăng nhập; id lạ, đã xóa hoặc của người khác trả null. */
export async function getNote(id: string): Promise<NoteRecord | null> {
  const user = await requireUser();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return null;
  const [row] = await db
    .select(noteColumns)
    .from(notes)
    .where(and(ownedById(notes, user.id, parsed.data), isNull(notes.deletedAt)))
    .limit(1);
  return row ?? null;
}
