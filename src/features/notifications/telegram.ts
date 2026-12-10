import { t } from "@/lib/i18n/vi";

export type SendResult = { ok: true } | { ok: false; blocked: boolean };

export function botUsername(): string | null {
  const v = process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "");
  return v ? v : null;
}

export function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && botUsername());
}

/** Địa chỉ API; chỉ cho đổi sang máy chủ giả cục bộ ngoài production (kiểm thử e2e). */
function apiBase(): string {
  const override = process.env.TELEGRAM_API_BASE_URL;
  if (
    override &&
    process.env.NODE_ENV !== "production" &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(override)
  ) {
    return override.replace(/\/$/, "");
  }
  return "https://api.telegram.org";
}

export function linkUrl(code: string): string {
  return `https://t.me/${botUsername()}?start=${code}`;
}

/**
 * Gửi một tin văn bản. `blocked` = Telegram từ chối vĩnh viễn (người dùng chặn bot, chat không còn);
 * lỗi mạng hoặc 5xx là `blocked: false` để lần quét sau thử lại.
 */
export async function sendTelegramMessage(
  chatId: string,
  text: string,
): Promise<SendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, blocked: false };
  try {
    const res = await fetch(`${apiBase()}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true };
    return { ok: false, blocked: res.status === 403 || res.status === 400 };
  } catch {
    return { ok: false, blocked: false };
  }
}

export const TELEGRAM_TEXT = {
  linkSuccess: () => t("notifications.telegram.linkSuccessText"),
  linkFail: () => t("notifications.telegram.linkFailText"),
  start: () => t("notifications.telegram.startText"),
  test: () => t("notifications.telegram.testText"),
};
