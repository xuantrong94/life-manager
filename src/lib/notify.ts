import type { FeedbackKind } from "@/components/shared/motion-icons";
import { FEEDBACK_MS, showFeedback } from "@/lib/feedback-store";
import { t } from "@/lib/i18n/vi";

/**
 * Phản hồi thao tác tại chỗ (feat-0092, thay toast Sonner). Giữ nguyên tên và chữ ký cũ:
 * nội dung hiện ở FeedbackSlot dưới tiêu đề trang hoặc trong Sheet đang mở,
 * mỗi lúc một phản hồi (mới thay cũ), 4 giây, có nút hành động thì 6 giây (UX-DR9).
 */

/** Loại glyph cho phản hồi thành công hoặc thông tin. */
export type NotifyKind = Extract<
  FeedbackKind,
  "success" | "added" | "updated" | "copied" | "undone" | "deleted" | "info"
>;

export function notifyInfo(
  message: string,
  { kind = "info" }: { kind?: NotifyKind } = {},
) {
  return showFeedback(kind, message);
}

export function notifyError(message: string) {
  return showFeedback("error", message);
}

/** Báo thao tác ghi bị chặn vì mất mạng. */
export function notifyOffline() {
  return showFeedback("offline", t("common.offlineToast"));
}

/**
 * Phản hồi có nút Hoàn tác (6 giây, vòng đếm ngược); `onUndo` chạy khi bấm.
 * Mặc định glyph "Đã xóa"; thao tác khác (ghi nhận, áp dụng…) truyền `kind`.
 */
export function notifyUndo(
  message: string,
  onUndo: () => void,
  { kind = "deleted" }: { kind?: NotifyKind } = {},
) {
  return showFeedback(kind, message, {
    action: { label: t("common.undo"), onClick: () => onUndo() },
  });
}

/** Phản hồi thông tin (4 giây) kèm một nút hành động tùy chỉnh (ví dụ "Xem" mở /finance?tab=transactions). */
export function notifyAction(
  message: string,
  label: string,
  onClick: () => void,
  { kind = "info" }: { kind?: NotifyKind } = {},
) {
  return showFeedback(kind, message, {
    action: { label, onClick: () => onClick() },
    duration: FEEDBACK_MS,
    countdown: false,
  });
}
