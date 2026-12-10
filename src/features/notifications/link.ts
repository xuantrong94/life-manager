import { createHash, randomBytes } from "node:crypto";

/** Mã liên kết hết hạn sau 10 phút (FR-52). */
export const LINK_CODE_TTL_MS = 10 * 60 * 1000;

/** Mã ngẫu nhiên dùng một lần, chỉ chữ số và chữ cái an toàn cho tham số `start` của Telegram. */
export function generateLinkCode(): string {
  return randomBytes(18).toString("base64url");
}

export function hashLinkCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

const CODE_RE = /^[A-Za-z0-9_-]{16,64}$/;

/** Rút mã từ tin `/start <mã>`; sai dạng trả null. */
export function parseStartCommand(text: unknown): string | null | "bare" {
  if (typeof text !== "string") return null;
  const m = /^\/start(?:@\w+)?(?:\s+(\S+))?\s*$/.exec(text.trim());
  if (!m) return null;
  if (!m[1]) return "bare";
  return CODE_RE.test(m[1]) ? m[1] : null;
}
