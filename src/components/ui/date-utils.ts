const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Chuyển chuỗi `YYYY-MM-DD` sang đối tượng `Date` theo ngày dương lịch địa phương (không lệch múi giờ). */
export function parseIsoDate(
  value: string | null | undefined,
): Date | undefined {
  if (!value) return undefined;
  const m = ISO_DATE_RE.exec(value.trim());
  if (!m) return undefined;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }
  return date;
}

/** Chuyển đối tượng `Date` địa phương về chuỗi chuẩn `YYYY-MM-DD`. */
export function formatIsoDate(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Định dạng chuỗi `YYYY-MM-DD` sang `DD/MM/YYYY` để hiển thị trên nút chọn ngày. */
export function formatDisplayDate(value: string | null | undefined): string {
  const parsed = parseIsoDate(value);
  if (!parsed) return "";
  const d = String(parsed.getDate()).padStart(2, "0");
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const y = String(parsed.getFullYear()).padStart(4, "0");
  return `${d}/${m}/${y}`;
}
