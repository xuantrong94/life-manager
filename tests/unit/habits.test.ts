import { describe, expect, it } from "vitest";
import {
  describeHabitTarget,
  HABIT_ICONS,
  readHabitTarget,
  readingLibraryHref,
  splitDurationMinutes,
  validateHabitTarget,
} from "@/features/habits/logic";
import { habitSchema, updateHabitSchema } from "@/features/habits/schema";

const base = {
  name: "  Uống   nước ",
  kind: "count",
  period: "day",
  targetValue: 8,
  unit: " ly ",
  icon: "droplet",
  color: "blue",
};

describe("validateHabitTarget", () => {
  it("chỉ nhận số nguyên dương", () => {
    for (const bad of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(validateHabitTarget("count", "day", bad)).not.toBeNull();
    }
    expect(validateHabitTarget("count", "day", 1)).toBeNull();
  });

  it.each([
    ["check", "day", 1],
    ["check", "week", 7],
    ["check", "month", 31],
    ["check", "year", 366],
    ["duration", "day", 1440],
    ["duration", "week", 10080],
    ["duration", "month", 44640],
    ["duration", "year", 527040],
    ["count", "day", 1_000_000],
    ["progress", "year", 1_000_000],
  ] as const)("%s/%s nhận tối đa %i", (kind, period, max) => {
    expect(validateHabitTarget(kind, period, max)).toBeNull();
    expect(validateHabitTarget(kind, period, max + 1)).not.toBeNull();
  });

  it("câu báo lỗi nêu Kỳ và giới hạn", () => {
    expect(validateHabitTarget("check", "week", 10)).toBe(
      "Kỳ tuần tối đa 7 lần.",
    );
    expect(validateHabitTarget("duration", "day", 1441)).toBe(
      "Kỳ ngày tối đa 24 giờ.",
    );
  });
});

describe("describeHabitTarget", () => {
  const d = (
    kind: "check" | "duration" | "count" | "progress",
    period: "day" | "week" | "month" | "year",
    targetValue: number,
    unit: string,
  ) => describeHabitTarget({ kind, period, targetValue, unit });

  it("ghép mục tiêu, đơn vị và Kỳ", () => {
    expect(d("count", "day", 8, "ly")).toBe("8 ly mỗi ngày");
    expect(d("check", "week", 3, "lần")).toBe("3 lần mỗi tuần");
    expect(d("progress", "year", 24, "cuốn")).toBe("24 cuốn mỗi năm");
    expect(d("count", "month", 1_000_000, "bước")).toBe(
      "1.000.000 bước mỗi tháng",
    );
  });

  it("thời lượng đổi phút sang giờ và phút", () => {
    expect(d("duration", "week", 600, "phút")).toBe("10 giờ mỗi tuần");
    expect(d("duration", "day", 90, "phút")).toBe("1 giờ 30 phút mỗi ngày");
    expect(d("duration", "day", 45, "phút")).toBe("45 phút mỗi ngày");
  });
});

describe("habitSchema", () => {
  it("chuẩn hóa tên và đơn vị", () => {
    const r = habitSchema.parse(base);
    expect(r.name).toBe("Uống nước");
    expect(r.unit).toBe("ly");
  });

  it("check và duration dùng đơn vị cố định, bỏ qua đơn vị gửi lên", () => {
    expect(
      habitSchema.parse({ ...base, kind: "check", targetValue: 1 }).unit,
    ).toBe("lần");
    expect(habitSchema.parse({ ...base, kind: "duration" }).unit).toBe("phút");
  });

  it.each([
    [{ name: "   " }, "name"],
    [{ name: "a".repeat(41) }, "name"],
    [{ unit: "" }, "unit"],
    [{ unit: "a".repeat(21) }, "unit"],
    [{ targetValue: 0 }, "targetValue"],
    [{ targetValue: "8" }, "targetValue"],
    [{ kind: "x" }, "kind"],
    [{ period: "x" }, "period"],
    [{ icon: "utensils" }, "icon"],
    [{ color: "red" }, "color"],
  ])("từ chối %j", (patch, field) => {
    const r = habitSchema.safeParse({ ...base, ...patch });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toContain(field);
  });

  it("nhận tên đúng 40 ký tự và đủ 8 biểu tượng", () => {
    expect(
      habitSchema.safeParse({ ...base, name: "a".repeat(40) }).success,
    ).toBe(true);
    expect(HABIT_ICONS).toHaveLength(8);
    for (const icon of HABIT_ICONS) {
      expect(habitSchema.safeParse({ ...base, icon }).success).toBe(true);
    }
  });

  it("sửa phải có id hợp lệ và vẫn kiểm mục tiêu", () => {
    expect(updateHabitSchema.safeParse({ ...base, id: "x" }).success).toBe(
      false,
    );
    const id = "3f2b8f0a-6c1e-4d8e-9a55-2f1f0c9b7a11";
    expect(updateHabitSchema.safeParse({ ...base, id }).success).toBe(true);
    expect(
      updateHabitSchema.safeParse({
        ...base,
        id,
        kind: "check",
        period: "week",
        targetValue: 8,
      }).success,
    ).toBe(false);
  });
});

