import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import {
  events,
  habits,
  notificationChannels,
  notificationLog,
  notificationPrefs,
  todos,
} from "@/db/schema";
import {
  createTelegramLinkAction,
  sendTestNotificationAction,
  setNotificationPrefAction,
  setQuietHoursAction,
  unlinkTelegramAction,
} from "@/features/notifications/actions";
import { runNotifications } from "@/features/notifications/engine";
import {
  claimNotification,
  consumeLinkCode,
  getChannelView,
  getPrefsView,
  listDeliverableUsers,
} from "@/features/notifications/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;
const sent: { chat: string; text: string }[] = [];
let fetchStatus = 200;

beforeEach(async () => {
  process.env.TELEGRAM_BOT_TOKEN = "test-token";
  process.env.TELEGRAM_BOT_USERNAME = "life_test_bot";
  await db.delete(notificationLog);
  await db.delete(notificationPrefs);
  await db.delete(notificationChannels);
  A = await createUser("notif-a");
  B = await createUser("notif-b");
  asUser(A);
  sent.length = 0;
  fetchStatus = 200;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: { body: string }) => {
      const body = JSON.parse(init.body);
      if (fetchStatus === 200)
        sent.push({ chat: String(body.chat_id), text: body.text });
      return { ok: fetchStatus === 200, status: fetchStatus } as Response;
    }),
  );
});

afterAll(() => {
  asUser(null);
  vi.unstubAllGlobals();
});

function codeFrom(url: string): string {
  return new URL(url).searchParams.get("start") as string;
}

async function link(user: TestUser, chat: string) {
  asUser(user);
  const res = await createTelegramLinkAction();
  if (!res.ok) throw new Error("link failed");
  return consumeLinkCode(codeFrom(res.data.url), chat);
}

describe("liên kết Telegram", () => {
  it("mã dùng một lần gắn chat cho đúng người, mã thứ hai bị từ chối", async () => {
    asUser(A);
    const res = await createTelegramLinkAction();
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect((await getChannelView(A.id)).state).toBe("waiting");
    const code = codeFrom(res.data.url);
    expect(await consumeLinkCode(code, "111")).toBe(A.id);
    expect((await getChannelView(A.id)).state).toBe("linked");
    expect(await consumeLinkCode(code, "222")).toBeNull();
  });

  it("mã hết hạn bị từ chối và mã sai không gắn gì", async () => {
    asUser(A);
    const res = await createTelegramLinkAction();
    if (!res.ok) throw new Error();
    await db
      .update(notificationChannels)
      .set({ linkExpiresAt: new Date(Date.now() - 1000) })
      .where(eq(notificationChannels.userId, A.id));
    expect(await consumeLinkCode(codeFrom(res.data.url), "111")).toBeNull();
    expect(await consumeLinkCode("khong-ton-tai-khong-ton-tai", "111")).toBeNull();
    expect((await getChannelView(A.id)).state).toBe("none");
  });

  it("một chat chỉ gắn một tài khoản: liên kết cho B gỡ chat khỏi A", async () => {
    await link(A, "999");
    expect((await getChannelView(A.id)).state).toBe("linked");
    await link(B, "999");
    expect((await getChannelView(B.id)).state).toBe("linked");
    expect((await getChannelView(A.id)).state).not.toBe("linked");
  });

  it("liên kết lại thay chat cũ; ngắt liên kết xóa kênh", async () => {
    await link(A, "111");
    await link(A, "222");
    const [row] = await db
      .select()
      .from(notificationChannels)
      .where(eq(notificationChannels.userId, A.id));
    expect(row.chatId).toBe("222");
    asUser(A);
    expect((await unlinkTelegramAction()).ok).toBe(true);
    expect((await getChannelView(A.id)).state).toBe("none");
  });

  it("không cấu hình bot thì báo lỗi tiếng Việt", async () => {
    delete process.env.TELEGRAM_BOT_USERNAME;
    asUser(A);
    const res = await createTelegramLinkAction();
    expect(res.ok).toBe(false);
  });

  it("tin thử gửi tới chat đã liên kết và bot bị chặn thì tạm tắt kênh", async () => {
    await link(A, "111");
    asUser(A);
    expect((await sendTestNotificationAction()).ok).toBe(true);
    expect(sent[0].chat).toBe("111");
    fetchStatus = 403;
    expect((await sendTestNotificationAction()).ok).toBe(false);
    expect((await getChannelView(A.id)).state).toBe("blocked");
  });
});

