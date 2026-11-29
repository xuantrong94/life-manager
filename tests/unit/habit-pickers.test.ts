import { BookOpen, Moon } from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ColorPicker } from "@/components/shared/ColorPicker";
import { IconPicker } from "@/components/shared/IconPicker";

const radios = (html: string) => html.match(/<button[^>]*role="radio"[^>]*>/g)!;
const checkedLabels = (html: string) =>
  radios(html)
    .filter((tag) => tag.includes('aria-checked="true"'))
    .map((tag) => tag.match(/aria-label="([^"]+)"/)![1]);

describe("bộ chọn dùng chung", () => {
  it("IconPicker: mỗi lựa chọn là radio có nhãn, chỉ giá trị hiện tại được chọn", () => {
    const html = renderToStaticMarkup(
      createElement(IconPicker<"a" | "b">, {
        label: "Biểu tượng",
        groupLabel: "Chọn biểu tượng",
        options: [
          { value: "a", label: "Sách", icon: BookOpen },
          { value: "b", label: "Mặt trăng", icon: Moon },
        ],
        value: "b",
        onChange: () => {},
      }),
    );
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('aria-label="Chọn biểu tượng"');
    expect(radios(html)).toHaveLength(2);
    expect(checkedLabels(html)).toEqual(["Mặt trăng"]);
  });

  it("ColorPicker: 6 màu, chỉ màu đang chọn được đánh dấu và có dấu ✓", () => {
    const html = renderToStaticMarkup(
      createElement(ColorPicker, {
        label: "Màu",
        groupLabel: "Chọn màu",
        value: "pink",
        onChange: () => {},
      }),
    );
    expect(radios(html)).toHaveLength(6);
    expect(checkedLabels(html)).toEqual(["Hồng"]);
    expect(html.match(/lucide-check/g)).toHaveLength(1);
  });
});
