import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import {
  E2E_CRON_SECRET,
  E2E_DATABASE_URL,
  E2E_TELEGRAM_WEBHOOK_SECRET,
  FAKE_TELEGRAM_URL,
} from "./env";

test.use({ viewport: { width: 390, height: 844 } });

const sql = postgres(E2E_DATABASE_URL, { max: 2, onnotice: () => {} });
test.afterAll(() => sql.end({ timeout: 5 }));

async function signUp(page: Page): Promise<string> {
  const email = `e2e-${randomUUID()}@example.com`;
  await page.goto("/login");
  const status = await page.evaluate(
    async (email) =>
      (
        await fetch("/api/auth/sign-up/email", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email,
            password: "matkhau-thu-123",
            name: "Người thử",
          }),
        })
      ).status,
    email,
  );
  expect(status).toBe(200);
  const [user] = await sql`select id from users where email = ${email}`;
  return user.id;
}

test("liên kết Telegram, bật loại thông báo, cron gửi tin và không gửi trùng", async ({
  page,
  context,
  request,
}) => {
  let tmeUrl = "";
  await context.route("https://t.me/**", (route) => {
    tmeUrl = route.request().url();
    return route.abort();
  });
  await request.delete(`${FAKE_TELEGRAM_URL}/sent`);
  const userId = await signUp(page);

  await page.goto("/settings");
  await page.getByRole("link", { name: /Thông báo/ }).click();
  await expect(page.getByRole("heading", { name: "Thông báo", level: 1 })).toBeVisible();

  // Chưa liên kết: công tắc vẫn bật được, có dòng nhắc.
  await expect(page.getByText("Chưa có kênh nhận tin")).toBeVisible();

  await page.getByRole("button", { name: "Liên kết Telegram" }).click();
  await expect.poll(() => tmeUrl).toContain("t.me/life_e2e_bot?start=");
  const start = new URL(tmeUrl).searchParams.get("start");
  expect(start).toBeTruthy();
  await expect(page.getByText("Đang chờ bạn bấm Start")).toBeVisible();

  // Mã sai bị từ chối, mã đúng gắn chat.
  const hook = (text: string) =>
    request.post("/api/telegram/webhook", {
      headers: { "x-telegram-bot-api-secret-token": E2E_TELEGRAM_WEBHOOK_SECRET },
      data: { message: { text, chat: { id: 4242, type: "private" } } },
    });
  expect((await request.post("/api/telegram/webhook", { data: {} })).status()).toBe(401);
  await hook("/start sai-ma-sai-ma-sai-ma-1234");
  await hook(`/start ${start}`);
  await expect(page.getByText("Đã liên kết với Telegram")).toBeVisible({ timeout: 15_000 });

  // Bật Sự kiện sắp tới và tạo Sự kiện bắt đầu sau 15 phút theo giờ Việt Nam.
  const sw = page.getByRole("switch", { name: "Sự kiện sắp tới" });
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("Đã lưu").first()).toBeVisible();

  const [row] = await sql`
    select to_char((now() at time zone 'Asia/Ho_Chi_Minh') + interval '15 minutes', 'YYYY-MM-DD') as d,
           to_char((now() at time zone 'Asia/Ho_Chi_Minh') + interval '15 minutes', 'HH24:MI') as t`;
  test.skip(row.t < "00:20" , "gần nửa đêm: mốc nhắc rơi sang ngày hôm trước");
  await sql`
    insert into events (user_id, title, start_date, end_date, start_time, all_day)
    values (${userId}, 'Họp e2e', ${row.d}, ${row.d}, ${row.t}, false)`;

  const cron = () =>
    request.get("/api/cron/notify", {
      headers: { authorization: `Bearer ${E2E_CRON_SECRET}` },
    });
  expect((await request.get("/api/cron/notify")).status()).toBe(401);
  const first = await (await cron()).json();
  expect(first.sent).toBeGreaterThanOrEqual(1);
  const sent = await (await request.get(`${FAKE_TELEGRAM_URL}/sent`)).json();
  const mine = sent.filter((m: { text: string }) => m.text.includes("Họp e2e"));
  expect(mine).toHaveLength(1);
  expect(String(mine[0].chat_id)).toBe("4242");

  await cron();
  const again = await (await request.get(`${FAKE_TELEGRAM_URL}/sent`)).json();
  expect(again.filter((m: { text: string }) => m.text.includes("Họp e2e"))).toHaveLength(1);

  // Ngắt liên kết.
  await page.reload();
  await page.getByRole("button", { name: "Ngắt liên kết" }).click();
  await expect(page.getByRole("button", { name: "Liên kết Telegram" })).toBeVisible();
});

test("Việc đến giờ: chọn mốc 'Đúng giờ' bằng shadcn Select và được lưu", async ({ page }) => {
  const userId = await signUp(page);
  await page.goto("/settings/notifications");
  const sw = page.getByRole("switch", { name: "Việc đến giờ" });
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "true");

  const trigger = page.getByRole("combobox").nth(3);
  await expect(trigger).toBeEnabled();
  await trigger.click();
  await page.getByRole("option", { name: "Đúng giờ" }).click();
  await expect(trigger).toHaveText("Đúng giờ");

  await expect
    .poll(async () => {
      const [pref] = await sql`
        select enabled, option from notification_prefs where user_id = ${userId} and type = 'todo_time'`;
      return pref?.enabled === true ? pref.option : null;
    })
    .toEqual({ leadMinutes: 0 });

  await page.reload();
  await expect(page.getByRole("combobox").nth(3)).toHaveText("Đúng giờ");
});
