import { CircleAlert, Info, WifiOff } from "lucide-react";
import { createElement } from "react";
import { toast } from "sonner";
import { t } from "@/lib/i18n/vi";

/** Thời gian hiện toast (UX-DR9): 4 giây, có Hoàn tác thì 6 giây. */
const TOAST_MS = 4000;
const TOAST_UNDO_MS = 6000;

const icon = (Icon: typeof Info) =>
  createElement(Icon, {
    "aria-hidden": true,
    className: "size-5",
    strokeWidth: 1.75,
  });

/** Tối đa 1 toast: toast mới thay toast cũ. */
function show(
  message: string,
  Icon: typeof Info,
  extra?: Parameters<typeof toast>[1],
) {
  toast.dismiss();
  return toast(message, { icon: icon(Icon), duration: TOAST_MS, ...extra });
}

export function notifyInfo(message: string) {
  return show(message, Info);
}

export function notifyError(message: string) {
  return show(message, CircleAlert);
}

/** Báo thao tác ghi bị chặn vì mất mạng. */
export function notifyOffline() {
  return show(t("common.offlineToast"), WifiOff);
}

/** Toast có nút Hoàn tác (6 giây); `onUndo` chạy khi bấm. */
export function notifyUndo(message: string, onUndo: () => void) {
  return show(message, Info, {
    duration: TOAST_UNDO_MS,
    action: { label: t("common.undo"), onClick: () => onUndo() },
  });
}

/** Toast thông tin (4 giây) kèm một nút hành động tùy chỉnh (ví dụ "Xem" điều hướng tới /finance?tab=transactions). */
export function notifyAction(
  message: string,
  label: string,
  onClick: () => void,
) {
  return show(message, Info, {
    duration: TOAST_MS,
    action: { label, onClick: () => onClick() },
  });
}
