import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMEZONE,
  formatLongDate,
  startOfMonth,
  startOfWeek,
  toLocalDate,
} from "@/lib/dates";

describe("toLocalDate", () => {
  it("biên nửa đêm Asia/Ho_Chi_Minh", () => {
    expect(toLocalDate(new Date("2026-11-22T16:59:59Z"))).toBe("2026-11-22");
    expect(toLocalDate(new Date("2026-11-22T17:00:00Z"))).toBe("2026-11-23");
  });
  it("chuyển múi giờ: cùng now, ngày khác", () => {
    const now = new Date("2026-11-22T20:00:00Z");
    expect(toLocalDate(now, DEFAULT_TIMEZONE)).toBe("2026-11-23");
    expect(toLocalDate(now, "America/Los_Angeles")).toBe("2026-11-22");
  });
  it("đổi tháng và năm", () => {
    expect(toLocalDate(new Date("2026-12-31T17:00:00Z"))).toBe("2027-01-01");
  });
});

describe("startOfWeek", () => {
  it("tuần bắt đầu thứ Hai; Chủ nhật thuộc tuần trước", () => {
    expect(startOfWeek("2026-11-22")).toBe("2026-11-16");
    expect(startOfWeek("2026-11-23")).toBe("2026-11-23");
    expect(startOfWeek("2026-11-25")).toBe("2026-11-23");
  });
  it("đổi tháng/năm", () => {
    expect(startOfWeek("2027-01-01")).toBe("2026-12-28");
  });
});

describe("startOfMonth", () => {
  it("ngày đầu tháng", () => {
    expect(startOfMonth("2026-11-22")).toBe("2026-11-01");
    expect(startOfMonth("2027-01-01")).toBe("2027-01-01");
  });
});

describe("formatLongDate", () => {
  it("định dạng vi-VN", () => {
    expect(formatLongDate("2026-11-22")).toBe("Chủ nhật, 22 tháng 11, 2026");
    expect(formatLongDate("2026-11-23")).toBe("Thứ Hai, 23 tháng 11, 2026");
  });
});
