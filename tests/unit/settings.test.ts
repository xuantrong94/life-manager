import { describe, expect, it } from "vitest";
import { THEME_COOKIE } from "@/features/settings/constants";
import { initialLetter, normalizeTheme } from "@/features/settings/logic";
import { profileSchema, themeSchema } from "@/features/settings/schema";

describe("settings logic", () => {
  it("normalizeTheme chuẩn hóa giá trị hợp lệ và đưa giá trị lạ về system", () => {
    expect(THEME_COOKIE).toBe("lm-theme");
    expect(normalizeTheme("light")).toBe("light");
    expect(normalizeTheme("dark")).toBe("dark");
    expect(normalizeTheme("system")).toBe("system");
    expect(normalizeTheme("auto")).toBe("system");
    expect(normalizeTheme(null)).toBe("system");
    expect(normalizeTheme(undefined)).toBe("system");
    expect(normalizeTheme(123)).toBe("system");
  });

  it("initialLetter lấy chữ cái đầu in hoa tiếng Việt, rỗng trả về '?'", () => {
    expect(initialLetter("Trọng Nguyễn")).toBe("T");
    expect(initialLetter("  đỗ an  ")).toBe("Đ");
    expect(initialLetter("an nhiên")).toBe("A");
    expect(initialLetter("")).toBe("?");
    expect(initialLetter("   ")).toBe("?");
    expect(initialLetter(null)).toBe("?");
    expect(initialLetter(undefined)).toBe("?");
  });
});

describe("settings schema (Zod)", () => {
  it("profileSchema trim và kiểm độ dài 1..80 ký tự", () => {
    expect(profileSchema.safeParse({ name: "  Trọng Nguyễn  " })).toEqual({
      success: true,
      data: { name: "Trọng Nguyễn" },
    });
    expect(profileSchema.safeParse({ name: "A".repeat(80) }).success).toBe(true);
    expect(profileSchema.safeParse({ name: "" }).success).toBe(false);
    expect(profileSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(profileSchema.safeParse({ name: "A".repeat(81) }).success).toBe(false);
  });

  it("themeSchema chỉ chấp nhận light, dark, system", () => {
    expect(themeSchema.safeParse("light").success).toBe(true);
    expect(themeSchema.safeParse("dark").success).toBe(true);
    expect(themeSchema.safeParse("system").success).toBe(true);
    expect(themeSchema.safeParse("solarized").success).toBe(false);
    expect(themeSchema.safeParse("").success).toBe(false);
    expect(themeSchema.safeParse(null).success).toBe(false);
  });
});
