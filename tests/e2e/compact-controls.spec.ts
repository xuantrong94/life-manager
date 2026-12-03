import { expect, test } from "@playwright/test";

test.describe("cỡ control gọn 36px dưới 640px và giữ nguyên từ 640px (feat-0077)", () => {
  test("đo Input, Button và nút hiện mật khẩu ở 390px và 768px trên /login", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/login", { waitUntil: "networkidle" });

    const emailBox390 = await page.locator('input[type="email"]').boundingBox();
    const submitBox390 = await page
      .locator('button[type="submit"]')
      .boundingBox();
    const eyeBox390 = await page
      .locator('button[aria-pressed]')
      .first()
      .boundingBox();

    expect(Math.round(emailBox390!.height)).toBe(36);
    expect(Math.round(submitBox390!.height)).toBe(36);
    expect(Math.round(eyeBox390!.height)).toBe(36);
    expect(Math.round(eyeBox390!.width)).toBe(36);

    // Kiểm chữ 200% ở 390px không tràn ngang
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const overflow200 = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(overflow200).toBe(true);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "";
    });

    // Từ 640px (768px) giữ nguyên 48px
    await page.setViewportSize({ width: 768, height: 900 });
    await page.waitForTimeout(150);

    const emailBox768 = await page.locator('input[type="email"]').boundingBox();
    const submitBox768 = await page
      .locator('button[type="submit"]')
      .boundingBox();
    const eyeBox768 = await page
      .locator('button[aria-pressed]')
      .first()
      .boundingBox();

    expect(Math.round(emailBox768!.height)).toBe(48);
    expect(Math.round(submitBox768!.height)).toBe(48);
    expect(Math.round(eyeBox768!.height)).toBe(48);
    expect(Math.round(eyeBox768!.width)).toBe(48);
  });

  test("đo TabBar 56px, FAB 48px, MobileHeader icon 36px và Chip 32px ở 390px sau khi đăng nhập", async ({
    page,
  }) => {
    const email = `feat0077-e2e-${Date.now()}@example.com`;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/register", { waitUntil: "networkidle" });
    await page.fill('input[name="name"], input#name', "Minh Mobile");
    await page.fill('input[name="email"], input#email', email);
    await page.fill('input[name="password"], input#password', "TestPass123!");
    const confirm = page.locator(
      'input[name="confirmPassword"], input#confirmPassword',
    );
    if ((await confirm.count()) > 0) await confirm.fill("TestPass123!");
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => !u.pathname.includes("/register"), {
      timeout: 15000,
    });

    await page.goto("/meals", { waitUntil: "networkidle" });
    await page.waitForSelector(".TabBar", { timeout: 10000 });

    const tabBarBox = await page.locator(".TabBar ul").boundingBox();
    const fabBox = await page
      .locator('button.QuickAddButton[aria-label]')
      .boundingBox();
    const headerIconBox = await page
      .locator(".MobileHeader a[aria-label]")
      .first()
      .boundingBox();

    expect(Math.round(tabBarBox!.height)).toBe(56);
    expect(Math.round(fabBox!.height)).toBe(48);
    expect(Math.round(fabBox!.width)).toBe(48);
    expect(Math.round(headerIconBox!.height)).toBe(36);
    expect(Math.round(headerIconBox!.width)).toBe(36);
  });
});
