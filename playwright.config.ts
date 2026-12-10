import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";
import {
  APP_PORT,
  APP_URL,
  E2E_DATABASE_URL,
  FAKE_GEMINI_PORT,
  FAKE_GEMINI_URL,
  E2E_CRON_SECRET,
  E2E_TELEGRAM_WEBHOOK_SECRET,
  FAKE_TELEGRAM_PORT,
  FAKE_TELEGRAM_URL,
} from "./tests/e2e/env";

// Máy dev không có Chrome: dùng Cốc Cốc (nhân Chromium) nếu có, không thì Chromium của Playwright.
const COCCOC = "/Applications/CocCoc.app/Contents/MacOS/CocCoc";

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: APP_URL,
    launchOptions: existsSync(COCCOC) ? { executablePath: COCCOC } : {},
  },
  // Không dùng lại server đang chạy: server đó có thể trỏ tới Gemini và database thật.
  webServer: [
    {
      command: `node tests/e2e/fake-gemini.mjs ${FAKE_GEMINI_PORT}`,
      url: FAKE_GEMINI_URL,
      reuseExistingServer: false,
    },
    {
      command: `node tests/e2e/fake-telegram.mjs ${FAKE_TELEGRAM_PORT}`,
      url: `${FAKE_TELEGRAM_URL}/sent`,
      reuseExistingServer: false,
    },
    {
      // Gọi thẳng bằng node: không phụ thuộc bản pnpm nào đang nằm trong PATH.
      command: `node node_modules/next/dist/bin/next dev -p ${APP_PORT}`,
      url: `${APP_URL}/login`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        NEXT_DIST_DIR: ".next-e2e",
        DATABASE_URL: E2E_DATABASE_URL,
        BETTER_AUTH_URL: APP_URL,
        BETTER_AUTH_SECRET: "chi-dung-cho-e2e-tren-may-khong-bi-mat",
        BETTER_AUTH_API_KEY: "",
        GEMINI_API_KEY: "khoa-gia-cho-e2e",
        ASSISTANT_GEMINI_BASE_URL: FAKE_GEMINI_URL,
        TELEGRAM_BOT_TOKEN: "token-gia-cho-e2e",
        TELEGRAM_BOT_USERNAME: "life_e2e_bot",
        TELEGRAM_WEBHOOK_SECRET: E2E_TELEGRAM_WEBHOOK_SECRET,
        TELEGRAM_API_BASE_URL: FAKE_TELEGRAM_URL,
        CRON_SECRET: E2E_CRON_SECRET,
        VAPID_PUBLIC_KEY: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM",
        VAPID_PRIVATE_KEY: "khoa-rieng-gia-cho-e2e",
        VAPID_SUBJECT: "mailto:e2e@example.com",
      },
    },
  ],
});
