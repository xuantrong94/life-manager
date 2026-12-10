import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // AD-1: chỉ queries.ts, actions.ts và auth.ts được dùng db (mọi truy vấn qua requireUser + ownedBy).
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/lib/db", "**/lib/db"],
              message:
                "Chỉ queries.ts, actions.ts và auth.ts được import db (AD-1). Xem docs/khuon-feature.md.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/features/**/queries.ts",
      "src/features/**/actions.ts",
      "src/lib/auth.ts",
      "src/db/**",
    ],
    rules: { "no-restricted-imports": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-e2e/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // chỉ lint mã nguồn: bỏ qua thư mục quy trình, tài liệu, script
    "_bmad*/**",
    ".claude/**",
    ".specify/**",
    "agents/**",
    "design-system/**",
    "docs/**",
    "scripts/**",
    "specs/**",
    "coverage/**",
  ]),
]);

export default eslintConfig;
