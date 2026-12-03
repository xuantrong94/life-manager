import { describe, expect, it } from "vitest";
import {
  formatDisplayDate,
  formatIsoDate,
  parseIsoDate,
} from "@/components/ui/date-utils";

describe("DatePicker — chuyển đổi chuỗi YYYY-MM-DD không lệch múi giờ", () => {
  it("parseIsoDate và formatIsoDate khứ hồi chính xác các ngày biên và năm nhuận", () => {
    const samples = [
      "2000-01-01",
      "2024-02-29",
      "2026-12-03",
      "2026-12-31",
      "2100-12-31",
    ];
    for (const iso of samples) {
      const parsed = parseIsoDate(iso);
      expect(parsed).toBeDefined();
      expect(formatIsoDate(parsed!)).toBe(iso);
    }
  });

  it("parseIsoDate trả undefined cho chuỗi rỗng hoặc ngày không tồn tại", () => {
    expect(parseIsoDate("")).toBeUndefined();
    expect(parseIsoDate(null)).toBeUndefined();
    expect(parseIsoDate("2026-02-30")).toBeUndefined();
    expect(parseIsoDate("2025-02-29")).toBeUndefined();
    expect(parseIsoDate("03/12/2026")).toBeUndefined();
  });

  it("formatDisplayDate đổi YYYY-MM-DD sang DD/MM/YYYY và trả rỗng khi không hợp lệ", () => {
    expect(formatDisplayDate("2026-12-03")).toBe("03/12/2026");
    expect(formatDisplayDate("2026-01-05")).toBe("05/01/2026");
    expect(formatDisplayDate("")).toBe("");
    expect(formatDisplayDate("invalid")).toBe("");
  });
});
