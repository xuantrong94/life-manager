import { describe, expect, it } from "vitest";
import { formatGreeting, greetingForHour, localHour } from "./logic";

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
});
