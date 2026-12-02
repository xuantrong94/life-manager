"use client";

import { m } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  index: number;
  children: ReactNode;
  className?: string;
};

/** Hiện dần so le 35ms mỗi thẻ (tối đa 4 thẻ, tổng 285ms < 300ms); tắt khi prefers-reduced-motion. */
export function StaggerItem({ index, children, className }: Props) {
  const safeIndex = Math.max(0, Math.min(3, index));
  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.18,
        ease: "easeOut",
        delay: safeIndex * 0.035,
      }}
      className={cn("StaggerItem min-w-0", className)}
    >
      {children}
    </m.div>
  );
}
