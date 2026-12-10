import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // e2e dùng thư mục build riêng để chạy song song với `next dev` của máy dev (khóa theo thư mục).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
