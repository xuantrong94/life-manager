/**
 * Môi trường e2e: cổng riêng, database riêng trên máy và Gemini giả. Không dùng giá trị trong `.env`
 * (nơi có thể trỏ tới database từ xa và khóa thật).
 */
export const APP_PORT = 3101;
export const APP_URL = `http://localhost:${APP_PORT}`;
export const FAKE_GEMINI_PORT = 3199;
export const FAKE_GEMINI_URL = `http://127.0.0.1:${FAKE_GEMINI_PORT}`;

export const E2E_DATABASE_URL =
  process.env.E2E_DATABASE_URL ??
  "postgresql://life_manager:life_manager_dev@localhost:5432/life_manager_e2e";

export const FAKE_TELEGRAM_PORT = 3198;
export const FAKE_TELEGRAM_URL = `http://127.0.0.1:${FAKE_TELEGRAM_PORT}`;
export const E2E_CRON_SECRET = "cron-chi-dung-cho-e2e";
export const E2E_TELEGRAM_WEBHOOK_SECRET = "webhook-chi-dung-cho-e2e";
