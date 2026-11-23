import { describe, expect, it } from "vitest";
import { isPublicPath, safeNext, toFieldErrors } from "@/features/auth/logic";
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

const ok = {
  name: "An Nhiên",
  email: "an@example.com",
  password: "12345678",
  confirmPassword: "12345678",
};

describe("registerSchema", () => {
  it("chuẩn hóa tên và email (hoa/thường, khoảng trắng)", () => {
    const r = registerSchema.safeParse({
      ...ok,
      name: " An ",
      email: " A@B.com ",
    });
    expect(r.success && r.data).toMatchObject({ name: "An", email: "a@b.com" });
  });
  it("mật khẩu tối thiểu 8 và tối đa 128, không cắt, cho phép dấu cách", () => {
    const bad = (password: string) =>
      registerSchema.safeParse({ ...ok, password, confirmPassword: password });
    expect(bad("1234567").success).toBe(false);
    expect(bad("a".repeat(128)).success).toBe(true);
    expect(bad("a".repeat(129)).success).toBe(false);
    const spaced = bad("  mat khau co dau cach  ");
    expect(spaced.success && spaced.data.password).toBe(
      "  mat khau co dau cach  ",
    );
  });
  it("nhập lại mật khẩu phải khớp", () => {
    const r = registerSchema.safeParse({ ...ok, confirmPassword: "khac1234" });
    expect(r.success).toBe(false);
    if (!r.success)
      expect(toFieldErrors(r.error).confirmPassword).toBe(
        "Mật khẩu nhập lại chưa khớp. Bạn gõ lại giúp mình nhé.",
      );
  });
  it("tên toàn dấu cách và tên quá dài bị từ chối", () => {
    const blank = registerSchema.safeParse({ ...ok, name: "   " });
    expect(blank.success).toBe(false);
    if (!blank.success)
      expect(toFieldErrors(blank.error).name).toContain("tên hiển thị");
    expect(
      registerSchema.safeParse({ ...ok, name: "a".repeat(81) }).success,
    ).toBe(false);
  });
  it("email sai định dạng báo bằng chữ tiếng Việt, mỗi trường một lỗi", () => {
    const r = registerSchema.safeParse({
      ...ok,
      email: "an@example",
      password: "123",
      confirmPassword: "123",
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const e = toFieldErrors(r.error);
      expect(e.email).toBe("Email chưa đúng định dạng, ví dụ ten@email.com.");
      expect(e.password).toBe("Mật khẩu cần từ 8 ký tự.");
      expect(Object.keys(e).sort()).toEqual(["email", "password"]);
    }
  });
});

describe("loginSchema", () => {
  it("cần email hợp lệ và mật khẩu", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "x" }).success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "" }).success,
    ).toBe(false);
    expect(loginSchema.safeParse({ email: "sai", password: "x" }).success).toBe(
      false,
    );
  });
});
