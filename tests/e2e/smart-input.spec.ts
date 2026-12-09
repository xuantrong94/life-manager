import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { E2E_DATABASE_URL, FAKE_GEMINI_URL } from "./env";

test.use({ viewport: { width: 390, height: 844 } });

const sql = postgres(E2E_DATABASE_URL, { max: 2, onnotice: () => {} });
test.afterAll(() => sql.end({ timeout: 5 }));

type Table = "fin_transactions" | "events" | "todos" | "notes" | "habit_logs";

/** Số bản ghi còn sống của một người dùng (Bản ghi thói quen xóa hẳn, bảng khác xóa mềm). */
async function alive(table: Table, userId: string): Promise<number> {
  const deleted = table === "habit_logs" ? sql`true` : sql`deleted_at is null`;
  const [row] = await sql`
    select count(*)::int as n from ${sql(table)}
    where user_id = ${userId} and ${deleted}`;
  return row.n;
}

/** Tài khoản mới cho mỗi test (quỹ lượt AI riêng), vào thẳng trang To-do. */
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
  await page.goto("/todo");
  const [user] = await sql`select id from users where email = ${email}`;
  return user.id;
}

const insertHabit = (userId: string) => sql`
  insert into habits
    (user_id, preset, name, kind, period, target_value, unit, icon, color)
  values
    (${userId}, 'custom', 'Tập thể dục', 'check', 'day', 1, 'lần', 'target', 'green')`;

const input = (page: Page) => page.getByLabel("Nhập nhanh");
const dialog = (page: Page) => page.getByRole("dialog");

async function openSheet(page: Page) {
  // Trang có thể chưa gắn xong sự kiện: bấm lại cho tới khi sheet mở.
  await expect(async () => {
    if (!(await input(page).isVisible())) {
      await page.locator("button.QuickAddButton:visible").first().click();
    }
    await expect(input(page)).toBeVisible({ timeout: 2000 });
  }).toPass();
}

async function send(page: Page, sentence: string) {
  await input(page).fill(sentence);
  await input(page).press("Enter");
}

const heading = (page: Page, text: string) =>
  dialog(page).locator(".CommandSummary > p").getByText(text, { exact: true });

const CASES: {
  sentence: string;
  tag: string;
  title: string;
  table: Table;
}[] = [
  {
    sentence: "cafe 30k",
    tag: "Giao dịch · Chi",
    title: "30.000đ · cafe",
    table: "fin_transactions",
  },
  {
    sentence: "họp nhóm 3h chiều mai",
    tag: "Sự kiện",
    title: "Họp nhóm",
    table: "events",
  },
  { sentence: "mai gọi mẹ", tag: "Việc", title: "Gọi mẹ", table: "todos" },
  {
    sentence: "tập thể dục xong",
    tag: "Ghi nhận thói quen",
    title: "Tập thể dục",
    table: "habit_logs",
  },
  {
    sentence: "ghi chú quà sinh nhật",
    tag: "Ghi chú",
    title: "Quà sinh nhật",
    table: "notes",
  },
];

for (const { sentence, tag, title, table } of CASES) {
  test(`${tag}: gõ, gửi, tóm tắt rồi Hoàn tác`, async ({ page }) => {
    const userId = await signUp(page);
    if (table === "habit_logs") await insertHabit(userId);
    await openSheet(page);
    await send(page, sentence);

    await expect(heading(page, "Đã ghi 1 mục")).toBeVisible();
    const row = dialog(page).getByRole("listitem");
    await expect(row.getByText(tag, { exact: true })).toBeVisible();
    await expect(row.getByText(title, { exact: true })).toBeVisible();
    await expect(input(page)).toHaveValue("");
    expect(await alive(table, userId)).toBe(1);

    await dialog(page)
      .getByRole("button", { name: `Hoàn tác: ${title}` })
      .click();
    await expect(row.getByText(`Đã hoàn tác · ${title}`)).toBeVisible();
    expect(await alive(table, userId)).toBe(0);

    // Yêu cầu AI đã tới máy chủ giả, không phải Gemini thật.
    const { received } = await (await page.request.get(FAKE_GEMINI_URL)).json();
    expect(received).toContain(sentence);
  });
}

const DESTINATIONS = [
  {
    sentence: "cafe 30k",
    url: /\/finance\?tab=transactions&month=\d{4}-\d{2}$/,
  },
  { sentence: "họp nhóm 3h chiều mai", url: /\/calendar\?date=[\d-]{10}$/ },
  { sentence: "mai gọi mẹ", url: /\/todo\?date=[\d-]{10}$/ },
  { sentence: "ghi chú quà sinh nhật", url: /\/notes$/ },
  { sentence: "tập thể dục xong", url: /\/habits$/ },
];

for (const { sentence, url } of DESTINATIONS) {
  test(`bấm mục vừa ghi (${sentence}): chỉ mở trang, không mở hộp thoại`, async ({
    page,
  }) => {
    const userId = await signUp(page);
    if (url.source.includes("habits")) await insertHabit(userId);
    await openSheet(page);
    await send(page, sentence);
    await dialog(page).getByRole("listitem").getByRole("link").click();

    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Biểu mẫu Sửa mở sau khi trang gắn xong: chờ mạng yên rồi mới kết luận.
    await page.waitForLoadState("networkidle");
    // Lớp báo lỗi của Next ở chế độ dev (cảnh báo hydration đã ghi ở deferred-work) cũng là role=dialog.
    await expect(
      dialog(page).filter({ hasNotText: "Console Error" }),
    ).toHaveCount(0);
  });
}

test("một câu nhiều thao tác ghi đủ, đóng sheet thì bỏ tóm tắt", async ({
  page,
}) => {
  const userId = await signUp(page);
  await openSheet(page);
  await send(page, "cafe 30k và mai gọi mẹ");

  await expect(heading(page, "Đã ghi 2 mục")).toBeVisible();
  await expect(dialog(page).getByRole("listitem")).toHaveCount(2);
  expect(await alive("fin_transactions", userId)).toBe(1);
  expect(await alive("todos", userId)).toBe(1);

  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await openSheet(page);
  await expect(dialog(page).locator(".CommandSummary")).toHaveCount(0);
});

test("mục thiếu số tiền không được ghi và còn lại trong ô", async ({
  page,
}) => {
  const userId = await signUp(page);
  await openSheet(page);
  await send(page, "ăn trưa và mai gọi mẹ");

  await expect(heading(page, "Đã ghi 1 mục, chưa ghi 1")).toBeVisible();
  await expect(
    dialog(page).getByText("Chưa thấy số tiền trong câu."),
  ).toBeVisible();
  await expect(input(page)).toHaveValue("ăn trưa");
  expect(await alive("fin_transactions", userId)).toBe(0);
  expect(await alive("todos", userId)).toBe(1);
});

test("AI lỗi: không ghi gì, câu còn nguyên", async ({ page }) => {
  const userId = await signUp(page);
  await openSheet(page);
  await send(page, "lỗi trợ lý");

  await expect(dialog(page).getByRole("alert").first()).toContainText(
    "Chưa ghi gì",
  );
  await expect(input(page)).toHaveValue("lỗi trợ lý");
  for (const table of [
    "fin_transactions",
    "events",
    "todos",
    "notes",
  ] as const) {
    expect(await alive(table, userId)).toBe(0);
  }
});
