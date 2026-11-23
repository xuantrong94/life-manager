"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { safeNext, toFieldErrors } from "./logic";
import { loginSchema, registerSchema } from "./schema";

/** kind: validation (lỗi theo ô), credentials (đăng nhập sai), failed (đăng ký thất bại), network (lỗi kết nối). */
export type AuthFormState =
  | {
      kind: "validation" | "credentials" | "failed" | "network";
      fieldErrors?: Record<string, string>;
    }
  | undefined;

function field(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: field(formData, "email"),
    password: field(formData, "password"),
  });
  if (!parsed.success)
    return { kind: "validation", fieldErrors: toFieldErrors(parsed.error) };
  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (e) {
    // Sai email hay sai mật khẩu đều báo chung; lỗi khác (DB, mạng) báo lỗi kết nối.
    return { kind: e instanceof APIError ? "credentials" : "network" };
  }
  redirect(safeNext(field(formData, "next")));
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    password: field(formData, "password"),
    confirmPassword: field(formData, "confirmPassword"),
  });
  if (!parsed.success)
    return { kind: "validation", fieldErrors: toFieldErrors(parsed.error) };
  const { name, email, password } = parsed.data;
  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
      headers: await headers(),
    });
  } catch (e) {
    // Email trùng và mọi lỗi từ Better Auth đều báo chung, không lộ email tồn tại.
    return { kind: e instanceof APIError ? "failed" : "network" };
  }
  redirect(safeNext(field(formData, "next")));
}

export async function logoutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}
