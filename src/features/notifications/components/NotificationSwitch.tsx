"use client";

import { cn } from "@/lib/cn";

type Props = {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
};

/** Công tắc role=switch có nhãn; vùng chạm ≥ 44px nhờ phần đệm của nút (Story 9.1). */
export function NotificationSwitch({
  checked,
  onCheckedChange,
  label,
  disabled,
}: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className="NotificationSwitch -m-2 flex shrink-0 cursor-pointer items-center justify-center p-2 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative block h-[26px] w-11 rounded-pill transition-colors",
          checked ? "bg-accent" : "bg-field",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] left-[3px] size-5 rounded-full bg-surface-base shadow-sm transition-transform",
            checked && "translate-x-[18px]",
          )}
        />
      </span>
    </button>
  );
}
