import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Chỉ để chạy thủ công bộ mẫu AI (có tính phí); không nằm trong vitest mặc định hay CI.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("../../src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["scripts/meals/*.sample.ts"],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
