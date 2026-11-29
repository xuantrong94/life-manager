import { describe, expect, it } from "vitest";
import {
  currentStreak,
  type HabitPeriod,
  longestStreak,
} from "@/features/habits/logic";
import { toLocalDate } from "@/lib/dates";

const habit = (period: HabitPeriod, targetValue = 1) => ({
  period,
  targetValue,
});
const on = (...dates: string[]) => dates.map((date) => ({ date, value: 1 }));

describe("chuỗi theo Kỳ", () => {
  it("chưa có Bản ghi thì cả hai chuỗi là 0", () => {
    expect(currentStreak(habit("day"), [], "2026-11-29")).toBe(0);
    expect(longestStreak(habit("day"), [], "2026-11-29")).toBe(0);
  });

  it("hôm nay chưa đạt thì giữ chuỗi đến hôm qua; đạt thì cộng 1", () => {
    const logs = on("2026-11-27", "2026-11-28");
    expect(currentStreak(habit("day"), logs, "2026-11-29")).toBe(2);
    expect(
      currentStreak(habit("day"), [...logs, ...on("2026-11-29")], "2026-11-29"),
    ).toBe(3);
  });

  it("một Kỳ đã qua không đạt thì chuỗi hiện tại về 0, chuỗi dài nhất vẫn giữ", () => {
    const logs = on("2026-11-20", "2026-11-21", "2026-11-22", "2026-11-26");
    expect(currentStreak(habit("day"), logs, "2026-11-28")).toBe(0);
    expect(longestStreak(habit("day"), logs, "2026-11-28")).toBe(3);
  });

  it("chuỗi ngày đi qua biên đổi tháng và đổi năm", () => {
    const logs = on("2026-12-31", "2027-01-01");
    expect(currentStreak(habit("day"), logs, "2027-01-01")).toBe(2);
    expect(
      longestStreak(
        habit("day"),
        on("2028-02-28", "2028-02-29", "2028-03-01"),
        "2028-03-01",
      ),
    ).toBe(3);
  });

  it("cộng nhiều Bản ghi trong Kỳ; thiếu mục tiêu thì Kỳ chưa đạt", () => {
    const logs = [
      { date: "2026-11-16", value: 6 },
      { date: "2026-11-22", value: 4 },
      { date: "2026-11-23", value: 9 },
    ];
    expect(longestStreak(habit("week", 10), logs, "2026-11-29")).toBe(1);
    expect(currentStreak(habit("week", 10), logs, "2026-11-29")).toBe(1);
    expect(currentStreak(habit("week", 10), logs, "2026-11-30")).toBe(0);
  });

  it("tuần bắt đầu thứ Hai: Chủ nhật và thứ Hai thuộc hai tuần", () => {
    // 22/11/2026 là Chủ nhật, 23/11/2026 là thứ Hai.
    const logs = on("2026-11-22", "2026-11-23");
    expect(longestStreak(habit("week"), logs, "2026-11-29")).toBe(2);
    expect(longestStreak(habit("week", 2), logs, "2026-11-29")).toBe(0);
  });

  it("tuần vắt qua năm mới là một tuần", () => {
    const logs = on("2026-12-31", "2027-01-03");
    expect(longestStreak(habit("week", 2), logs, "2027-01-03")).toBe(1);
  });

  it("Kỳ tháng và năm", () => {
    const months = on("2026-11-30", "2026-12-01", "2027-01-31");
    expect(currentStreak(habit("month"), months, "2027-02-15")).toBe(3);
    expect(longestStreak(habit("month"), months, "2027-02-15")).toBe(3);
    const years = on("2025-12-31", "2026-01-01", "2028-06-01");
    expect(longestStreak(habit("year"), years, "2028-06-01")).toBe(2);
    expect(currentStreak(habit("year"), years, "2028-06-01")).toBe(1);
  });

  it("không tính Bản ghi sau hôm nay", () => {
    const logs = on("2026-11-29", "2026-11-30");
    expect(currentStreak(habit("day"), logs, "2026-11-29")).toBe(1);
    expect(longestStreak(habit("day"), logs, "2026-11-29")).toBe(1);
  });

  it("dừng ở ngày nhỏ nhất, không lặp vô hạn", () => {
    for (const period of ["day", "week", "month", "year"] as const) {
      const logs = on("2000-01-01");
      expect(currentStreak(habit(period), logs, "2000-01-01")).toBe(1);
      expect(longestStreak(habit(period), logs, "2000-01-01")).toBe(1);
    }
  });

  it("hôm nay theo múi giờ người dùng quyết định chuỗi", () => {
    // 17:30 UTC ngày 29 đã là ngày 30 ở Việt Nam.
    const now = new Date("2026-11-29T17:30:00Z");
    const logs = on("2026-11-28");
    expect(currentStreak(habit("day"), logs, toLocalDate(now, "UTC"))).toBe(1);
    expect(
      currentStreak(habit("day"), logs, toLocalDate(now, "Asia/Ho_Chi_Minh")),
    ).toBe(0);
  });
});
