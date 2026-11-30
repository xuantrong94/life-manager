import { describe, expect, it } from "vitest";
import {
  groupHabitItems,
  HABIT_STUDY_PRESET,
  type HabitItem,
  isHabitItemOverdue,
} from "@/features/habits/logic";
import {
  habitItemSchema,
  habitItemStatusSchema,
  habitSchema,
} from "@/features/habits/schema";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

const item = (
  id: string,
  dueDate: string | null,
  status: HabitItem["status"] = "todo",
): HabitItem => ({ id, habitId: "h", title: id, status, dueDate });

describe("Mẫu Học tập", () => {
  const input = { ...HABIT_STUDY_PRESET, name: "Học tập", unit: "" };

  it("là Kiểu thời lượng, Kỳ tuần, 10 giờ", () => {
    expect(habitSchema.parse(input)).toMatchObject({
      preset: "study",
      kind: "duration",
      period: "week",
      targetValue: 600,
      unit: "phút",
    });
  });

  it("từ chối Kiểu khác; không truyền mẫu thì là tự tạo", () => {
    const res = habitSchema.safeParse({ ...input, kind: "count", unit: "lần" });
    expect(res.error?.issues[0].message).toBe(t("habits.errors.studyKind"));
    const plain = { ...input, preset: undefined };
    expect(habitSchema.parse(plain).preset).toBe("custom");
    expect(habitSchema.safeParse({ ...input, preset: "reading" }).success).toBe(
      false,
    );
  });
});

describe("quá hạn", () => {
  it("chỉ khi chưa xong và hạn trước hôm nay", () => {
    const today = "2026-12-01";
    expect(isHabitItemOverdue(item("a", "2026-11-30"), today)).toBe(true);
    expect(isHabitItemOverdue(item("a", "2026-11-30", "doing"), today)).toBe(
      true,
    );
    expect(isHabitItemOverdue(item("a", today), today)).toBe(false);
    expect(isHabitItemOverdue(item("a", null), today)).toBe(false);
    expect(isHabitItemOverdue(item("a", "2026-11-30", "done"), today)).toBe(
      false,
    );
  });

  it("đổi ngày theo múi giờ người dùng", () => {
    const due = item("a", "2026-11-30");
    // 16:59 và 17:00 UTC là hai ngày khác nhau ở Asia/Ho_Chi_Minh.
    const before = toLocalDate(new Date("2026-11-30T16:59:00Z"));
    const after = toLocalDate(new Date("2026-11-30T17:00:00Z"));
    expect(isHabitItemOverdue(due, before)).toBe(false);
    expect(isHabitItemOverdue(due, after)).toBe(true);
  });
});

describe("sắp xếp và chia nhóm", () => {
  it("hạn gần trước, không hạn sau, cùng hạn giữ thứ tự tạo, xong gom riêng", () => {
    const items = [
      item("không hạn", null),
      item("xong muộn", "2026-12-09", "done"),
      item("sau", "2026-12-05", "doing"),
      item("trước 1", "2026-12-01"),
      item("xong sớm", "2026-11-01", "done"),
      item("trước 2", "2026-12-01"),
    ];
    const { open, done } = groupHabitItems(items);
    expect(open.map((i) => i.id)).toEqual([
      "trước 1",
      "trước 2",
      "sau",
      "không hạn",
    ]);
    expect(done.map((i) => i.id)).toEqual(["xong sớm", "xong muộn"]);
    expect(items[0].id).toBe("không hạn");
  });
});

describe("Zod Bài tập", () => {
  const base = {
    habitId: "6f1c2c1e-2f43-4a4e-9d0f-0a5f1b8e7c11",
    title: "  Bài   đọc  ",
    dueDate: "",
    status: "todo",
  };

  it("chuẩn hóa tên, hạn trống là null, hạn đã qua vẫn nhận", () => {
    expect(habitItemSchema.parse(base)).toMatchObject({
      title: "Bài đọc",
      dueDate: null,
    });
    expect(
      habitItemSchema.parse({ ...base, dueDate: "2000-01-01" }).dueDate,
    ).toBe("2000-01-01");
  });

  it("giới hạn tên 1..120", () => {
    const ok = (title: string) =>
      habitItemSchema.safeParse({ ...base, title }).success;
    expect(ok("   ")).toBe(false);
    expect(ok("a".repeat(120))).toBe(true);
    expect(ok("a".repeat(121))).toBe(false);
  });

  it("từ chối hạn sai và trạng thái lạ", () => {
    for (const dueDate of ["2026-02-30", "1999-12-31", "2101-01-01", "mai"]) {
      expect(habitItemSchema.safeParse({ ...base, dueDate }).success).toBe(
        false,
      );
    }
    expect(
      habitItemStatusSchema.safeParse({ id: base.habitId, status: "late" })
        .success,
    ).toBe(false);
  });
});
