import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

const { sendNotification } = vi.hoisted(() => ({ sendNotification: vi.fn() }));
vi.mock("web-push", () => ({ sendNotification }));

import {
  events,
  notificationChannels,
  notificationLog,
  notificationPrefs,
  pushSubscriptions,
} from "@/db/schema";
import {
  consumeLinkCode,
  listDeliverableUsers,
  listPushDevices,
} from "@/features/notifications/queries";
import {
  createTelegramLinkAction,
  removePushSubscriptionAction,
  savePushSubscriptionAction,
  sendTestPushAction,
  setNotificationPrefAction,
} from "@/features/notifications/actions";
import { runNotifications } from "@/features/notifications/engine";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;
const telegramSent: string[] = [];
let telegramStatus = 200;
const NOW = new Date("2026-12-10T14:15:00+07:00");

const sub = (n: string) => ({
  endpoint: `https://push.example.com/send/${n}`,
  p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM",
  auth: "tBHItJI5svbpez7KI4CCXg",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit Safari/604.1",
});

beforeEach(async () => {
  process.env.TELEGRAM_BOT_TOKEN = "t";
  process.env.TELEGRAM_BOT_USERNAME = "b";
  process.env.VAPID_PUBLIC_KEY = "pub";
  process.env.VAPID_PRIVATE_KEY = "priv";
  process.env.VAPID_SUBJECT = "mailto:test@example.com";
  await db.delete(notificationLog);
  await db.delete(notificationPrefs);
  await db.delete(notificationChannels);
  await db.delete(pushSubscriptions);
  A = await createUser("wp-a");
  B = await createUser("wp-b");
  asUser(A);
  telegramSent.length = 0;
  telegramStatus = 200;
  sendNotification.mockReset();
  sendNotification.mockResolvedValue({ statusCode: 201 });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_u: string, init: { body: string }) => {
      if (telegramStatus === 200) telegramSent.push(JSON.parse(init.body).text);
      return { ok: telegramStatus === 200, status: telegramStatus } as Response;
    }),
  );
});

afterAll(() => {
  asUser(null);
  vi.unstubAllGlobals();
});

async function enableEvents(user: TestUser) {
  asUser(user);
  await setNotificationPrefAction({ type: "event_upcoming", enabled: true, option: 15 });
  await db.insert(events).values({
    userId: user.id,
    title: `Họp của ${user.name}`,
    startDate: "2026-12-10",
    endDate: "2026-12-10",
    startTime: "14:30",
    allDay: false,
  });
}

async function linkTelegram(user: TestUser, chat: string) {
  asUser(user);
  const res = await createTelegramLinkAction();
  if (!res.ok) throw new Error();
  await consumeLinkCode(new URL(res.data.url).searchParams.get("start") as string, chat);
}

describe("đăng ký thiết bị", () => {
  it("lưu nhiều thiết bị, nhãn từ User-Agent, không lộ endpoint ra danh sách", async () => {
    expect((await savePushSubscriptionAction(sub("1"))).ok).toBe(true);
    expect((await savePushSubscriptionAction(sub("2"))).ok).toBe(true);
    const list = await listPushDevices(A.id);
    expect(list).toHaveLength(2);
    expect(list[0].label).toBe("Safari trên iPhone");
    expect(JSON.stringify(list)).not.toContain("push.example.com");
  });

  it("đăng ký lại cùng endpoint không tạo thêm dòng; endpoint không https bị từ chối", async () => {
    await savePushSubscriptionAction(sub("1"));
    await savePushSubscriptionAction(sub("1"));
    expect(await listPushDevices(A.id)).toHaveLength(1);
    expect((await savePushSubscriptionAction({ ...sub("x"), endpoint: "http://x.example.com/a" })).ok).toBe(false);
    expect((await savePushSubscriptionAction({ endpoint: "nope" })).ok).toBe(false);
  });

  it("thiếu khóa VAPID thì từ chối", async () => {
    delete process.env.VAPID_PRIVATE_KEY;
    expect((await savePushSubscriptionAction(sub("1"))).ok).toBe(false);
  });

  it("cách ly: B không xóa được thiết bị của A", async () => {
    await savePushSubscriptionAction(sub("1"));
    const [d] = await listPushDevices(A.id);
    asUser(B);
    await removePushSubscriptionAction(d.id);
    expect(await listPushDevices(A.id)).toHaveLength(1);
    asUser(A);
    expect((await removePushSubscriptionAction(d.id)).ok).toBe(true);
    expect(await listPushDevices(A.id)).toHaveLength(0);
  });

  it("tin thử gửi tới mọi thiết bị và xóa thiết bị đã hết hạn", async () => {
    await savePushSubscriptionAction(sub("1"));
    await savePushSubscriptionAction(sub("2"));
    sendNotification.mockRejectedValueOnce({ statusCode: 410 });
    expect((await sendTestPushAction()).ok).toBe(true);
    expect(sendNotification).toHaveBeenCalledTimes(2);
    expect(await listPushDevices(A.id)).toHaveLength(1);
  });
});

