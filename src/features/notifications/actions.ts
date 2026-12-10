"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notificationChannels, notificationPrefs } from "@/db/schema";
import { fail, ok, safeAction, type ActionResult } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { ownedBy } from "@/lib/ownership";
import {
  generateLinkCode,
  hashLinkCode,
  LINK_CODE_TTL_MS,
} from "./link";
import {
  getTypeDef,
  normalizeOption,
  QUIET_HOURS_TYPE,
} from "./logic";
import { getActiveChatId, markChannelBlocked } from "./queries";
import { setPrefSchema, setQuietSchema } from "./schema";
import {
  isTelegramConfigured,
  linkUrl,
  sendTelegramMessage,
  TELEGRAM_TEXT,
} from "./telegram";

function refresh() {
  try {
    revalidatePath("/settings/notifications");
  } catch {
    // Bỏ qua ngoài phạm vi request (test:db).
  }
}

/** Tạo mã liên kết dùng một lần (hết hạn sau 10 phút) và trả địa chỉ mở bot Telegram (AD-1, AD-2). */
export async function createTelegramLinkAction(): Promise<
  ActionResult<{ url: string }>
> {
  return safeAction(async (user) => {
    if (!isTelegramConfigured())
      return fail(t("notifications.telegram.notConfigured"));
    const code = generateLinkCode();
    const values = {
      linkCodeHash: hashLinkCode(code),
      linkExpiresAt: new Date(Date.now() + LINK_CODE_TTL_MS),
    };
    try {
      await db
        .insert(notificationChannels)
        .values({ userId: user.id, kind: "telegram", ...values })
        .onConflictDoUpdate({
          target: [notificationChannels.userId, notificationChannels.kind],
          set: { ...values, updatedAt: new Date() },
        });
    } catch {
      return fail(t("notifications.errors.linkFailed"));
    }
    refresh();
    return ok({ url: linkUrl(code) });
  });
}

/** Ngắt liên kết Telegram: xóa kênh của chính người dùng. */
export async function unlinkTelegramAction(): Promise<ActionResult<null>> {
  return safeAction(async (user) => {
    try {
      await db
        .delete(notificationChannels)
        .where(
          and(
            ownedBy(notificationChannels, user.id),
            eq(notificationChannels.kind, "telegram"),
          ),
        );
    } catch {
      return fail(t("notifications.errors.saveFailed"));
    }
    refresh();
    return ok(null);
  });
}

/** Gửi tin thử tới chat đã liên kết của người dùng. */
export async function sendTestNotificationAction(): Promise<
  ActionResult<null>
> {
  return safeAction(async (user) => {
    const chatId = await getActiveChatId(user.id);
    if (!chatId) return fail(t("notifications.telegram.testFailed"));
    const res = await sendTelegramMessage(chatId, TELEGRAM_TEXT.test());
    if (res.ok) return ok(null);
    if (res.blocked) {
      await markChannelBlocked(user.id);
      refresh();
      return fail(t("notifications.telegram.blocked"));
    }
    return fail(t("notifications.telegram.testFailed"));
  });
}

/** Bật/tắt một loại thông báo và đặt tùy chọn của nó (mặc định tắt). */
export async function setNotificationPrefAction(
  input: unknown,
): Promise<ActionResult<null>> {
  return safeAction(async (user) => {
    const parsed = setPrefSchema.safeParse(input);
    if (!parsed.success) return fail(t("notifications.errors.invalid"));
    const { type, enabled } = parsed.data;
    const def = getTypeDef(type);
    const option = { [def.optionKey]: normalizeOption(type, parsed.data.option) };
    try {
      await db
        .insert(notificationPrefs)
        .values({ userId: user.id, type, enabled, option })
        .onConflictDoUpdate({
          target: [notificationPrefs.userId, notificationPrefs.type],
          set: { enabled, option, updatedAt: new Date() },
        });
    } catch {
      return fail(t("notifications.errors.saveFailed"));
    }
    refresh();
    return ok(null);
  });
}

/** Đặt giờ yên lặng (qua nửa đêm được). */
export async function setQuietHoursAction(
  input: unknown,
): Promise<ActionResult<null>> {
  return safeAction(async (user) => {
    const parsed = setQuietSchema.safeParse(input);
    if (!parsed.success) return fail(t("notifications.errors.invalid"));
    const { enabled, start, end } = parsed.data;
    try {
      await db
        .insert(notificationPrefs)
        .values({
          userId: user.id,
          type: QUIET_HOURS_TYPE,
          enabled,
          option: { start, end },
        })
        .onConflictDoUpdate({
          target: [notificationPrefs.userId, notificationPrefs.type],
          set: { enabled, option: { start, end }, updatedAt: new Date() },
        });
    } catch {
      return fail(t("notifications.errors.saveFailed"));
    }
    refresh();
    return ok(null);
  });
}
