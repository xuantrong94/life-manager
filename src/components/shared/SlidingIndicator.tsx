"use client";

import { m } from "framer-motion";
import { cn } from "@/lib/cn";

type Props = {
  layoutId: string;
  className?: string;
};

/** Vạch hoặc nền trượt cho mục đang chọn bằng layoutId (200ms ease-out; tắt khi prefers-reduced-motion). */
export function SlidingIndicator({ layoutId, className }: Props) {
  return (
    <m.span
      aria-hidden="true"
      layoutId={layoutId}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn("SlidingIndicator pointer-events-none", className)}
    />
  );
}
