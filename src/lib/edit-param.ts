import { z } from "zod";

/** Đọc `?edit=<uuid>` (mở sheet sửa từ địa chỉ, ví dụ từ Tìm kiếm chung); thiếu hoặc không phải uuid trả `null`. */
export function parseEditParam(value: string | null | undefined): string | null {
  const parsed = z.uuid().safeParse(value);
  return parsed.success ? parsed.data : null;
}
