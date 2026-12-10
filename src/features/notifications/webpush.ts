import { sendNotification } from "web-push";

export type PushTarget = { endpoint: string; p256dh: string; auth: string };
export type PushPayload = { title: string; body: string; url: string };
export type PushResult = { ok: true } | { ok: false; gone: boolean };

export function isWebPushConfigured(): boolean {
  return Boolean(
    process.env.VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT,
  );
}

/** Khóa công khai cho trình duyệt đăng ký; khóa riêng không bao giờ rời máy chủ. */
export function vapidPublicKey(): string | null {
  return isWebPushConfigured() ? (process.env.VAPID_PUBLIC_KEY as string) : null;
}

/**
 * Gửi một thông báo đẩy. `gone` = thiết bị không còn nhận được (404/410) nên phải xóa đăng ký;
 * lỗi mạng hoặc 5xx là `gone: false` để lần quét sau thử lại.
 */
export async function sendWebPush(
  target: PushTarget,
  payload: PushPayload,
): Promise<PushResult> {
  if (!isWebPushConfigured()) return { ok: false, gone: false };
  try {
    await sendNotification(
      {
        endpoint: target.endpoint,
        keys: { p256dh: target.p256dh, auth: target.auth },
      },
      JSON.stringify(payload),
      {
        TTL: 60 * 30,
        vapidDetails: {
          subject: process.env.VAPID_SUBJECT as string,
          publicKey: process.env.VAPID_PUBLIC_KEY as string,
          privateKey: process.env.VAPID_PRIVATE_KEY as string,
        },
        timeout: 8000,
      },
    );
    return { ok: true };
  } catch (e) {
    const status = (e as { statusCode?: number } | null)?.statusCode;
    return { ok: false, gone: status === 404 || status === 410 };
  }
}
