import { describe, expect, it } from "vitest";
import {
  inCatchUpWindow,
  isQuietNow,
  minutesOfDay,
  normalizeOption,
  planEventReminders,
  planHabitDigest,
  planTodoDigest,
} from "./logic";

// 2026-12-10 08:00 giờ Việt Nam = 01:00 UTC
const at = (hm: string) => new Date(`2026-12-10T${hm}:00+07:00`);

describe("minutesOfDay", () => {
  it("tính theo múi giờ Việt Nam, không theo UTC", () => {
    expect(minutesOfDay(new Date("2026-12-10T01:00:00Z"))).toBe(8 * 60);
  });
});

describe("isQuietNow", () => {
  const quiet = { start: "22:00", end: "06:30" };
  it("qua nửa đêm", () => {
    expect(isQuietNow(at("23:00"), quiet)).toBe(true);
    expect(isQuietNow(at("02:00"), quiet)).toBe(true);
    expect(isQuietNow(at("06:29"), quiet)).toBe(true);
    expect(isQuietNow(at("06:30"), quiet)).toBe(false);
    expect(isQuietNow(at("12:00"), quiet)).toBe(false);
  });
  it("không có giờ yên lặng hoặc hai mốc bằng nhau", () => {
    expect(isQuietNow(at("23:00"), null)).toBe(false);
    expect(isQuietNow(at("23:00"), { start: "22:00", end: "22:00" })).toBe(false);
  });
  it("trong cùng một ngày", () => {
    expect(isQuietNow(at("13:00"), { start: "12:00", end: "14:00" })).toBe(true);
  });
});

describe("inCatchUpWindow", () => {
  it("gửi bù tối đa 30 phút", () => {
    expect(inCatchUpWindow(479, 480)).toBe(false);
    expect(inCatchUpWindow(480, 480)).toBe(true);
    expect(inCatchUpWindow(509, 480)).toBe(true);
    expect(inCatchUpWindow(510, 480)).toBe(false);
  });
});

describe("normalizeOption", () => {
  it("giá trị lạ về mặc định", () => {
    expect(normalizeOption("event_upcoming", 7)).toBe(15);
    expect(normalizeOption("event_upcoming", 30)).toBe(30);
    expect(normalizeOption("todo_due", "09:13")).toBe("08:00");
  });
});

describe("planEventReminders", () => {
  const ev = {
    id: "e1",
    title: "Họp nhóm",
    startTime: "14:30",
    allDay: false,
    occurrenceStart: "2026-12-10",
  };
  it("nhắc đúng mốc trước giờ bắt đầu", () => {
    const r = planEventReminders([ev], at("14:15"), 15);
    expect(r).toHaveLength(1);
    expect(r[0].slot).toBe("2026-12-10T14:30");
    expect(r[0].text).toContain("Họp nhóm");
    expect(r[0].text).toContain("15 phút");
  });
  it("chưa tới mốc thì không nhắc", () => {
    expect(planEventReminders([ev], at("14:00"), 15)).toHaveLength(0);
  });
  it("trễ trong 30 phút vẫn gửi bù nhưng không sau giờ bắt đầu", () => {
    expect(planEventReminders([ev], at("14:25"), 15)).toHaveLength(1);
    expect(planEventReminders([ev], at("14:30"), 15)).toHaveLength(0);
  });
  it("bỏ Sự kiện cả ngày, không giờ hoặc ngày khác", () => {
    expect(planEventReminders([{ ...ev, allDay: true }], at("14:15"), 15)).toHaveLength(0);
    expect(planEventReminders([{ ...ev, startTime: null }], at("14:15"), 15)).toHaveLength(0);
    expect(planEventReminders([{ ...ev, occurrenceStart: "2026-12-11" }], at("14:15"), 15)).toHaveLength(0);
  });
});

describe("planTodoDigest", () => {
  it("một tin mỗi ngày tại giờ chọn, có phần quá hạn", () => {
    const r = planTodoDigest(["Mua sữa"], ["Nộp thuế"], at("08:05"), "08:00");
    expect(r).toHaveLength(1);
    expect(r[0].slot).toBe("2026-12-10");
    expect(r[0].text).toContain("Mua sữa");
    expect(r[0].text).toContain("Nộp thuế");
  });
  it("không có việc hoặc ngoài cửa sổ thì không gửi", () => {
    expect(planTodoDigest([], [], at("08:05"), "08:00")).toHaveLength(0);
    expect(planTodoDigest(["a"], [], at("09:00"), "08:00")).toHaveLength(0);
  });
  it("rút gọn khi quá dài", () => {
    const many = Array.from({ length: 12 }, (_, i) => `Việc ${i}`);
    const r = planTodoDigest(many, [], at("08:00"), "08:00");
    expect(r[0].text).toContain("và 4 mục nữa");
  });
});

describe("planHabitDigest", () => {
  it("chỉ gửi khi còn Thói quen chưa làm", () => {
    expect(planHabitDigest([], at("21:00"), "21:00")).toHaveLength(0);
    const r = planHabitDigest(["Đọc sách"], at("21:10"), "21:00");
    expect(r[0].type).toBe("habit_pending");
    expect(r[0].text).toContain("Đọc sách");
  });
});
