/** Khóa tìm kiếm: gộp khoảng trắng, chữ thường, bỏ dấu tiếng Việt (gồm cả đ). */
export function toSearchKey(value: string): string {
  return value
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d");
}

const foldChar = (char: string) =>
  char
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d");

/**
 * Tìm `query` (không phân biệt dấu) trong `text` và cắt chuỗi gốc có dấu thành ba phần để tô nổi.
 * Có `radius` thì rút thành đoạn trích quanh chỗ khớp. Không khớp trả `null`.
 */
export function findSearchMatch(
  text: string,
  query: string,
  radius?: number,
): { before: string; match: string; after: string } | null {
  const needle = toSearchKey(query);
  if (!needle) return null;
  const shown = text.normalize("NFC").replace(/\s+/g, " ").trim();
  let key = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  for (const char of shown) {
    const folded = foldChar(char);
    for (let i = 0; i < folded.length; i += 1) {
      starts.push(offset);
      ends.push(offset + char.length);
    }
    key += folded;
    offset += char.length;
  }
  const at = key.indexOf(needle);
  if (at < 0) return null;
  const start = starts[at];
  const last = at + needle.length;
  // Dấu rời không ghép được vào chữ đứng trước thuộc luôn phần khớp.
  const end = last < starts.length ? starts[last] : shown.length;
  const stop = Math.max(end, ends[last - 1]);
  let before = shown.slice(0, start);
  let after = shown.slice(stop);
  if (radius !== undefined) {
    if (before.length > radius) before = `…${before.slice(-radius).trimStart()}`;
    if (after.length > radius * 2) {
      after = `${after.slice(0, radius * 2).trimEnd()}…`;
    }
  }
  return { before, match: shown.slice(start, stop), after };
}
