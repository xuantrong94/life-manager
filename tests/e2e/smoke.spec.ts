import { expect, test } from "@playwright/test";

test("chưa đăng nhập thì chuyển về /login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login\?next=%2F/);
});
