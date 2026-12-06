import { describe, expect, it } from "vitest";
import { nextEventOccurrenceDate, type EventRecord } from "@/features/calendar/logic";
import { nextTodoOccurrenceDate } from "@/features/todo/logic";
import { findSearchMatch, toSearchKey } from "@/lib/search-key";

describe("findSearchMatch", () => {
  it("khớp không dấu và trả đúng chữ gốc có dấu", () => {
    expect(findSearchMatch("Thực đơn đãi Phở bò", "pho")).toEqual({
      before: "Thực đơn đãi ",
      match: "Phở",
      after: " bò",
    });
    expect(findSearchMatch("Đặt bàn", "dat ban")?.match).toBe("Đặt bàn");
  });

  it("nhận chuỗi tổ hợp rời (NFD) và gộp khoảng trắng, xuống dòng", () => {
    const text = "Nấu\n\n  phở".normalize("NFD");
    expect(findSearchMatch(text, "au pho")).toEqual({
      before: "N",
      match: "ấu phở",
      after: "",
    });
  });

  it("rút đoạn trích quanh chỗ khớp", () => {
    const found = findSearchMatch(`${"a ".repeat(50)}phở${" b".repeat(80)}`, "pho", 10);
    expect(found?.before.startsWith("…")).toBe(true);
    expect(found?.before.length).toBeLessThanOrEqual(11);
    expect(found?.after.endsWith("…")).toBe(true);
    expect(found?.match).toBe("phở");
  });

  it("không khớp hoặc từ khóa rỗng trả null; đồng nhất với toSearchKey", () => {
    expect(findSearchMatch("bún chả", "pho")).toBeNull();
    expect(findSearchMatch("bún chả", "   ")).toBeNull();
    expect(toSearchKey("Bún Chả")).toContain("bun cha");
  });
});

describe("nextTodoOccurrenceDate", () => {
  // 2026-12-06 là Chủ nhật.
  const today = "2026-12-06";
  it("Việc không lặp dùng hạn", () => {
    expect(nextTodoOccurrenceDate({ dueDate: "2026-01-02" }, today)).toBe("2026-01-02");
  });
  it("lặp: lần sắp tới, chuỗi chưa bắt đầu và chuỗi đã hết", () => {
    expect(nextTodoOccurrenceDate({ dueDate: "2026-01-01", repeat: "daily" }, today)).toBe(today);
    expect(
      nextTodoOccurrenceDate({ dueDate: "2026-01-01", repeat: "weekly", repeatDays: [3] }, today),
    ).toBe("2026-12-09");
    expect(nextTodoOccurrenceDate({ dueDate: "2027-02-01", repeat: "daily" }, today)).toBe("2027-02-01");
    expect(
      nextTodoOccurrenceDate(
        { dueDate: "2026-01-01", repeat: "weekly", repeatDays: [1], repeatUntil: "2026-03-05" },
        today,
      ),
    ).toBe("2026-03-02");
  });
});

describe("nextEventOccurrenceDate", () => {
  const today = "2026-12-06";
  const base: EventRecord = {
    id: "e",
    title: "Họp",
    startDate: "2025-01-15",
    endDate: "2025-01-15",
    startTime: null,
    endTime: null,
    allDay: true,
    color: "green",
    note: null,
    repeat: null,
    repeatDays: null,
    repeatUntil: null,
    createdAt: new Date(0),
  };
  it("không lặp dùng ngày bắt đầu", () => {
    expect(nextEventOccurrenceDate(base, today)).toBe("2025-01-15");
  });
  it("lặp tháng, năm: lần sắp tới", () => {
    expect(nextEventOccurrenceDate({ ...base, repeat: "monthly" }, today)).toBe("2026-12-15");
    expect(nextEventOccurrenceDate({ ...base, repeat: "yearly" }, today)).toBe("2027-01-15");
  });
  it("chuỗi đã hết lấy lần cuối; chưa tới lấy ngày bắt đầu", () => {
    expect(
      nextEventOccurrenceDate({ ...base, repeat: "monthly", repeatUntil: "2025-04-20" }, today),
    ).toBe("2025-04-15");
    expect(
      nextEventOccurrenceDate(
        { ...base, startDate: "2031-05-05", endDate: "2031-05-05", repeat: "daily" },
        today,
      ),
    ).toBe("2031-05-05");
  });
});
