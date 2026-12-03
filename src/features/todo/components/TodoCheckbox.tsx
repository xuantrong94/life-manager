"use client";

import { useId } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Checkbox } from "@/components/ui/checkbox";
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
 * Hộp kiểm tick/bỏ tick Việc dựng trên checkbox shadcn (UX-DR4, UX-DR12):
 * hỗ trợ phím Space và trình đọc màn hình, tên truy cập "Đánh dấu xong: {tiêu đề}",
 * ô hiển thị 24×24px nằm trong vùng chạm 44×44px, mất mạng thì aria-disabled và hiện toast lý do.
 */
export function TodoCheckbox({
  title,
  checked,
  label: customLabel,
  readOnly = false,
  onToggle,
}: Props) {
  const id = useId();
  const { blocked } = useRequireOnline(true);
  const label =
    customLabel ?? t("todo.checkbox.markDoneFor").replace("{title}", title);

  return (
    <label
      htmlFor={id}
      className={`TodoCheckbox -ml-2 grid size-control shrink-0 place-items-center select-none ${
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
      <Checkbox
        id={id}
        checked={checked}
        aria-label={label}
        aria-disabled={blocked || readOnly || undefined}
        onCheckedChange={(next) => {
          if (readOnly) return;
          if (blocked) {
            notifyOffline();
            return;
          }
          onToggle(next === true);
        }}
        className={`size-6 rounded-[7px] border-2 ${
          readOnly ? "cursor-default" : "cursor-pointer"
        } ${blocked ? "opacity-70" : ""}`}
      />
    </label>
  );
}
