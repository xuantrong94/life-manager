"use client";

import { Toaster } from "sonner";

/**
 * Nơi hiện toast cho cả ứng dụng (gắn ở layout gốc). Vị trí: điện thoại nổi trên tab bar và nút "+",
 * từ 768px ở dưới giữa (xem globals.css). Toast không cướp focus; nút Hoàn tác focus được.
 */
export function AppToaster() {
  return (
    <Toaster
      theme="system"
      position="bottom-center"
      visibleToasts={1}
      duration={4000}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-[min(calc(100vw-2rem),26rem)] items-center gap-2.5 rounded-xl bg-ink-primary px-3.5 py-2 text-[0.9375rem] leading-snug text-surface-base",
          content: "flex-1",
          icon: "flex shrink-0 items-center",
          actionButton:
            "inline-flex min-h-control cursor-pointer items-center px-3.5 font-bold whitespace-nowrap underline outline-none focus-visible:ring-2 focus-visible:ring-surface-base",
        },
      }}
    />
  );
}
