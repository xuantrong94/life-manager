import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Props = Omit<ComponentProps<"button">, "onSelect"> & {
  selected?: boolean;
  /** Chấm màu (giá trị CSS) đứng trước nhãn. */
  dot?: string;
  onSelect?: () => void;
};

/** Chip lọc: cao 32px, vùng chạm mở rộng 44px, đang chọn có nền nhạt + viền accent + aria-pressed. */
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
        "relative inline-flex h-8 shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-pill border px-3 text-sm whitespace-nowrap text-ink-primary outline-none before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] focus-visible:ring-2 focus-visible:ring-accent",
        selected
          ? "border-accent bg-card-green font-semibold"
          : "border-field bg-surface-base",
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="size-2 rounded-full"
          style={{ background: dot }}
        />
      ) : null}
      {children}
    </button>
  );
}
