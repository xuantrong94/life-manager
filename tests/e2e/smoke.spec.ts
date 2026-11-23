import { expect, test } from "@playwright/test";

test("trang giữ chỗ hiển thị tên Life Manager", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Life Manager" }),
  ).toBeVisible();
});