describe("readHabitTarget (ô nhập sang giá trị lưu)", () => {
  const read = (patch: Partial<Parameters<typeof readHabitTarget>[0]>) =>
    readHabitTarget({
      kind: "count",
      period: "week",
      target: "",
      hours: "",
      minutes: "",
      ...patch,
    });
  const digitsOnly = "Chỉ nhập chữ số.";

  it("thời lượng: giờ và phút đổi sang tổng phút, ô trống là 0", () => {
    expect(read({ kind: "duration", hours: "1", minutes: "30" })).toEqual({
      targetValue: 90,
      errors: {},
    });
    expect(read({ kind: "duration", hours: "10" }).targetValue).toBe(600);
    expect(read({ kind: "duration", minutes: "45" }).targetValue).toBe(45);
  });

  it("thời lượng: phút quá 59 hoặc chữ không phải số báo đúng ô", () => {
    expect(read({ kind: "duration", minutes: "60" }).errors).toEqual({
      minutes: "Số phút từ 0 đến 59.",
    });
    expect(
      read({ kind: "duration", hours: "1.5", minutes: "30" }).errors,
    ).toEqual({ targetValue: digitsOnly });
    expect(read({ kind: "duration" }).errors.targetValue).toBeDefined();
  });

  it("không hiểu 1.5 hay 1.000 thành số khác", () => {
    for (const kind of ["check", "count", "progress"] as const) {
      for (const target of ["1.5", "1.000", "-2", "2 lần"]) {
        expect(read({ kind, target }).errors).toEqual({
          targetValue: digitsOnly,
        });
      }
    }
  });

  it("check theo ngày luôn là 1, bỏ qua chữ đang ẩn", () => {
    expect(read({ kind: "check", period: "day", target: "3" })).toEqual({
      targetValue: 1,
      errors: {},
    });
  });

  it("kèm lỗi giới hạn theo Kỳ", () => {
    expect(read({ kind: "check", target: "10" }).errors).toEqual({
      targetValue: "Kỳ tuần tối đa 7 lần.",
    });
  });

  it("tách phút đã lưu về hai ô", () => {
    expect(splitDurationMinutes(90)).toEqual({ hours: "1", minutes: "30" });
    expect(splitDurationMinutes(600)).toEqual({ hours: "10", minutes: "0" });
  });
});

describe("chuẩn hóa chữ và sửa", () => {
  const id = "3f2b8f0a-6c1e-4d8e-9a55-2f1f0c9b7a11";

  it("hai cách mã hóa Unicode của cùng một tên cho cùng kết quả", () => {
    const decomposed = "Uống nước".normalize("NFD");
    expect(decomposed).not.toBe("Uống nước");
    const r = habitSchema.parse({
      ...base,
      name: decomposed,
      unit: decomposed,
    });
    expect(r.name).toBe("Uống nước");
    expect(r.unit).toBe("Uống nước");
  });

  it("khi sửa, check và duration vẫn dùng đơn vị cố định", () => {
    const of = (kind: string) =>
      updateHabitSchema.parse({
        ...base,
        id,
        kind,
        period: "week",
        targetValue: 3,
        unit: "gì đó",
      }).unit;
    expect(of("check")).toBe("lần");
    expect(of("duration")).toBe("phút");
  });
});

describe("readingLibraryHref", () => {
  it("chọn thói quen mẫu Đọc sách đầu tiên, không có thì về /habits", () => {
    expect(readingLibraryHref([])).toBe("/habits");
    expect(
      readingLibraryHref([
        { id: "h1", preset: "custom" },
        { id: "h2", preset: "study" },
      ]),
    ).toBe("/habits");
    expect(
      readingLibraryHref([
        { id: "h1", preset: "study" },
        { id: "r1", preset: "reading" },
        { id: "r2", preset: "reading" },
      ]),
    ).toBe("/habits/r1");
  });
});
