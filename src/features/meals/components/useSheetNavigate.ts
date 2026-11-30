"use client";

import { useRouter } from "next/navigation";

/**
 * Chuyển trang từ trong Sheet. Sheet đẩy một mục lịch sử khi mở và tự `history.back()` khi đóng,
 * nên phải đóng trước, đợi lịch sử lùi xong rồi mới `push`; nếu không trang mới bị lùi mất.
 */
export function useSheetNavigate(close: () => void) {
  const router = useRouter();
  return (href: string) => {
    window.addEventListener(
      "popstate",
      () => setTimeout(() => router.push(href), 0),
      { once: true },
    );
    close();
  };
}
