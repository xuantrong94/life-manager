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
