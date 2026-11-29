import { describe, expect, it } from "vitest";
import {
  describePeriodProgress,
  habitPeriodStart,
  periodProgress,
  validateHabitLogValue,
} from "@/features/habits/logic";
import {
  habitCheckSchema,
  habitLogSchema,
  habitDetailHref,
  habitTabHref,
  parseHabitTab,
} from "@/features/habits/schema";
import { formatWeekdayDayMonth } from "@/lib/dates";

const log = (date: string, value = 1) => ({ date, value });

describe("periodProgress", () => {
  it("ngày: chỉ tính đúng hôm nay", () => {
    const logs = [log("2026-11-28", 3), log("2026-11-29", 2)];
    expect(
      periodProgress({ period: "day", targetValue: 2 }, logs, "2026-11-29"),
    ).toEqual({ total: 2, target: 2, reached: true });
  });

  it("tuần bắt đầu thứ Hai: Chủ nhật thuộc tuần cũ, thứ Hai mở tuần mới", () => {
    const habit = { period: "week" as const, targetValue: 10 };
    const logs = [
      log("2026-11-23", 1),
      log("2026-11-29", 2),
      log("2026-11-30", 4),
    ];
    expect(periodProgress(habit, logs, "2026-11-29").total).toBe(3);
    expect(periodProgress(habit, logs, "2026-11-30").total).toBe(4);
  });

  it("tuần vắt qua năm mới vẫn tính đủ", () => {
    const logs = [log("2026-12-28", 5), log("2027-01-01", 1)];
    expect(
      periodProgress({ period: "week", targetValue: 9 }, logs, "2027-01-01")
        .total,
    ).toBe(6);
    expect(
      periodProgress({ period: "year", targetValue: 9 }, logs, "2027-01-01")
        .total,
    ).toBe(1);
  });

  it("đổi tháng và đổi năm", () => {
    const logs = [log("2026-11-30", 5), log("2026-12-01", 1)];
    expect(
      periodProgress({ period: "month", targetValue: 1 }, logs, "2026-12-01")
        .total,
    ).toBe(1);
    expect(habitPeriodStart("year", "2026-12-31")).toBe("2026-01-01");
    expect(habitPeriodStart("month", "2028-02-29")).toBe("2028-02-01");
  });

  it("chưa đạt và bỏ qua ngày sau hôm nay", () => {
    expect(
      periodProgress(
        { period: "week", targetValue: 3 },
        [log("2026-11-27", 9)],
        "2026-11-26",
      ),
    ).toEqual({ total: 0, target: 3, reached: false });
  });
});

describe("describePeriodProgress", () => {
  const base = { period: "week" as const, unit: "ly" };

  it("thời lượng: mục tiêu tròn giờ hiện theo giờ, tối đa 2 chữ số thập phân", () => {
    const habit = { ...base, kind: "duration" as const, targetValue: 600 };
    expect(describePeriodProgress(habit, 30)).toBe("0,5/10 giờ tuần này");
    expect(describePeriodProgress(habit, 20)).toBe("0,33/10 giờ tuần này");
    expect(describePeriodProgress(habit, 0)).toBe("0/10 giờ tuần này");
  });

  it("thời lượng lẻ hiện theo phút", () => {
    expect(
      describePeriodProgress(
        { ...base, kind: "duration", period: "day", targetValue: 90 },
        20,
      ),
    ).toBe("20/90 phút hôm nay");
  });

  it("đếm, tiến độ ghi đơn vị và số thật khi vượt", () => {
    expect(
      describePeriodProgress(
        { ...base, kind: "count", period: "day", targetValue: 8 },
        9,
      ),
    ).toBe("9/8 ly hôm nay");
    expect(
      describePeriodProgress(
        {
          ...base,
          kind: "progress",
          period: "year",
          unit: "cuốn",
          targetValue: 24,
        },
        3,
      ),
    ).toBe("3/24 cuốn năm nay");
  });

  it("đánh dấu theo ngày và theo tuần", () => {
    const day = {
      ...base,
      kind: "check" as const,
      period: "day" as const,
      unit: "lần",
      targetValue: 1,
    };
    expect(describePeriodProgress(day, 0)).toBe("Chưa làm hôm nay");
    expect(describePeriodProgress(day, 1)).toBe("Đã xong hôm nay");
    expect(
      describePeriodProgress({ ...day, period: "month", targetValue: 12 }, 2),
    ).toBe("2/12 lần tháng này");
  });
});

describe("kiểm đầu vào", () => {
  it("giới hạn số lượng theo Kiểu theo dõi", () => {
    expect(validateHabitLogValue("duration", 1440)).toBeNull();
    expect(validateHabitLogValue("duration", 1441)).toContain("1440");
    expect(validateHabitLogValue("count", 10_000)).toBeNull();
    expect(validateHabitLogValue("progress", 10_001)).toContain("10.000");
    expect(validateHabitLogValue("count", 0)).not.toBeNull();
    expect(validateHabitLogValue("count", 1.5)).not.toBeNull();
    expect(validateHabitLogValue("count", Number.NaN)).not.toBeNull();
    expect(validateHabitLogValue("check", 2)).not.toBeNull();
  });

  const habitId = "7f1f4a4e-6f3c-4a43-9d0f-2f0c6a2f9b10";

  it("ghi chú: cắt khoảng trắng, trống thành null, tối đa 200", () => {
    const parse = (note: string) =>
      habitLogSchema.safeParse({ habitId, value: 1, note });
    expect(parse("  Ôn từ  ").data?.note).toBe("Ôn từ");
    expect(parse("   ").data?.note).toBeNull();
    expect(parse("a".repeat(200)).success).toBe(true);
    expect(parse("a".repeat(201)).success).toBe(false);
    expect(
      habitCheckSchema.parse({ habitId, done: true }).note,
    ).toBeUndefined();
  });

  it("tab: mặc định Hôm nay", () => {
    expect(parseHabitTab(undefined)).toBe("today");
    expect(parseHabitTab("la")).toBe("today");
    expect(parseHabitTab(["list", "list"])).toBe("today");
    expect(parseHabitTab("list")).toBe("list");
  });

  it("formatWeekdayDayMonth bỏ năm", () => {
    expect(formatWeekdayDayMonth("2026-11-30")).toBe("Thứ Hai, 30/11");
    expect(formatWeekdayDayMonth("2026-11-29")).toBe("Chủ nhật, 29/11");
  });
});

describe("đường dẫn tab và chi tiết", () => {
  it("tạo đúng đường dẫn; from đọc lại được bằng parseHabitTab", () => {
    expect(habitTabHref("today")).toBe("/habits");
    expect(habitTabHref("list")).toBe("/habits?tab=list");
    expect(habitDetailHref("abc", "today")).toBe("/habits/abc");
    expect(habitDetailHref("abc", "list")).toBe("/habits/abc?from=list");
    const from = new URL(habitDetailHref("abc", "list"), "http://x");
    expect(parseHabitTab(from.searchParams.get("from") ?? undefined)).toBe(
      "list",
    );
  });
});
