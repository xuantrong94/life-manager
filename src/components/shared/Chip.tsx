import type { ComponentProps } from "react";
import { ACTIVE_DOT_RING, pillStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";

type Props = Omit<ComponentProps<"button">, "onSelect"> & {
  selected?: boolean;
  /** Chấm màu (giá trị CSS) đứng trước nhãn. */
  dot?: string;
  onSelect?: () => void;
};

/** Chip lọc: cao 32px, vùng chạm mở rộng 36px dưới 640px / 44px từ 640px, đang chọn nền accent đặc + chữ on-accent + aria-pressed. */
export function Chip({
  selected = false,
  dot,
  onSelect,
  onClick,
  className,
  children,
  ...props
}: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={(e) => {
        onClick?.(e);
        onSelect?.();
      }}
      className={cn(
        "Chip relative inline-flex h-8 shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-pill px-3 text-sm before:absolute before:inset-x-0 before:-inset-y-0.5 sm:before:-inset-y-1.5 before:content-[''] disabled:cursor-default",
        pillStateClass(selected),
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn("size-2 rounded-full", selected && ACTIVE_DOT_RING)}
          style={{ background: dot }}
        />
      ) : null}
      {children}
    </button>
  );
}
