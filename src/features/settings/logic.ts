export type Theme = "light" | "dark" | "system";

/** Chuẩn hóa giá trị giao diện về 'light' | 'dark' | 'system'; giá trị lạ trả về 'system'. */
export function normalizeTheme(value: unknown): Theme {
  if (value === "light" || value === "dark" || value === "system") {
    return value;
  }
  return "system";
}

/** Chữ cái đầu in hoa của tên hiển thị; rỗng hoặc chỉ khoảng trắng trả về '?'. */
export function initialLetter(name: string | null | undefined): string {
  const trimmed = (name ?? "").trim();
  if (!trimmed) return "?";
  const first = Array.from(trimmed)[0];
  return first ? first.toLocaleUpperCase("vi-VN") : "?";
}
