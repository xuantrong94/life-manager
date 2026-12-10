import type { MetadataRoute } from "next";

/** Manifest tối thiểu (FR-53): iPhone chỉ cho nhận Web Push khi trang chạy như web app từ Màn hình chính. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Life Manager",
    short_name: "Life Manager",
    description: "Quản lý cuộc sống: lịch, việc, thu chi, thói quen, thực đơn, ghi chú.",
    lang: "vi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#3f7d58",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
