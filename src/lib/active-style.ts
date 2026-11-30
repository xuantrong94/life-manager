/** Class cho trạng thái active (DESIGN.md, mục "Trạng thái active"). Hai trạng thái chỉ khác màu. */

/** Vòng focus accent cách mép một khoảng màu nền; ở forced-colors box-shadow bị bỏ nên dùng outline. */
export const FOCUS_RING_OFFSET =
  "outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[CanvasText]";

/** Vòng on-accent quanh chấm màu trong chip đang chọn, không chiếm chỗ. */
export const ACTIVE_DOT_RING =
  "ring-[1.5px] ring-on-accent forced-colors:outline-solid forced-colors:outline-1 forced-colors:outline-[HighlightText]";

const PILL_SELECTED =
  "border-accent bg-accent text-on-accent forced-colors:forced-color-adjust-none forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";

const PILL_IDLE =
  "border-field bg-surface-base text-ink-primary hover:bg-surface-subtle disabled:hover:bg-surface-base";

/** Tab, chip và nút chọn dạng viên thuốc: viền, màu, một dòng và vòng focus. */
export function pillStateClass(selected: boolean): string {
  return `border whitespace-nowrap ${FOCUS_RING_OFFSET} ${selected ? PILL_SELECTED : PILL_IDLE}`;
}

/** Khung xám của thanh chọn liền khối theo kiểu Tabs của shadcn (nhóm chọn một). */
export const SEGMENT_TRACK =
  "gap-1 rounded-[14px] border border-hairline bg-surface-subtle p-1";

const SEGMENT_SELECTED =
  "bg-accent text-on-accent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";

const SEGMENT_IDLE =
  "text-ink-primary hover:bg-surface-base disabled:text-ink-disabled disabled:hover:bg-transparent";

/** Một mục trong thanh chọn hoặc lưới: chỉ đổi màu giữa hai trạng thái (DESIGN.md). */
export function segmentStateClass(selected: boolean): string {
  return `rounded-[10px] ${FOCUS_RING_OFFSET} ${selected ? SEGMENT_SELECTED : SEGMENT_IDLE}`;
}
