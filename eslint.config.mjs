import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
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
