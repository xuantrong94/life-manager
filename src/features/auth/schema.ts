import { z } from "zod";

// Thông điệp lỗi là khóa của vi.ts (AD-8); logic.ts đổi khóa thành chữ.
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("auth.errors.emailInvalid"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "auth.errors.passwordRequired"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "auth.errors.nameRequired")
      .max(80, "auth.errors.nameTooLong"),
    email,
    password: z
      .string()
      .min(8, "auth.errors.passwordShort")
      .max(128, "auth.errors.passwordLong"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "auth.errors.confirmMismatch",
  });
