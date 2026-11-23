import { describe, expect, it } from "vitest";
import { isPublicPath, safeNext } from "@/features/auth/logic";
import { loginSchema, registerSchema } from "@/features/auth/schema";

describe("safeNext", () => {
  it("giữ đường dẫn nội bộ", () => {
    expect(safeNext("/todo?x=1")).toBe("/todo?x=1");
  });
  it("chặn open redirect", () => {
    expect(safeNext("//evil.com")).toBe("/");
    expect(safeNext("https://evil.com")).toBe("/");
    expect(safeNext("/\\evil.com")).toBe("/");
    expect(safeNext(null)).toBe("/");
  });
});

describe("isPublicPath", () => {
  it("chỉ login/register là công khai", () => {
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/register")).toBe(true);
    expect(isPublicPath("/todo")).toBe(false);
  });
});

describe("schema", () => {
  it("đăng ký: email hợp lệ, mật khẩu ≥ 8, chuẩn hóa email", () => {
    const ok = registerSchema.safeParse({
      name: " An ",
      email: " A@B.com ",
      password: "12345678",
    });
    expect(ok.success && ok.data).toMatchObject({
      name: "An",
      email: "a@b.com",
    });
    expect(
      registerSchema.safeParse({
        name: "An",
        email: "a@b.com",
        password: "1234567",
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        name: "An",
        email: "sai",
        password: "12345678",
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        name: "",
        email: "a@b.com",
        password: "12345678",
      }).success,
    ).toBe(false);
  });
  it("đăng nhập: cần email và mật khẩu", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "x" }).success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "" }).success,
    ).toBe(false);
  });
});
