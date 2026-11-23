---
id: feat-0008
type: feat
epic: "1"
story: "1.1"
title: "Khởi tạo dự án Next.js 16"
description: "Dựng dự án Next.js 16 (TypeScript strict, Tailwind 4, shadcn/ui, ESLint + Prettier, Vitest, Playwright) chạy được; cn() ở src/lib/cn.ts, trang giữ chỗ, font Be Vietnam Pro."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR1, AR12]
created: 2026-11-23 13:05
closed: 2026-11-23 13:18
closed_by: agent
speckit_dir: specs/004-init-nextjs-project
---

# feat-0008 — Khởi tạo dự án Next.js 16

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Dựng dự án Next.js 16 (TypeScript strict, Tailwind 4, shadcn/ui, ESLint + Prettier, Vitest, Playwright) chạy được; cn() ở src/lib/cn.ts, trang giữ chỗ, font Be Vietnam Pro.

## 2. Yêu cầu thô
Tạo task 1.1 (Story 1.1 — Khởi tạo dự án, Epic 1).

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23 (Spec Kit làm rõ, người dùng trả lời): pnpm hỏng → (cập nhật 2026-11-23, người dùng: "Cập nhật spec feat-0008 theo pnpm Homebrew") shim hỏng đã được người dùng gỡ và sao lưu ở ~/pnpm-shim-backup; dùng pnpm 12.3.4 của Homebrew, không cài pnpm toàn cục; lint → ESLint + Prettier; cn() → src/lib/cn.ts (alias shadcn, đăng ký fn:cn, thêm vào locations.md); phạm vi → tối thiểu (trang giữ chỗ (site)/page.tsx, chỉ thư mục có file, Playwright cấu hình + test khói không tải trình duyệt, pnpm test chỉ Vitest).
Đối chiếu trùng lặp (registry find: khởi tạo dự án, cn, layout, test, font): route:/ planned (Dashboard) dùng lại cho trang giữ chỗ; không có mục cn/font/cấu hình → tạo mới.

