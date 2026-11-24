import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DRAWER_CONTENT_CLASS,
  DRAWER_OVERLAY_CLASS,
} from "@/components/ui/drawer";

describe("Sheet / Drawer desktop modal regression (bug-0020)", () => {
  it("khung desktop (>=768px) ôm nội dung (md:h-fit, md:overflow-hidden) và ẩn đuôi ::after của vaul (md:after:!hidden)", () => {
    expect(DRAWER_CONTENT_CLASS).toContain("md:inset-0");
    expect(DRAWER_CONTENT_CLASS).toContain("md:m-auto");
    expect(DRAWER_CONTENT_CLASS).toContain("md:h-fit");
    expect(DRAWER_CONTENT_CLASS).toContain("md:overflow-hidden");
    expect(DRAWER_CONTENT_CLASS).toContain("md:after:!hidden");
    expect(DRAWER_CONTENT_CLASS).toContain("md:rounded-sheet");
    expect(DRAWER_CONTENT_CLASS).toContain("md:border-b");
  });

  it("mobile (<768px) giữ nguyên bottom sheet gắn đáy (fixed inset-x-0 bottom-0 rounded-t-sheet)", () => {
    expect(DRAWER_CONTENT_CLASS).toContain("fixed inset-x-0 bottom-0");
    expect(DRAWER_CONTENT_CLASS).toContain("max-h-[90dvh]");
    expect(DRAWER_CONTENT_CLASS).toContain("rounded-t-sheet");
  });

  it("desktop đồng bộ hiệu ứng đóng/mở fade <= 150ms giữa khung và lớp phủ (không dùng slideToBottom bị chặn bởi md:!transform-none)", () => {
    expect(DRAWER_CONTENT_CLASS).toContain("md:!duration-150");
    expect(DRAWER_OVERLAY_CLASS).toContain("md:!duration-150");
    expect(DRAWER_CONTENT_CLASS).toContain(
      "md:data-[state=open]:![animation-name:fadeIn]",
    );
    expect(DRAWER_CONTENT_CLASS).toContain(
      "md:data-[state=closed]:![animation-name:fadeOut]",
    );
  });

  it("globals.css tôn trọng prefers-reduced-motion để tắt animation/transition tức thì", () => {
    const css = readFileSync("src/app/globals.css", "utf-8");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("animation-duration: 0.01ms !important");
    expect(css).toContain("transition-duration: 0.01ms !important");
  });
});
