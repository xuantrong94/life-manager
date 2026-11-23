import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Đọc .env (KEY=VALUE) để có DATABASE_URL của máy dev; test chạy trên database riêng life_manager_test.
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trimStart().startsWith("#") && !(m[1] in process.env)) {
      process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
    }
  }
}
const base = process.env.DATABASE_URL;
if (!base) {
  throw new Error(
    "Thiếu DATABASE_URL: sao chép .env.example thành .env rồi chạy lại pnpm test:db.",
  );
}
process.env.ADMIN_DATABASE_URL = base; // globalSetup chạy ở tiến trình chính, cần URL quản trị
const testUrl = new URL(base);
testUrl.pathname = "/life_manager_test";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/db/**/*.test.ts"],
    globalSetup: ["tests/db/global-setup.ts"],
    env: { DATABASE_URL: testUrl.toString() },
    // Các file test dùng chung một database nên chạy lần lượt.
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
