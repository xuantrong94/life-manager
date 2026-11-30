/** Dạng hiển thị của một nhóm chọn một (feat-0045, DESIGN.md "Nhóm chọn một"). */
export type SegmentLayout = "tabs" | "grid" | "dropdown";

/** Từ số mục này, nhóm không vừa theo quy tắc tabs ở màn nhỏ mà thành dropdown. */
const SEGMENT_DROPDOWN_FROM = 5;

/**
 * `count` số mục, `fits` mọi mục nằm vừa một hàng, `wide` màn hình từ 768px.
 * Màn rộng vừa một hàng thì tabs; còn lại: từ 5 mục là dropdown, 2–4 mục vừa thì tabs, tràn thì lưới.
 */
export function segmentLayout(
  count: number,
  fits: boolean,
  wide: boolean,
): SegmentLayout {
  if (wide && fits) return "tabs";
  if (count >= SEGMENT_DROPDOWN_FROM) return "dropdown";
  return fits ? "tabs" : "grid";
}
