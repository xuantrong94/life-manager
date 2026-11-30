import { describe, expect, it } from "vitest";
import {
  buildHabitHeatmap as build,
  describeHeatmapDay,
  type HabitKind,
  type HabitPeriod,
} from "@/features/habits/logic";
import { toLocalDate } from "@/lib/dates";

const habit = (
  period: HabitPeriod,
  kind: HabitKind = "count",
  targetValue = 8,
) => ({ period, kind, targetValue, unit: "ly" });

const buildHabitHeatmap = (...args: Parameters<typeof build>) =>
  build(...args).days;

const at = (cells: ReturnType<typeof buildHabitHeatmap>, date: string) =>
  cells.find((c) => c.date === date);

describe("lưới 12 tuần", () => {
  // 03/12/2026 là thứ Năm.
  const today = "2026-12-03";

  it("84 ô từ thứ Hai của 11 tuần trước; ngày chưa tới để trống", () => {
    const cells = buildHabitHeatmap(habit("day"), [], today);
    expect(cells).toHaveLength(84);
    expect(cells[0]).toEqual({ date: "2026-09-14", value: 0, level: "none" });
    expect(cells[80].date).toBe(today);
    expect(cells.slice(81).map((c) => c.level)).toEqual([
      "blank",
      "blank",
      "blank",
    ]);
  });

  it("hôm nay là Chủ nhật hoặc thứ Hai thì tuần cuối đầy hoặc có một ô", () => {
    const sunday = buildHabitHeatmap(habit("day"), [], "2026-11-29");
    expect(sunday[83].date).toBe("2026-11-29");
    const monday = buildHabitHeatmap(habit("day"), [], "2026-11-30");
    expect(monday[77].date).toBe("2026-11-30");
    expect(monday.filter((c) => c.level === "blank")).toHaveLength(6);
  });

  it("Kỳ ngày có ba mức; bỏ Bản ghi trước khoảng và sau hôm nay", () => {
    const cells = buildHabitHeatmap(
      habit("day"),
      [
        { date: "2026-09-13", value: 8 },
        { date: "2026-12-01", value: 3 },
        { date: "2026-12-02", value: 5 },
        { date: "2026-12-02", value: 3 },
        { date: "2026-12-04", value: 8 },
      ],
      today,
    );
    expect(at(cells, "2026-12-01")?.level).toBe("partial");
    expect(at(cells, "2026-12-02")).toMatchObject({ value: 8, level: "full" });
    expect(cells.filter((c) => c.value > 0)).toHaveLength(2);
  });

  it("Kỳ tuần, tháng, năm và Kiểu đánh dấu chỉ có hai mức", () => {
    const logs = [{ date: "2026-12-01", value: 1 }];
    for (const h of [
      habit("week"),
      habit("month"),
      habit("year"),
      habit("day", "check", 1),
    ]) {
      expect(at(buildHabitHeatmap(h, logs, today), "2026-12-01")?.level).toBe(
        "full",
      );
    }
  });

  it("chỉ Kỳ ngày không phải đánh dấu mới có ba mức", () => {
    expect(build(habit("day"), [], today).daily).toBe(true);
    expect(build(habit("day", "check", 1), [], today).daily).toBe(false);
    expect(build(habit("week"), [], today).daily).toBe(false);
  });

  it("đi qua biên đổi năm không thiếu, không lặp ngày", () => {
    const dates = buildHabitHeatmap(habit("day"), [], "2027-01-10").map(
      (c) => c.date,
    );
    expect(new Set(dates).size).toBe(84);
    expect(dates).toContain("2026-12-31");
    expect(dates).toContain("2027-01-01");
  });

  it("gần ngày nhỏ nhất thì để trống ô ngoài khoảng, không lặp ngày", () => {
    const cells = buildHabitHeatmap(habit("day"), [], "2000-01-02");
    const dates = cells.filter((c) => c.date).map((c) => c.date);
    expect(dates).toEqual(["2000-01-01", "2000-01-02"]);
  });

  it("hôm nay theo múi giờ người dùng", () => {
    const now = new Date("2026-11-29T17:30:00Z");
    const last = (tz: string) =>
      buildHabitHeatmap(habit("day"), [], toLocalDate(now, tz))
        .filter((c) => c.date)
        .at(-1)?.date;
    expect(last("UTC")).toBe("2026-11-29");
    expect(last("Asia/Ho_Chi_Minh")).toBe("2026-11-30");
  });
});

describe("mô tả một ngày", () => {
  const day = (value: number, level: "none" | "partial" | "full") => ({
    date: "2026-12-03",
    value,
    level,
  });

  it("Kỳ ngày ghi thêm đạt hay chưa; ngày trống ghi Chưa ghi", () => {
    expect(describeHeatmapDay(habit("day"), day(3, "partial"))).toBe(
      "Thứ Năm, 03/12 · 3 ly · Chưa đạt",
    );
    expect(describeHeatmapDay(habit("day"), day(8, "full"))).toBe(
      "Thứ Năm, 03/12 · 8 ly · Đã đạt",
    );
    expect(describeHeatmapDay(habit("day"), day(0, "none"))).toBe(
      "Thứ Năm, 03/12 · Chưa ghi",
    );
  });

  it("Kỳ khác chỉ ghi số lượng; thời lượng đọc theo giờ phút; đánh dấu ghi Đã làm", () => {
    expect(
      describeHeatmapDay(habit("week", "duration", 600), day(90, "full")),
    ).toBe("Thứ Năm, 03/12 · 1 giờ 30 phút");
    expect(describeHeatmapDay(habit("day", "check", 1), day(1, "full"))).toBe(
      "Thứ Năm, 03/12 · Đã làm",
    );
  });
});
