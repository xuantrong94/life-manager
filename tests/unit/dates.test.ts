import { describe, expect, it } from "vitest";
import {
  addDays,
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

describe("addDays", () => {
  it("cộng/trừ ngày qua biên tháng, năm, năm nhuận và kẹp trong 2000-01-01..2100-12-31", () => {
    expect(addDays("2026-11-23", 1)).toBe("2026-11-24");
    expect(addDays("2026-11-23", -1)).toBe("2026-11-22");
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(addDays("2000-01-01", -1)).toBe("2000-01-01");
    expect(addDays("2000-01-02", -5)).toBe("2000-01-01");
    expect(addDays("2100-12-31", 1)).toBe("2100-12-31");
    expect(addDays("2100-12-30", 10)).toBe("2100-12-31");
  });
});
