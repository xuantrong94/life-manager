import { describe, expect, it } from "vitest";
import {
  ACTIVE_DOT_RING,
  FOCUS_RING_OFFSET,
  pillStateClass,
} from "@/lib/active-style";
import { cn } from "@/lib/cn";

/* Lớp được phép khác nhau giữa hai trạng thái: chỉ lớp màu, hover và forced-colors. */
const COLOR_ONLY =
  /^((disabled:)?hover:bg-|forced-colors:(forced-color-adjust-none$|(bg|text|border)-\[Highlight(Text)?\]$)|(bg|text|border)-(accent|on-accent|field|surface-base|ink-primary)$)/;

describe("pillStateClass", () => {
  const on = pillStateClass(true).split(" ");
  const off = pillStateClass(false).split(" ");

  it("đang chọn dùng nền, viền accent và chữ on-accent", () => {
    expect(on).toEqual(
      expect.arrayContaining(["bg-accent", "border-accent", "text-on-accent"]),
    );
  });

  it("hai trạng thái không khác nhau về cỡ, độ đậm hay độ dày viền", () => {
    const diff = [
      ...on.filter((c) => !off.includes(c)),
      ...off.filter((c) => !on.includes(c)),
    ];
    expect(diff.filter((c) => !COLOR_ONLY.test(c))).toEqual([]);
    expect(on).toContain("border");
    expect(off).toContain("border");
  });

  it("cả hai trạng thái một dòng và có vòng focus có offset", () => {
    for (const list of [on, off]) {
      expect(list).toContain("whitespace-nowrap");
      expect(list).toContain("focus-visible:ring-offset-2");
    }
  });

  it("forced-colors dùng màu hệ thống cho mục đang chọn", () => {
    expect(on).toContain("forced-colors:bg-[Highlight]");
    expect(on).toContain("forced-colors:text-[HighlightText]");
    expect(off.join(" ")).not.toContain("Highlight");
  });

  it("gộp bằng cn không làm mất màu chữ hay vòng focus", () => {
    const merged = cn("text-sm text-ink-primary", pillStateClass(true));
    expect(merged).toContain("text-sm");
    expect(merged).toContain("text-on-accent");
    expect(merged).not.toContain("text-ink-primary");
    for (const cls of FOCUS_RING_OFFSET.split(" "))
      expect(merged).toContain(cls);
  });

  it("vòng focus giữ outline thay thế khi forced-colors bỏ box-shadow", () => {
    expect(FOCUS_RING_OFFSET.split(" ")).toEqual(
      expect.arrayContaining([
        "focus-visible:ring-offset-2",
        "forced-colors:focus-visible:outline-solid",
        "forced-colors:focus-visible:outline-2",
        "forced-colors:focus-visible:outline-[CanvasText]",
      ]),
    );
  });

  it("vòng chấm màu chỉ gồm ring và outline, không đổi kích thước", () => {
    expect(ACTIVE_DOT_RING.split(" ")).toEqual([
      "ring-[1.5px]",
      "ring-on-accent",
      "forced-colors:outline-solid",
      "forced-colors:outline-1",
      "forced-colors:outline-[HighlightText]",
    ]);
  });
});
