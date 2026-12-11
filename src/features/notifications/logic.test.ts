import { describe, expect, it } from "vitest";
import {
  deviceLabel,
  inCatchUpWindow,
  isQuietNow,
  minutesOfDay,
  normalizeOption,
  planEventReminders,
  planHabitDigest,
  planTodoDigest,
  planTodoReminders,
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

describe("deviceLabel", () => {
  it("nhận ra trình duyệt và hệ điều hành thường gặp", () => {
    expect(
      deviceLabel("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"),
    ).toBe("Safari trên iPhone");
    expect(
      deviceLabel("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"),
    ).toBe("Chrome trên Windows");
    expect(
      deviceLabel("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36"),
    ).toBe("Chrome trên Android");
  });
  it("không nhận ra thì nhãn mặc định", () => {
    expect(deviceLabel("")).toBe("Trình duyệt");
    expect(deviceLabel(null)).toBe("Trình duyệt");
  });
});

describe("tiêu đề và trang mở của thông báo đẩy", () => {
  it("mỗi loại có tiêu đề theo loại và trang liên quan", () => {
    const ev = planEventReminders(
      [{ id: "e", title: "Họp", startTime: "14:30", allDay: false, occurrenceStart: "2026-12-10" }],
      at("14:15"),
      15,
    )[0];
    expect(ev.title).toBe("Sự kiện sắp tới");
    expect(ev.url).toBe("/calendar");
    expect(planTodoDigest(["a"], [], at("08:00"), "08:00")[0].url).toBe("/todo");
    expect(planHabitDigest(["a"], at("21:00"), "21:00")[0].url).toBe("/habits");
  });
});

describe("planEventReminders — Đúng giờ (lead 0)", () => {
  const ev = {
    id: "e1",
    title: "Họp",
    startTime: "14:30",
    allDay: false,
    occurrenceStart: "2026-12-10",
  };
  it("không nhắc trước giờ, nhắc từ giờ bắt đầu trong cửa sổ bù", () => {
    expect(planEventReminders([ev], at("14:29"), 0)).toHaveLength(0);
    const r = planEventReminders([ev], at("14:30"), 0);
    expect(r).toHaveLength(1);
    expect(r[0].text).toContain("Đã đến giờ");
    expect(planEventReminders([ev], at("14:59"), 0)).toHaveLength(1);
    expect(planEventReminders([ev], at("15:00"), 0)).toHaveLength(0);
  });
});

describe("planTodoReminders", () => {
  const todo = (over: Partial<{ id: string; dueTime: string | null; done: boolean }> = {}) => ({
    id: "t1",
    title: "Gọi điện",
    dueTime: "16:00",
    done: false,
    ...over,
  });
  it("nhắc trước X phút, sourceId có ngày, nội dung có số phút còn lại", () => {
    const r = planTodoReminders([todo()], at("15:45"), 15);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({
      type: "todo_time",
      sourceId: "t1:2026-12-10",
      slot: "2026-12-10T16:00",
      url: "/todo",
    });
    expect(r[0].text).toBe("⏰ Gọi điện (16:00) còn 15 phút");
  });
  it("chưa tới mốc thì không nhắc; trễ trong cửa sổ bù vẫn nhắc; hết giờ thì bỏ", () => {
    expect(planTodoReminders([todo()], at("15:44"), 15)).toHaveLength(0);
    expect(planTodoReminders([todo()], at("15:58"), 15)).toHaveLength(1);
    expect(planTodoReminders([todo()], at("16:00"), 15)).toHaveLength(0);
  });
  it("đúng giờ (lead 0)", () => {
    expect(planTodoReminders([todo()], at("15:59"), 0)).toHaveLength(0);
    const r = planTodoReminders([todo()], at("16:05"), 0);
    expect(r[0].text).toBe("⏰ Gọi điện (16:00) đã đến giờ");
    expect(planTodoReminders([todo()], at("16:30"), 0)).toHaveLength(0);
  });
  it("bỏ Việc đã xong và Việc không có giờ", () => {
    expect(planTodoReminders([todo({ done: true })], at("15:50"), 15)).toHaveLength(0);
    expect(planTodoReminders([todo({ dueTime: null })], at("15:50"), 15)).toHaveLength(0);
  });
  it("chấp nhận giờ dạng HH:MM:SS và bỏ qua mốc nhắc trước nửa đêm", () => {
    expect(planTodoReminders([todo({ dueTime: "16:00:00" })], at("15:50"), 15)).toHaveLength(1);
    expect(planTodoReminders([todo({ dueTime: "00:05" })], at("00:00"), 15)).toHaveLength(0);
  });
});

describe("normalizeOption — todo_time", () => {
  it("nhận 0 (Đúng giờ), tùy chọn lạ về 15", () => {
    expect(normalizeOption("todo_time", 0)).toBe(0);
    expect(normalizeOption("event_upcoming", 0)).toBe(0);
    expect(normalizeOption("todo_time", 7)).toBe(15);
  });
});
