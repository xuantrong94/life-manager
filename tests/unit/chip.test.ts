import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Chip } from "@/components/shared/Chip";
import { ACTIVE_DOT_RING } from "@/lib/active-style";

const render = (selected: boolean) =>
  renderToStaticMarkup(
    createElement(
      Chip,
      { selected, dot: "red", className: "h-11 px-4 before:inset-0" },
      "Nhãn",
    ),
  );

describe("Chip", () => {
  it("đang chọn: aria-pressed, nền accent còn sau khi gộp class của nơi gọi, có vòng chấm", () => {
    const html = render(true);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("bg-accent");
    expect(html).toContain("text-on-accent");
    expect(html).toContain(ACTIVE_DOT_RING.split(" ")[0]);
    expect(html).toContain("Chip ");
  });

  it("chưa chọn: không có nền accent đặc và vòng chấm", () => {
    const html = render(false);
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toMatch(/[ "]bg-accent[ "]/);
    expect(html).not.toContain("ring-on-accent");
  });

  it("không thêm biểu tượng khi đang chọn", () => {
    const count = (html: string) => html.split("<span").length;
    expect(count(render(true))).toBe(count(render(false)));
    expect(render(true)).not.toContain("<svg");
  });
});
