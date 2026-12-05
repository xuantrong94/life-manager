import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { addDays, DEFAULT_TIMEZONE, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { toSearchKey } from "@/lib/search-key";

export type NoteRecord = {
  id: string;
  title: string;
  contentMd: string;
  pinned: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

/** Điều kiện xem danh sách ghi chú, giữ trên địa chỉ (`?q=`, `?tag=`). */
export type NoteView = { q: string; tag: string };

export type NoteSaveState =
  "idle" | "saving" | "saved" | "missing-title" | "error" | "offline";

export type NoteDraftEvaluation = {
  trimmedTitle: string;
  hasTitle: boolean;
  hasContent: boolean;
  isEmpty: boolean;
  isDirty: boolean;
  canSave: boolean;
};

export type NoteLeaveDecision = "leave" | "flush-and-leave" | "confirm-discard";

/** Trích đoạn văn bản thuần từ nội dung markdown để hiển thị trên thẻ danh sách. */
export function extractNoteExcerpt(markdown: string, maxLength = 180): string {
  if (!markdown.trim()) return "";

  const plain = markdown
    // Bỏ khung đánh dấu khối mã (giữ nội dung bên trong)
    .replace(/^```[^\n]*\n?/gm, "")
    .replace(/^```$/gm, "")
    // Ảnh: lấy alt text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    // Liên kết: giữ chữ hiển thị
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Dòng phân cách bảng markdown
    .replace(/^\s*\|?(?:\s*:?-+:?\s*\|)+\s*$/gm, " ")
    // Ký tự | trong bảng
    .replace(/\|/g, " ")
    // Đầu dòng tiêu đề, trích dẫn, danh sách, ô đánh dấu
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    // Dòng kẻ ngang
    .replace(/^\s*([-*_])\1{2,}\s*$/gm, " ")
    // Định dạng nội dòng
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    // Gom khoảng trắng và xuống dòng thành một dấu cách
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

/** Định dạng thời điểm sửa gần nhất theo múi giờ Việt Nam (AD-4: nhận `now`). */
export function formatNoteUpdatedAt(
  updatedAt: Date,
  now: Date,
  tz: string = DEFAULT_TIMEZONE,
): string {
  const diffMs = Math.max(0, now.getTime() - updatedAt.getTime());
  const diffMin = Math.floor(diffMs / 60_000);

  if (diffMin < 1) return t("notes.updatedAt.justNow");
  if (diffMin < 60) {
    return t("notes.updatedAt.minutesAgo").replace("{n}", String(diffMin));
  }

  const today = toLocalDate(now, tz);
  const updatedDay = toLocalDate(updatedAt, tz);
  const timeText = format(new TZDate(updatedAt, tz), "HH:mm");

  if (updatedDay === today) {
    return t("notes.updatedAt.today").replace("{time}", timeText);
  }
  if (updatedDay === addDays(today, -1)) {
    return t("notes.updatedAt.yesterday").replace("{time}", timeText);
  }

  const dateText = format(new TZDate(updatedAt, tz), "dd/MM/yyyy");
  return `${dateText} · ${timeText}`;
}

/** Đánh giá bản nháp hiện tại để quyết định có cần tự lưu hay báo thiếu tiêu đề. */
export function evaluateNoteDraft(input: {
  title: string;
  contentMd: string;
  lastSavedTitle: string | null;
  lastSavedContentMd: string | null;
  tags?: readonly string[];
  lastSavedTags?: readonly string[];
  isPersisted: boolean;
}): NoteDraftEvaluation {
  const trimmedTitle = input.title.trim();
  const hasTitle = trimmedTitle.length > 0;
  const hasContent = input.contentMd.trim().length > 0;
  const tags = input.tags ?? [];
  const lastTags = input.lastSavedTags ?? [];
  const isEmpty = !hasTitle && !hasContent && tags.length === 0;
  const tagsChanged =
    tags.length !== lastTags.length || tags.some((x, i) => x !== lastTags[i]);

  const isDirty = input.isPersisted
    ? trimmedTitle !== (input.lastSavedTitle ?? "") ||
      input.contentMd !== (input.lastSavedContentMd ?? "") ||
      tagsChanged
    : !isEmpty;

  const canSave = hasTitle && isDirty;

  return {
    trimmedTitle,
    hasTitle,
    hasContent,
    isEmpty,
    isDirty,
    canSave,
  };
}

/** Quyết định hành động khi người dùng muốn rời trình soạn ghi chú. */
export function decideNoteLeave(input: {
  title: string;
  contentMd: string;
  lastSavedTitle: string | null;
  lastSavedContentMd: string | null;
  tags?: readonly string[];
  lastSavedTags?: readonly string[];
  isPersisted: boolean;
  saveStatus: NoteSaveState;
  online: boolean;
}): NoteLeaveDecision {
  const draft = evaluateNoteDraft(input);

  // Chưa lưu và hoàn toàn trống: rời im lặng
  if (!input.isPersisted && draft.isEmpty) {
    return "leave";
  }

  // Thiếu tiêu đề nhưng có nội dung (hoặc bản đã lưu bị xóa trắng tiêu đề): hỏi Bỏ thay đổi?
  if (!draft.hasTitle) {
    return "confirm-discard";
  }

  // Đang lỗi lưu hoặc mất mạng mà còn thay đổi chưa đồng bộ: cảnh báo
  if (
    (input.saveStatus === "error" ||
      input.saveStatus === "offline" ||
      !input.online) &&
    (draft.isDirty ||
      input.saveStatus === "error" ||
      input.saveStatus === "offline")
  ) {
    return "confirm-discard";
  }

  // Còn thay đổi hợp lệ chưa lưu xong: lưu nốt rồi rời
  if (draft.canSave || input.saveStatus === "saving") {
    return "flush-and-leave";
  }

  return "leave";
}

/** Có cần hiện cảnh báo trình duyệt khi đóng tab / tải lại trang không. */
export function shouldWarnBeforeUnload(input: {
  title: string;
  contentMd: string;
  lastSavedTitle: string | null;
  lastSavedContentMd: string | null;
  tags?: readonly string[];
  lastSavedTags?: readonly string[];
  isPersisted: boolean;
  saveStatus: NoteSaveState;
  online: boolean;
}): boolean {
  const decision = decideNoteLeave(input);
  return decision !== "leave";
}

/** Trạng thái bộ đếm ký tự: bình thường, gần giới hạn (≥ 90%) hay đã chạm giới hạn. */
export function noteCounterState(
  length: number,
  max: number,
): "normal" | "near" | "limit" {
  if (length >= max) return "limit";
  if (length >= Math.floor(max * 0.9)) return "near";
  return "normal";
}

const tagKey = (tag: string) => tag.toLocaleLowerCase("vi-VN");

/** Chuẩn hóa danh sách thẻ: Unicode dựng sẵn, gộp khoảng trắng, bỏ thẻ rỗng và thẻ trùng (không phân biệt hoa thường). */
export function normalizeNoteTags(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const value of values) {
    const tag = value.normalize("NFC").trim().replace(/\s+/g, " ");
    if (!tag || seen.has(tagKey(tag))) continue;
    seen.add(tagKey(tag));
    tags.push(tag);
  }
  return tags;
}

/** Lọc theo một thẻ (không phân biệt hoa thường) và từ khóa bỏ dấu trong tiêu đề hoặc nội dung; hai điều kiện cùng thỏa. */
export function filterNotes<
  T extends Pick<NoteRecord, "title" | "contentMd" | "tags">,
>(list: readonly T[], view: NoteView): T[] {
  const query = toSearchKey(view.q);
  const tag = tagKey(view.tag);
  return list.filter(
    (note) =>
      (!tag || note.tags.some((x) => tagKey(x) === tag)) &&
      (!query ||
        toSearchKey(note.title).includes(query) ||
        toSearchKey(note.contentMd).includes(query)),
  );
}

/** Tách nhóm ghim và nhóm còn lại; trong mỗi nhóm sửa gần nhất đứng đầu. */
export function groupPinnedNotes<
  T extends Pick<NoteRecord, "pinned" | "createdAt" | "updatedAt">,
>(list: readonly T[]): { pinned: T[]; others: T[] } {
  const sorted = [...list].sort(
    (a, b) =>
      b.updatedAt.getTime() - a.updatedAt.getTime() ||
      b.createdAt.getTime() - a.createdAt.getTime(),
  );
  return {
    pinned: sorted.filter((note) => note.pinned),
    others: sorted.filter((note) => !note.pinned),
  };
}

/** Các thẻ đang được dùng, không trùng, xếp theo bảng chữ cái tiếng Việt. */
export function listNoteTags(
  list: readonly Pick<NoteRecord, "tags">[],
): string[] {
  return normalizeNoteTags(list.flatMap((note) => note.tags)).sort((a, b) =>
    a.localeCompare(b, "vi"),
  );
}

/** Một câu nói hay của người dùng. */
export type QuoteRecord = {
  id: string;
  text: string;
  source: string | null;
  favorite: boolean;
  createdAt: Date;
};

/** Chọn đều một câu, tránh câu đang hiện (`excludeId`) khi còn câu khác; danh sách rỗng trả null. */
export function pickRandomQuote<T extends { id: string }>(
  quotes: readonly T[],
  excludeId: string | null = null,
  random: () => number = Math.random,
): T | null {
  const others = quotes.filter((quote) => quote.id !== excludeId);
  const pool = others.length > 0 ? others : quotes;
  return pool[Math.floor(random() * pool.length)] ?? null;
}
