import type { ZodError } from "zod";
import { t, type ViKey } from "@/lib/i18n/vi";

/** Chỉ cho phép quay lại đường dẫn nội bộ; chặn open redirect. */
export function safeNext(next: string | null | undefined): string {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\")
  ) {
    return "/";
  }
  return next;
}

const PUBLIC_PATHS = ["/login", "/register"] as const;

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p);
}

/** Lỗi Zod -> { tênTrường: chữ tiếng Việt }, mỗi trường lấy lỗi đầu tiên. */
export function toFieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (field && !(field in out)) {
      const key = issue.message.startsWith("auth.")
        ? (issue.message as ViKey)
        : "auth.errors.registerFailed";
      out[field] = t(key);
    }
  }
  return out;
}
