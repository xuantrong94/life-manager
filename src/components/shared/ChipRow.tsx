import type { ReactNode } from "react";

/** Hàng chip cuộn ngang (UX-DR5): role=group, scroll-snap, không cắt chữ, ẩn thanh cuộn. */
export function ChipRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="ChipRow -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {children}
    </div>
  );
}
