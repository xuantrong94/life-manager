Phạm vi: khởi tạo dự án; không code nghiệp vụ. Vị trí theo docs/project-state/locations.md.
Tiền đề: shim hỏng ~/Library/pnpm/bin/pnpm đã được người dùng gỡ (sao lưu ~/pnpm-shim-backup); dùng pnpm 12.3.4 của Homebrew (`/opt/homebrew/bin/pnpm`). `pnpm` mặc định có thể rơi vào corepack (/usr/local/bin/pnpm, đang treo), nên mọi lệnh trong task chạy với `PATH` có `/opt/homebrew/bin` đứng trước (hoặc gọi đường dẫn tuyệt đối) và bọc giới hạn thời gian ở lần thử đầu; không cài pnpm toàn cục.
1. Scaffold Next.js 16 (App Router, TypeScript, Tailwind v4, `src/`, alias `@/*`, ESLint) trong thư mục tạm bằng pnpm, chép có chọn lọc vào dự án (không ghi đè AGENTS.md, docs/, _bmad*, _bmad-output/, .claude/, .specify/, design-system/, specs/, scripts/, agents/, CHANGELOG.md).
2. `tsconfig.json` strict; thêm `packageManager` (`pnpm@12.3.4`); scripts: dev, build, start, lint, format, test (vitest run), test:e2e (playwright test).
3. ESLint (flat config, eslint-config-next) + Prettier (+ eslint-config-prettier); `pnpm lint` chạy eslint; `pnpm format` chạy prettier.
4. shadcn/ui: `components.json` với alias utils → `@/lib/cn`; không tạo `src/components/ui` rỗng (shadcn tạo khi thêm component); `src/lib/cn.ts` (`cn()` dùng clsx + tailwind-merge) và `tests/unit/cn.test.ts` (Vitest).
5. Vitest (`vitest.config.ts`, môi trường node, alias `@`), Playwright (`playwright.config.ts`, `tests/e2e/smoke.spec.ts`; không cài trình duyệt).
6. Font Be Vietnam Pro qua `next/font/google` trong `src/app/layout.tsx` (html lang="vi", gán biến CSS cho Tailwind); trang giữ chỗ `src/app/(site)/page.tsx` chỉ hiển thị tên "Life Manager".
7. `.gitignore`; ghi số phiên bản thật vào bảng Stack của ARCHITECTURE-SPINE.md.
8. Registry (trong task, bằng registry.py): `add --id fn:cn --name cn --sig "cn(...inputs: ClassValue[]): string" --desc "Gộp tên lớp CSS (clsx + tailwind-merge) cho shadcn/ui" --file src/lib/cn.ts` (đã tra find: không có mục tương tự); `add --id route:/ --file "src/app/(site)/page.tsx"` (planned → active). Thêm dòng vào locations.md: "Gộp tên lớp CSS (`cn`) → `src/lib/cn.ts`".
9. Kiểm: `pnpm install && pnpm dev` (khởi động nền, truy cập localhost, dừng tiến trình), `pnpm test`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py`.
Không tạo: `utils/`, `helpers/`, `common/`, `misc/`, thư mục features rỗng, `.env.example` (Story 1.3), kết nối DB, đăng nhập.
