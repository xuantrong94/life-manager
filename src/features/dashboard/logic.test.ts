import { describe, expect, it } from "vitest";
import {
  calendarDots,
  DASHBOARD_TODO_LIMIT,
  formatGreeting,
  greetingForHour,
  limitTodos,
  localHour,
} from "./logic";

describe("dashboard/logic — lời chào theo giờ và múi giờ", () => {
  it("phân đúng 5 mốc giờ và mọi điểm biên", () => {
    // Khuya: 0..4 và 22..23
    expect(greetingForHour(0)).toBe("lateNight");
    expect(greetingForHour(4)).toBe("lateNight");
    expect(greetingForHour(22)).toBe("lateNight");
    expect(greetingForHour(23)).toBe("lateNight");

    // Sáng: 5..10
    expect(greetingForHour(5)).toBe("morning");
    expect(greetingForHour(10)).toBe("morning");

    // Trưa: 11..13
    expect(greetingForHour(11)).toBe("noon");
    expect(greetingForHour(13)).toBe("noon");

    // Chiều: 14..17
    expect(greetingForHour(14)).toBe("afternoon");
    expect(greetingForHour(17)).toBe("afternoon");

    // Tối: 18..21
    expect(greetingForHour(18)).toBe("evening");
    expect(greetingForHour(21)).toBe("evening");
  });

  it("chuẩn hóa giờ ngoài khoảng 0..23", () => {
    expect(greetingForHour(24)).toBe("lateNight");
    expect(greetingForHour(29)).toBe("morning");
    expect(greetingForHour(-1)).toBe("lateNight");
  });

  it("ghép lời chào kèm tên và bỏ khoảng trắng thừa", () => {
    expect(formatGreeting("Lan", 8)).toBe("Chào buổi sáng, Lan");
    expect(formatGreeting("  Minh  ", 12)).toBe("Chào buổi trưa, Minh");
    expect(formatGreeting("An", 15)).toBe("Chào buổi chiều, An");
    expect(formatGreeting("Hà", 19)).toBe("Chào buổi tối, Hà");
    expect(formatGreeting("Nam", 23)).toBe("Chào buổi khuya, Nam");
    expect(formatGreeting("   ", 8)).toBe("Chào buổi sáng");
  });

  it("tính giờ theo múi giờ người dùng độc lập với múi giờ máy chủ", () => {
    // 2026-11-22T01:30:00Z = 08:30 tại Asia/Ho_Chi_Minh (+7), 01:30 tại UTC
    const utcMoment = new Date("2026-11-22T01:30:00Z");
    expect(localHour(utcMoment, "Asia/Ho_Chi_Minh")).toBe(8);
    expect(localHour(utcMoment, "UTC")).toBe(1);
    expect(greetingForHour(localHour(utcMoment, "Asia/Ho_Chi_Minh"))).toBe("morning");
    expect(greetingForHour(localHour(utcMoment, "UTC"))).toBe("lateNight");
  });

  it("limitTodos cắt tối đa 8 Việc mặc định và trả đúng số còn lại", () => {
    expect(DASHBOARD_TODO_LIMIT).toBe(8);
    expect(limitTodos([])).toEqual({ visible: [], remaining: 0 });
    expect(limitTodos([1, 2, 3])).toEqual({ visible: [1, 2, 3], remaining: 0 });
    const eight = Array.from({ length: 8 }, (_, i) => i + 1);
    expect(limitTodos(eight)).toEqual({ visible: eight, remaining: 0 });
    const twelve = Array.from({ length: 12 }, (_, i) => i + 1);
    expect(limitTodos(twelve)).toEqual({
      visible: [1, 2, 3, 4, 5, 6, 7, 8],
      remaining: 4,
    });
    expect(limitTodos(twelve, 3)).toEqual({
      visible: [1, 2, 3],
      remaining: 9,
    });
  });

  it("calendarDots gom Mục lịch theo ngày, khử trùng loại và giữ thứ tự ổn định", () => {
    expect(calendarDots([])).toEqual({});
    expect(
      calendarDots([
        { date: "2026-12-02", source: "finance" },
        { date: "2026-12-02", source: "calendar" },
        { date: "2026-12-02", source: "calendar" },
        { date: "2026-12-05", source: "finance" },
      ]),
    ).toEqual({
      "2026-12-02": ["calendar", "finance"],
      "2026-12-05": ["finance"],
    });
  });
});
