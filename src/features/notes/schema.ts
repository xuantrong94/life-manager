import { z } from "zod";
import { idSchema } from "@/lib/ownership";
import {
  NOTE_CONTENT_MAX,
  NOTE_QUERY_MAX,
  NOTE_TAG_MAX,
  NOTE_TAGS_MAX,
  NOTE_TITLE_MAX,
  QUOTE_SOURCE_MAX,
  QUOTE_TEXT_MAX,
} from "./constants";
import { normalizeNoteTags, type NoteView } from "./logic";

const tagsSchema = z
  .array(z.string())
  .transform(normalizeNoteTags)
  .pipe(z.array(z.string().max(NOTE_TAG_MAX)).max(NOTE_TAGS_MAX));

export const saveNoteSchema = z.object({
  id: idSchema,
  title: z.string().trim().min(1).max(NOTE_TITLE_MAX),
  contentMd: z.string().max(NOTE_CONTENT_MAX).default(""),
  /** Bỏ trống thì giữ nguyên thẻ đang có. */
  tags: tagsSchema.optional(),
  /** Chỉ có tác dụng khi tạo mới; ghi chú đã có đổi ghim bằng thao tác riêng. */
  pinned: z.boolean().optional(),
});

export const setNotePinnedSchema = z.object({
  id: idSchema,
  pinned: z.boolean(),
});

export const saveQuoteSchema = z.object({
  id: idSchema,
  text: z
    .string()
    .trim()
    .min(1, "notes.quotes.errors.textRequired")
    .max(QUOTE_TEXT_MAX, "notes.quotes.errors.textMax"),
  source: z
    .string()
    .trim()
    .max(QUOTE_SOURCE_MAX, "notes.quotes.errors.sourceMax")
    .default("")
    .transform((value) => value || null),
});

export const setQuoteFavoriteSchema = z.object({
  id: idSchema,
  favorite: z.boolean(),
});

export type NotesTab = "notes" | "quotes";

export type SaveNoteInput = z.infer<typeof saveNoteSchema>;

type Raw = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const clean = (value: string, max: number) =>
  value.normalize("NFC").trim().replace(/\s+/g, " ").slice(0, max);

/** Đọc `?q=&tag=` thành điều kiện xem danh sách ghi chú. */
export function parseNoteView(raw: Raw): NoteView {
  return {
    q: clean(one(raw.q), NOTE_QUERY_MAX),
    tag: clean(one(raw.tag), NOTE_TAG_MAX),
  };
}

/** Đọc `?tab=` của /notes; giá trị lạ về tab Ghi chú. */
export function parseNotesTab(raw: Raw): NotesTab {
  return one(raw.tab) === "quotes" ? "quotes" : "notes";
}

/** Địa chỉ danh sách ghi chú theo điều kiện xem. */
export function noteListHref(view: Partial<NoteView>): string {
  const params = new URLSearchParams();
  if (view.q) params.set("q", view.q);
  if (view.tag) params.set("tag", view.tag);
  const query = params.toString();
  return query ? `/notes?${query}` : "/notes";
}