describe("lựa chọn thông báo", () => {
  it("mặc định tắt hết; lưu, đổi tùy chọn và cách ly giữa hai người", async () => {
    asUser(A);
    expect((await getPrefsView(A.id)).types.every((x) => !x.enabled)).toBe(true);
    expect(
      (await setNotificationPrefAction({ type: "event_upcoming", enabled: true, option: 30 })).ok,
    ).toBe(true);
    const a = await getPrefsView(A.id);
    expect(a.types.find((x) => x.type === "event_upcoming")).toMatchObject({
      enabled: true,
      option: 30,
    });
    const b = await getPrefsView(B.id);
    expect(b.types.every((x) => !x.enabled)).toBe(true);
  });

  it("từ chối loại lạ; tùy chọn lạ về mặc định", async () => {
    asUser(A);
    expect((await setNotificationPrefAction({ type: "bills", enabled: true })).ok).toBe(false);
    await setNotificationPrefAction({ type: "event_upcoming", enabled: true, option: 7 });
    const a = await getPrefsView(A.id);
    expect(a.types.find((x) => x.type === "event_upcoming")?.option).toBe(15);
  });

  it("giờ yên lặng lưu được và từ chối giờ sai", async () => {
    asUser(A);
    expect((await setQuietHoursAction({ enabled: true, start: "23:00", end: "05:00" })).ok).toBe(true);
    expect((await getPrefsView(A.id)).quiet).toEqual({ enabled: true, start: "23:00", end: "05:00" });
    expect((await setQuietHoursAction({ enabled: true, start: "25:00", end: "05:00" })).ok).toBe(false);
  });
});

describe("khử trùng", () => {
  it("claimNotification chỉ thành công một lần cho cùng mốc", async () => {
    expect(await claimNotification(A.id, "todo_due", "digest", "2026-12-10")).toBe(true);
    expect(await claimNotification(A.id, "todo_due", "digest", "2026-12-10")).toBe(false);
    expect(await claimNotification(A.id, "todo_due", "digest", "2026-12-11")).toBe(true);
  });
});

