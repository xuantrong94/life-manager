# Đặc tả: Story 1.1 — Khởi tạo dự án Next.js

**Thư mục spec**: `specs/004-init-nextjs-project`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Đã làm rõ
**Đầu vào**: "Tạo task 1.1" — Story 1.1 của Epic 1 (không phủ FR; phủ AR1, AR12).

## Clarifications

### Session 2026-11-23
- Q: pnpm trên máy là shim hỏng (gọi lại chính nó, vòng lặp vô hạn) — xử lý thế nào? → A (cập nhật 2026-11-23, người dùng: "Cập nhật spec feat-0008 theo pnpm Homebrew"): người dùng đã tự gỡ shim hỏng (sao lưu ở `~/pnpm-shim-backup`); dùng pnpm 12.3.4 của Homebrew (`/opt/homebrew/bin/pnpm`), không cài pnpm toàn cục. (Lựa chọn trước đó "tự sửa shim, cài pnpm toàn cục" được thay thế.)
- Q: Công cụ lint/format? → A: ESLint + Prettier.
- Q: Hàm `cn()` của shadcn/ui trùng tên bị cấm `utils`? → A: Đặt ở `src/lib/cn.ts` (alias `utils` trong `components.json` trỏ về `@/lib/cn`); đăng ký `fn:cn` vào registry; thêm dòng vào `locations.md`; giữ nguyên luật cấm `utils`.
- Q: Phạm vi trang mặc định, thư mục, Playwright? → A: Tối thiểu: trang giữ chỗ `src/app/(site)/page.tsx` (`route:/` chuyển active), chỉ tạo thư mục đã có file, không tạo thư mục feature rỗng; Playwright cấu hình + một test khói, KHÔNG tải trình duyệt (cần người dùng cho phép khi chạy e2e ở Story 6.10); `pnpm test` chỉ chạy Vitest.

## Câu chuyện
Là lập trình viên, tôi có một dự án Next.js 16 chạy được cùng công cụ kiểm tra để mọi story sau làm trên cùng một nền. *Phủ: AR1, AR12.*

## Yêu cầu chức năng
- **FR-001**: `pnpm install && pnpm dev` MUST phục vụ trang mặc định tải được ở `localhost`.
- **FR-002**: `pnpm test`, `pnpm lint`, `pnpm build` MUST chạy xanh.
- **FR-003**: Cấu trúc thư mục MUST khớp "Structural Seed" của kiến trúc ở phần đã có file; font Be Vietnam Pro MUST nạp qua `next/font`; MUST không có `utils/`, `helpers/`, `common/`, `misc/`.
- **FR-004**: Số phiên bản thật của các thư viện MUST được ghi vào mục Stack của ARCHITECTURE-SPINE.md.
- **FR-005**: TypeScript MUST ở chế độ strict; Tailwind v4 và shadcn/ui MUST được khởi tạo; Vitest MUST chạy một test cho `cn()`; Playwright MUST có cấu hình và một test khói (không chạy trong `pnpm test`).

## Tiêu chí thành công
- **SC-001**: Máy sạch với pnpm cài đúng: `pnpm install && pnpm dev` → trang tải được; ba lệnh test/lint/build xanh.
- **SC-002**: `registry.py check` và `validate.py` xanh sau task; `fn:cn` và `route:/` là `active`.

## Giả định
- Node 24 (máy có v24.20.0); pnpm 12.3.4 (Homebrew). Lệnh `pnpm` mặc định có thể rơi vào corepack (`/usr/local/bin/pnpm`, đang treo) nên task dùng `PATH` có `/opt/homebrew/bin` đứng trước hoặc đường dẫn tuyệt đối; cần mạng để cài gói và tải font lúc build (next/font/google).
- Scaffold bằng thư mục tạm rồi chép vào dự án, để không ghi đè AGENTS.md, docs/, `_bmad*`, `.claude/`, `.specify/`.
- Dự án chưa có git; tạo `.gitignore`.