## 4. Phân tích và gợi ý
Phân tích: (1) pnpm: shim hỏng đã được người dùng gỡ; bản Homebrew 12.3.4 dùng được, còn pnpm của corepack (/usr/local/bin) đang treo nên cần PATH ưu tiên Homebrew; task không đổi gì ngoài thư mục dự án; (2) create-next-app có thể ghi AGENTS.md/CLAUDE.md hoặc đòi thư mục trống → scaffold ở thư mục tạm rồi chép có chọn lọc; (3) hàm cn() là hàm dùng chung đầu tiên: đăng ký registry, đặt vị trí chuẩn trong locations.md, có test Vitest (AD-6 tinh thần); (4) next/font/google cần mạng lúc build (rủi ro build offline); (5) route:/ planned (Dashboard) chuyển active bằng trang giữ chỗ để registry check không báo page.tsx chưa đăng ký; Story 6.1 sẽ thay nội dung; (6) chuỗi trên trang giữ chỗ chỉ là tên thương hiệu "Life Manager" để không vi phạm AD-8 trước Story 1.2; (7) không code ứng dụng nào ngoài khung; cần mạng để cài gói (người dùng đã duyệt task).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| route:/ (planned, Dashboard, src/app/(site)/page.tsx) | trang giữ chỗ tại cùng file | giống: cùng đường dẫn và file; khác: nội dung giữ chỗ, Story 6.1 làm Dashboard thật | cao | Tái sử dụng | chuyển route:/ từ planned sang active bằng chính file này | Tối thiểu, đúng thứ cần (Recommended) |
| (không có mục nào khớp cn / classnames) | fn:cn tại src/lib/cn.ts | không có hàm tương đương trong registry | cao | Tạo mới | shadcn/ui cần hàm gộp class; mặc định ở utils.ts bị cấm nên đặt cn.ts và ghi vào locations.md | Đặt cn() ở src/lib/cn.ts (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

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

## 7. Xác nhận của người dùng
Xác nhận, tạo task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit hỏi 4 câu làm rõ (pnpm, lint, cn(), phạm vi) và tra registry

## 8. Phạm vi và tiêu chí chấp nhận
- Cho máy sạch, khi chạy `pnpm install && pnpm dev`, thì trang mặc định tải được ở `localhost` (kiểm bằng yêu cầu HTTP tới trang).
- Cho dự án vừa khởi tạo, khi chạy `pnpm test`, `pnpm lint`, `pnpm build`, thì cả ba xanh.
- Cho cấu trúc thư mục, khi so với Structural Seed ở phần đã có file, thì khớp; font Be Vietnam Pro nạp qua `next/font`; không có thư mục `utils/`, `helpers/`, `common/`, `misc/`.
- Cho phiên bản thư viện đã cài, khi hoàn tất, thì số thật được ghi vào mục Stack của ARCHITECTURE-SPINE.md.
- Cho `cn()` ở `src/lib/cn.ts`, khi chạy Vitest, thì test xanh; registry có `fn:cn` và `route:/` ở trạng thái active; `registry.py check` xanh.
- Không ghi đè AGENTS.md, docs/, _bmad*, .claude/, .specify/; Playwright chưa tải trình duyệt.

## 9. Checklist
- [x] Xác nhận pnpm 12.3.4 (Homebrew) dùng được với PATH ưu tiên Homebrew; không cài pnpm toàn cục
- [x] Scaffold Next.js 16 ở thư mục tạm và chép có chọn lọc (không ghi đè tài liệu và cấu hình quy trình)
- [x] TypeScript strict, packageManager, scripts (dev, build, start, lint, format, test, test:e2e)
- [x] ESLint + Prettier cấu hình; pnpm lint xanh
- [x] shadcn/ui (components.json, alias utils → @/lib/cn); src/lib/cn.ts và test Vitest
- [x] Vitest chạy; Playwright cấu hình + test khói (không tải trình duyệt)
- [x] Font Be Vietnam Pro qua next/font, layout html lang="vi", trang giữ chỗ (site)/page.tsx
- [x] .gitignore; ghi phiên bản thật vào mục Stack của ARCHITECTURE-SPINE.md
- [x] Registry: add fn:cn, add route:/ (planned → active); thêm dòng cn vào locations.md
- [x] Kiểm: pnpm dev tải được trang, pnpm test, pnpm lint, pnpm build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:cn
~ route:/

## 11. Nhật ký task
- 2026-11-23 13:05 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 13:15 · note · Cập nhật theo yêu cầu người dùng ("Cập nhật spec feat-0008 theo pnpm Homebrew"): thay bước sửa shim và cài pnpm 10 toàn cục bằng dùng pnpm 12.3.4 của Homebrew với PATH ưu tiên Homebrew (corepack pnpm đang treo); packageManager pnpm@12.3.4; không đổi phạm vi khác.
- 2026-11-23 13:17 · started · ready → in-progress
- 2026-11-23 13:18 · review · in-progress → review
- 2026-11-23 13:18 · done · Khởi tạo dự án Next.js 16 (TS strict, Tailwind 4, ESLint+Prettier, Vitest, Playwright, cn(), font Be Vietnam Pro, trang giữ chỗ)

## 12. Kết quả và Report
Dựng Next.js 16.4.6 (React 19.3, TS strict, Tailwind 4.3.3, ESLint+Prettier, Vitest 5, Playwright cấu hình không tải trình duyệt), components.json (alias utils → @/lib/cn), src/lib/cn.ts + test, font Be Vietnam Pro (html lang="vi"), trang giữ chỗ (site)/page.tsx. Kiểm: pnpm test (2 test), lint, build xanh; pnpm dev trả 200 có "Life Manager"; registry check, validate xanh. Ghi phiên bản thật vào Stack của ARCHITECTURE-SPINE.md; thêm dòng cn vào locations.md. Lệch: ESLint ignore thêm các thư mục quy trình/tài liệu; Node máy là v26.11.1 (spine ghi 24 LTS, đã ghi số thật). Test e2e chưa chạy (không cài trình duyệt, theo phạm vi).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát: không phát hiện; chưa chạy bmad-code-review đa tác tử