describe("runNotifications", () => {
  const NOW = new Date("2026-12-10T14:15:00+07:00");

  async function setup(user: TestUser, chat: string) {
    await link(user, chat);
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

  it("chỉ người đã bật mới nhận, tin chỉ chứa dữ liệu của chính họ", async () => {
    await setup(A, "111");
    await link(B, "222"); // B liên kết nhưng chưa bật loại nào
    expect((await listDeliverableUsers()).map((x) => x.userId)).toEqual([A.id]);
    await db.insert(events).values({
      userId: B.id,
      title: "Bí mật của B",
      startDate: "2026-12-10",
      endDate: "2026-12-10",
      startTime: "14:30",
      allDay: false,
    });
    const r = await runNotifications(NOW);
    expect(r.sent).toBe(1);
    expect(sent).toHaveLength(1);
    expect(sent[0].chat).toBe("111");
    expect(sent[0].text).toContain(A.name);
    expect(sent[0].text).not.toContain("Bí mật của B");
  });

  it("gọi lần hai không gửi trùng", async () => {
    await setup(A, "111");
    await runNotifications(NOW);
    const r2 = await runNotifications(new Date(NOW.getTime() + 60_000));
    expect(r2.sent).toBe(0);
    expect(r2.duplicates).toBe(1);
    expect(sent).toHaveLength(1);
  });

  it("chưa tới mốc thì không gửi, trễ trong 30 phút vẫn gửi bù", async () => {
    await setup(A, "111");
    expect((await runNotifications(new Date("2026-12-10T13:00:00+07:00"))).sent).toBe(0);
    expect((await runNotifications(new Date("2026-12-10T14:25:00+07:00"))).sent).toBe(1);
  });

  it("trong giờ yên lặng không gửi", async () => {
    await setup(A, "111");
    asUser(A);
    await setQuietHoursAction({ enabled: true, start: "14:00", end: "15:00" });
    expect((await runNotifications(NOW)).sent).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it("Telegram từ chối: kênh tạm tắt và lần sau không còn quét", async () => {
    await setup(A, "111");
    fetchStatus = 403;
    const r = await runNotifications(NOW);
    expect(r.failed).toBe(1);
    expect((await getChannelView(A.id)).state).toBe("blocked");
    expect(await listDeliverableUsers()).toEqual([]);
  });

  it("lỗi mạng tạm thời hoàn lại giữ chỗ để lần sau gửi lại", async () => {
    await setup(A, "111");
    fetchStatus = 500;
    expect((await runNotifications(NOW)).failed).toBe(1);
    fetchStatus = 200;
    expect((await runNotifications(new Date(NOW.getTime() + 60_000))).sent).toBe(1);
  });

  it("tin tổng hợp Việc và Thói quen chưa làm", async () => {
    await link(A, "111");
    asUser(A);
    await setNotificationPrefAction({ type: "todo_due", enabled: true, option: "08:00" });
    await setNotificationPrefAction({ type: "habit_pending", enabled: true, option: "21:00" });
    await db.insert(todos).values([
      { userId: A.id, title: "Mua sữa", dueDate: "2026-12-10" },
      { userId: A.id, title: "Nộp thuế", dueDate: "2026-12-01" },
      { userId: A.id, title: "Việc đã xong", dueDate: "2026-12-10", done: true },
    ]);
    await db.insert(habits).values({
      userId: A.id,
      name: "Đọc sách",
      kind: "check",
      period: "week",
      targetValue: 3,
      unit: "lần",
      color: "green",
      icon: "book-open",
    });
    await runNotifications(new Date("2026-12-10T08:05:00+07:00"));
    await runNotifications(new Date("2026-12-10T21:05:00+07:00"));
    expect(sent).toHaveLength(2);
    const todo = sent.find((s) => s.text.includes("Mua sữa"));
    expect(todo?.text).toContain("Nộp thuế");
    expect(todo?.text).not.toContain("Việc đã xong");
    expect(sent.some((s) => s.text.includes("Đọc sách"))).toBe(true);
  });
});

describe("todo_time — Việc đến giờ", () => {
  const NOW = new Date("2026-12-10T15:45:00+07:00");

  async function enable(user: TestUser, chat: string, option = 15) {
    await link(user, chat);
    asUser(user);
    await setNotificationPrefAction({ type: "todo_time", enabled: true, option });
  }

  it("nhắc Việc có giờ đúng một lần, không gửi trùng", async () => {
    await enable(A, "111");
    await db.insert(todos).values({
      userId: A.id,
      title: "Gọi điện",
      dueDate: "2026-12-10",
      dueTime: "16:00",
    });
    expect((await runNotifications(NOW)).sent).toBe(1);
    expect(sent[0].text).toContain("Gọi điện");
    expect(sent[0].text).toContain("còn 15 phút");
    const r2 = await runNotifications(new Date(NOW.getTime() + 60_000));
    expect(r2.sent).toBe(0);
    expect(sent).toHaveLength(1);
  });

  it("Việc đã xong, đã xóa hoặc không có giờ thì không nhắc; Việc của B không lọt sang A", async () => {
    await enable(A, "111");
    await db.insert(todos).values([
      { userId: A.id, title: "Đã xong", dueDate: "2026-12-10", dueTime: "16:00", done: true },
      { userId: A.id, title: "Đã xóa", dueDate: "2026-12-10", dueTime: "16:00", deletedAt: new Date() },
      { userId: A.id, title: "Không giờ", dueDate: "2026-12-10" },
      { userId: B.id, title: "Bí mật của B", dueDate: "2026-12-10", dueTime: "16:00" },
    ]);
    expect((await runNotifications(NOW)).sent).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it("Việc lặp hằng ngày nhắc từng ngày; đúng giờ nhắc ở giờ đó", async () => {
    await enable(A, "111", 0);
    await db.insert(todos).values({
      userId: A.id,
      title: "Uống thuốc",
      dueDate: "2026-12-01",
      dueTime: "16:00",
      repeat: "daily",
    });
    expect((await runNotifications(new Date("2026-12-10T15:59:00+07:00"))).sent).toBe(0);
    expect((await runNotifications(new Date("2026-12-10T16:02:00+07:00"))).sent).toBe(1);
    expect((await runNotifications(new Date("2026-12-11T16:02:00+07:00"))).sent).toBe(1);
    expect(sent.every((s) => s.text.includes("đã đến giờ"))).toBe(true);
  });
});

