import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { E2E_DATABASE_URL } from "./env";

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
          body: JSON.stringify({ email, password: "matkhau-thu-123", name: "Người thử" }),
        })
      ).status,
    email,
  );
  expect(status).toBe(200);
  const [user] = await sql`select id from users where email = ${email}`;
  return user.id;
}

test("service worker và manifest tải được khi chưa đăng nhập", async ({ request }) => {
  const sw = await request.get("/sw.js", { maxRedirects: 0 });
  expect(sw.status()).toBe(200);
  expect(await sw.text()).toContain("notificationclick");

  const mf = await request.get("/manifest.webmanifest", { maxRedirects: 0 });
  expect(mf.status()).toBe(200);
  const json = await mf.json();
  expect(json.display).toBe("standalone");
  expect(json.icons.map((i: { sizes: string }) => i.sizes)).toEqual(["192x192", "512x512"]);

  const icon = await request.get("/icons/icon-192.png", { maxRedirects: 0 });
  expect(icon.status()).toBe(200);
});

test("thẻ Thông báo trên trình duyệt: nút Bật, danh sách thiết bị khác và tắt từng thiết bị", async ({
  page,
}) => {
  const userId = await signUp(page);
  await sql`insert into push_subscriptions (user_id, endpoint, p256dh, auth, label)
    values (${userId}, ${"https://push.example.com/send/" + randomUUID()}, 'p', 'a', 'Safari trên iPhone')`;

  await page.goto("/settings/notifications");
  const card = page.getByRole("region", { name: "Thông báo trên trình duyệt" });
  await expect(card.getByRole("button", { name: "Bật thông báo trên thiết bị này" })).toBeVisible();
  await expect(card.getByText("Thiết bị khác đã bật")).toBeVisible();
  await expect(card.getByText("Safari trên iPhone")).toBeVisible();

  // Có thiết bị nên dòng nhắc "chưa có kênh" của loại thông báo không hiện.
  await expect(page.getByText("Chưa có kênh nhận tin")).toHaveCount(0);

  await card.getByRole("button", { name: "Tắt Safari trên iPhone" }).click();
  await expect(card.getByText("Safari trên iPhone")).toHaveCount(0);
  const rows = await sql`select 1 from push_subscriptions where user_id = ${userId}`;
  expect(rows).toHaveLength(0);
});

test("trình duyệt từ chối quyền thì hiện hướng dẫn mở lại", async ({ page, context }) => {
  await signUp(page);
  await context.grantPermissions([], { origin: "http://localhost:3101" });
  await page.addInitScript(() => {
    Object.defineProperty(Notification, "permission", { get: () => "denied" });
  });
  await page.goto("/settings/notifications");
  await expect(page.getByRole("alert").filter({ hasText: "Bạn đã chặn thông báo" })).toBeVisible();
});