describe("engine đa kênh", () => {
  it("chỉ có Web Push (không Telegram) vẫn được quét và nhận đúng nội dung", async () => {
    asUser(A);
    await savePushSubscriptionAction(sub("1"));
    await enableEvents(A);
    expect((await listDeliverableUsers()).map((u) => u.userId)).toEqual([A.id]);
    const r = await runNotifications(NOW);
    expect(r.sent).toBe(1);
    const [subscription, payload] = sendNotification.mock.calls[0];
    expect(subscription.endpoint).toContain("send/1");
    const body = JSON.parse(payload);
    expect(body.title).toBe("Sự kiện sắp tới");
    expect(body.url).toBe("/calendar");
    expect(body.body).toContain("Họp của");
  });

  it("gửi mọi kênh: Telegram và từng thiết bị, lần hai không gửi trùng", async () => {
    await linkTelegram(A, "111");
    asUser(A);
    await savePushSubscriptionAction(sub("1"));
    await savePushSubscriptionAction(sub("2"));
    await enableEvents(A);
    const r = await runNotifications(NOW);
    expect(r.sent).toBe(3);
    expect(telegramSent).toHaveLength(1);
    expect(sendNotification).toHaveBeenCalledTimes(2);
    const r2 = await runNotifications(new Date(NOW.getTime() + 60_000));
    expect(r2.sent).toBe(0);
    expect(r2.duplicates).toBe(3);
  });

  it("kênh lỗi tạm thời gửi lại riêng, kênh đã gửi không bị gửi lại", async () => {
    await linkTelegram(A, "111");
    asUser(A);
    await savePushSubscriptionAction(sub("1"));
    await enableEvents(A);
    sendNotification.mockRejectedValueOnce({ statusCode: 503 });
    const r1 = await runNotifications(NOW);
    expect(r1.sent).toBe(1);
    expect(r1.failed).toBe(1);
    const r2 = await runNotifications(new Date(NOW.getTime() + 60_000));
    expect(r2.sent).toBe(1);
    expect(telegramSent).toHaveLength(1);
    expect(sendNotification).toHaveBeenCalledTimes(2);
  });

  it("410 xóa thiết bị và không chặn Telegram; Telegram bị chặn không chặn Web Push", async () => {
    await linkTelegram(A, "111");
    asUser(A);
    await savePushSubscriptionAction(sub("1"));
    await enableEvents(A);
    sendNotification.mockRejectedValueOnce({ statusCode: 410 });
    const r = await runNotifications(NOW);
    expect(r.sent).toBe(1);
    expect(await listPushDevices(A.id)).toHaveLength(0);

    await savePushSubscriptionAction(sub("2"));
    await db.delete(notificationLog);
    telegramStatus = 403;
    const r2 = await runNotifications(NOW);
    expect(r2.sent).toBe(1);
    const [row] = await db.select().from(notificationChannels).where(eq(notificationChannels.userId, A.id));
    expect(row.status).toBe("blocked");
  });

  it("tin của A không tới thiết bị của B", async () => {
    asUser(A);
    await savePushSubscriptionAction(sub("a"));
    await enableEvents(A);
    asUser(B);
    await savePushSubscriptionAction(sub("b"));
    await runNotifications(NOW);
    const endpoints = sendNotification.mock.calls.map((c) => c[0].endpoint);
    expect(endpoints).toEqual([sub("a").endpoint]);
  });

  it("thiếu khóa VAPID thì bỏ qua Web Push, Telegram vẫn chạy", async () => {
    await linkTelegram(A, "111");
    asUser(A);
    await savePushSubscriptionAction(sub("1"));
    await enableEvents(A);
    delete process.env.VAPID_PRIVATE_KEY;
    const r = await runNotifications(NOW);
    expect(r.sent).toBe(1);
    expect(sendNotification).not.toHaveBeenCalled();
  });
});
