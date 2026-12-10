import { and, eq, gt, isNotNull, ne } from "drizzle-orm";
import {
  notificationChannels,
  notificationLog,
  notificationPrefs,
} from "@/db/schema";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import { hashLinkCode } from "./link";
import {
  isValidHm,
  NOTIFICATION_TYPES,
  type NotificationOption,
  type NotificationType,
  normalizeOption,
  QUIET_DEFAULT,
  QUIET_HOURS_TYPE,
  type QuietHours,
} from "./logic";

export type ChannelView = {
  state: "none" | "waiting" | "linked" | "blocked";
  linked: boolean;
};

/** Trạng thái kênh Telegram của người dùng (AD-1). */
export async function getChannelView(userId: string): Promise<ChannelView> {
  const [row] = await db
    .select({
      status: notificationChannels.status,
      chatId: notificationChannels.chatId,
      linkCodeHash: notificationChannels.linkCodeHash,
      linkExpiresAt: notificationChannels.linkExpiresAt,
    })
    .from(notificationChannels)
    .where(
      and(
        ownedBy(notificationChannels, userId),
        eq(notificationChannels.kind, "telegram"),
      ),
    );
  if (!row) return { state: "none", linked: false };
  if (row.status === "blocked") return { state: "blocked", linked: false };
  if (row.status === "active" && row.chatId)
    return { state: "linked", linked: true };
  const waiting =
    row.linkCodeHash && row.linkExpiresAt && row.linkExpiresAt > new Date();
  return { state: waiting ? "waiting" : "none", linked: false };
}

/** Chat Telegram đang hoạt động của người dùng, hoặc null. */
export async function getActiveChatId(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ chatId: notificationChannels.chatId })
    .from(notificationChannels)
    .where(
      and(
        ownedBy(notificationChannels, userId),
        eq(notificationChannels.kind, "telegram"),
        eq(notificationChannels.status, "active"),
        isNotNull(notificationChannels.chatId),
      ),
    );
  return row?.chatId ?? null;
}

export type TypePref = {
  type: NotificationType;
  enabled: boolean;
  option: NotificationOption;
};
export type PrefsView = {
  types: TypePref[];
  quiet: { enabled: boolean } & QuietHours;
};

type PrefRow = {
  type: string;
  enabled: boolean;
  option: Record<string, string | number> | null;
};

export function buildPrefsView(rows: readonly PrefRow[]): PrefsView {
  const byType = new Map(rows.map((r) => [r.type, r]));
  const types = NOTIFICATION_TYPES.map((def) => {
    const row = byType.get(def.id);
    return {
      type: def.id,
      enabled: row?.enabled ?? false,
      option: normalizeOption(def.id, row?.option?.[def.optionKey]),
    };
  });
  const q = byType.get(QUIET_HOURS_TYPE);
  const start = q?.option?.start;
  const end = q?.option?.end;
  return {
    types,
    quiet: {
      enabled: q?.enabled ?? false,
      start: isValidHm(start) ? start : QUIET_DEFAULT.start,
      end: isValidHm(end) ? end : QUIET_DEFAULT.end,
    },
  };
}

/** Lựa chọn thông báo của người dùng kèm mặc định (mặc định tắt hết) (AD-1). */
export async function getPrefsView(userId: string): Promise<PrefsView> {
  const rows = await db
    .select({
      type: notificationPrefs.type,
      enabled: notificationPrefs.enabled,
      option: notificationPrefs.option,
    })
    .from(notificationPrefs)
    .where(ownedBy(notificationPrefs, userId));
  return buildPrefsView(rows);
}

export type Deliverable = { userId: string; chatId: string };

/**
 * Người dùng có kênh đang hoạt động và ít nhất một loại đã bật. Đây là truy vấn chéo người dùng duy nhất
 * của Epic 9, chỉ đọc id và chat để engine gọi các truy vấn có phạm vi người dùng của từng feature.
 */
export async function listDeliverableUsers(): Promise<Deliverable[]> {
  const rows = await db
    .selectDistinct({
      userId: notificationChannels.userId,
      chatId: notificationChannels.chatId,
    })
    .from(notificationChannels)
    .innerJoin(
      notificationPrefs,
      and(
        eq(notificationPrefs.userId, notificationChannels.userId),
        eq(notificationPrefs.enabled, true),
        ne(notificationPrefs.type, QUIET_HOURS_TYPE),
      ),
    )
    .where(
      and(
        eq(notificationChannels.kind, "telegram"),
        eq(notificationChannels.status, "active"),
        isNotNull(notificationChannels.chatId),
      ),
    );
  return rows.filter((r): r is Deliverable => r.chatId !== null);
}

/** Giữ chỗ một lần gửi; trả false nếu đã có (gửi trùng). */
export async function claimNotification(
  userId: string,
  type: string,
  sourceId: string,
  slot: string,
): Promise<boolean> {
  const rows = await db
    .insert(notificationLog)
    .values({ userId, type, sourceId, slot })
    .onConflictDoNothing()
    .returning({ id: notificationLog.id });
  return rows.length > 0;
}

/** Hoàn lại giữ chỗ khi gửi lỗi tạm thời để lần quét sau thử lại. */
export async function releaseNotification(
  userId: string,
  type: string,
  sourceId: string,
  slot: string,
): Promise<void> {
  await db
    .delete(notificationLog)
    .where(
      and(
        ownedBy(notificationLog, userId),
        eq(notificationLog.type, type),
        eq(notificationLog.sourceId, sourceId),
        eq(notificationLog.slot, slot),
      ),
    );
}

export async function markChannelBlocked(userId: string): Promise<void> {
  await db
    .update(notificationChannels)
    .set({
      status: "blocked",
      disabledReason: "telegram_rejected",
      updatedAt: new Date(),
    })
    .where(
      and(
        ownedBy(notificationChannels, userId),
        eq(notificationChannels.kind, "telegram"),
      ),
    );
}

/**
 * Webhook `/start <mã>`: mã còn hạn thì gắn `chatId` cho đúng người sở hữu mã, dùng mã một lần.
 * Chat đang gắn với tài khoản khác bị gỡ khỏi tài khoản đó (một chat chỉ một tài khoản).
 * Trả id người dùng hoặc null khi mã sai hoặc hết hạn.
 */
export async function consumeLinkCode(
  code: string,
  chatId: string,
): Promise<string | null> {
  const hash = hashLinkCode(code);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({
        id: notificationChannels.id,
        userId: notificationChannels.userId,
      })
      .from(notificationChannels)
      .where(
        and(
          eq(notificationChannels.linkCodeHash, hash),
          gt(notificationChannels.linkExpiresAt, new Date()),
        ),
      )
      .for("update");
    if (!row) return null;
    await tx
      .update(notificationChannels)
      .set({
        chatId: null,
        status: "pending",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(notificationChannels.kind, "telegram"),
          eq(notificationChannels.chatId, chatId),
          ne(notificationChannels.id, row.id),
        ),
      );
    await tx
      .update(notificationChannels)
      .set({
        chatId,
        status: "active",
        disabledReason: null,
        linkCodeHash: null,
        linkExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(notificationChannels.id, row.id));
    return row.userId;
  });
}
