import { describe, expect, it } from "vitest";
import {
  addDays,
  DEFAULT_TIMEZONE,
  formatLongDate,
  formatWeekdayShort,
  isoWeekday,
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

describe("formatWeekdayShort", () => {
  it("định dạng ngắn cả 7 thứ và ngày đầu/cuối năm", () => {
    expect(formatWeekdayShort("2026-11-22")).toBe("Chủ nhật, 22/11/2026");
    expect(formatWeekdayShort("2026-11-23")).toBe("Thứ Hai, 23/11/2026");
    expect(formatWeekdayShort("2026-11-24")).toBe("Thứ Ba, 24/11/2026");
    expect(formatWeekdayShort("2026-11-25")).toBe("Thứ Tư, 25/11/2026");
    expect(formatWeekdayShort("2026-11-26")).toBe("Thứ Năm, 26/11/2026");
    expect(formatWeekdayShort("2026-11-27")).toBe("Thứ Sáu, 27/11/2026");
    expect(formatWeekdayShort("2026-11-28")).toBe("Thứ Bảy, 28/11/2026");
    expect(formatWeekdayShort("2026-01-01")).toBe("Thứ Năm, 01/01/2026");
    expect(formatWeekdayShort("2026-12-31")).toBe("Thứ Năm, 31/12/2026");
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

describe("isoWeekday", () => {
  it("trả về 1=T2..7=CN cho cả 7 thứ, biên năm và năm nhuận", () => {
    expect(isoWeekday("2026-11-23")).toBe(1); // T2
    expect(isoWeekday("2026-11-24")).toBe(2); // T3
    expect(isoWeekday("2026-11-25")).toBe(3); // T4
    expect(isoWeekday("2026-11-26")).toBe(4); // T5
    expect(isoWeekday("2026-11-27")).toBe(5); // T6
    expect(isoWeekday("2026-11-28")).toBe(6); // T7
    expect(isoWeekday("2026-11-29")).toBe(7); // CN
    expect(isoWeekday("2024-02-29")).toBe(4); // T5 năm nhuận
    expect(isoWeekday("2026-01-01")).toBe(4); // T5 đầu năm
  });
});
