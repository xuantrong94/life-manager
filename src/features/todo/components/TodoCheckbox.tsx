"use client";

import { Check } from "lucide-react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { t } from "@/lib/i18n/vi";
import { notifyOffline } from "@/lib/notify";

type Props = {
  title: string;
  checked: boolean;
  /** Tên truy cập thay cho mặc định "Đánh dấu xong: …". */
  label?: string;
  /** Giữ focus được nhưng không đổi trạng thái. */
  readOnly?: boolean;
  onToggle: (nextDone: boolean) => void;
};

/**
 * Hộp kiểm tick/bỏ tick Việc (UX-DR4, UX-DR12):
 * input checkbox thật (ẩn bằng sr-only + peer) để hỗ trợ phím Space và trình đọc màn hình,
 * tên truy cập "Đánh dấu xong: {tiêu đề}", ô hiển thị 24×24px nằm trong vùng chạm 44×44px,
 * mất mạng thì aria-disabled và hiện toast lý do.
 */
export function TodoCheckbox({
  title,
  checked,
  label: customLabel,
  readOnly = false,
  onToggle,
}: Props) {
  const { blocked } = useRequireOnline(true);
  const label =
    customLabel ?? t("todo.checkbox.markDoneFor").replace("{title}", title);

  return (
    <label
      className={`TodoCheckbox -ml-2 grid size-11 shrink-0 place-items-center select-none ${
        readOnly ? "cursor-default" : "cursor-pointer"
      }`}
      onClick={(e) => {
        if (readOnly) {
          e.preventDefault();
          return;
        }
        if (blocked) {
          e.preventDefault();
          notifyOffline();
        }
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        aria-label={label}
        aria-disabled={blocked || readOnly || undefined}
        onChange={(e) => {
          if (readOnly) return;
          if (blocked) {
            e.preventDefault();
            notifyOffline();
            return;
          }
          onToggle(e.target.checked);
        }}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`grid size-6 place-items-center rounded-[7px] border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface-base ${
          checked
            ? "border-accent bg-accent text-on-accent"
            : "border-field bg-surface-base"
        } ${blocked ? "opacity-70" : ""}`}
      >
        {checked ? <Check className="size-4" strokeWidth={3} /> : null}
      </span>
    </label>
  );
}
