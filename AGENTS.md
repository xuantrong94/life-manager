# Life Manager — Quy ước cho agent

> Bản dự thảo. Sau này chạy `bmad-project-context` để rà soát/làm mới; không đổi tên file này.

## Dự án
Website tiếng Việt "All in one", nhiều người dùng: Dashboard, Lịch, To-do, Thu chi & hóa đơn, Thói quen (Học tập + Đọc sách), Thực đơn, Ghi chú. Các trang liên thông với nhau; không phải nền tảng plugin, không PWA.

## Giai đoạn v3 — Thông báo/PWA (bổ sung, không thay các quy ước trên)
Từ 2026-12-10 dự án có Epic 9 (thông báo nhắc việc, FR-52 Telegram, FR-53 Web Push). Quy ước "không PWA" vẫn giữ cho mọi phần khác; riêng Web Push được dùng **một service worker tối thiểu** (`public/sw.js`, chỉ xử lý `push` và `notificationclick`) và **một web app manifest tối thiểu** (`display: standalone`, tên, biểu tượng) vì iPhone chỉ cho nhận thông báo khi trang được Thêm vào Màn hình chính và mở như một web app. Vẫn không bộ nhớ đệm trang, không ngoại tuyến, không nút cài đặt tùy biến. Mọi kênh thông báo dùng chung danh mục loại thông báo, giờ yên lặng và nhật ký chống trùng của `src/features/notifications`; không gửi Thu chi, Ghi chú hay dữ liệu sức khỏe.

## Ngôn ngữ
- **Mọi tài liệu sinh ra viết bằng tiếng Việt có dấu** (thuật ngữ kỹ thuật giữ tiếng Anh). Tên file theo chuẩn BMAD giữ tiếng Anh.
- Giao diện người dùng tiếng Việt; chuỗi văn bản tách khỏi code (`src/lib/i18n/vi.ts`).

## Luật quy trình
Nguồn luật: [`.specify/memory/constitution.md`](.specify/memory/constitution.md). Quy trình, bảng trạng thái, lệnh: [`docs/quy-trinh-task.md`](docs/quy-trinh-task.md).
- Không có task `in-progress` thì không sửa mã nguồn (hook chặn).
- Không có phỏng vấn của Spec Kit và đối chiếu registry thì không tạo task.
- Tra registry trước khi tạo hàm/hằng/route/module/bảng: `docs/project-state/INDEX.md`, `python3 scripts/work/registry.py find <từ khóa>`.
- Mọi việc đi qua skill `bmad-task`.

## Nguồn sự thật (BMad Method v6.12.4)
- Kế hoạch: `_bmad-output/planning-artifacts/` (brief, PRD, UX `DESIGN.md` + `EXPERIENCE.md`, `architecture/…/ARCHITECTURE-SPINE.md` + `data-model.md`, `epics.md`).
- Tri thức dự án: `docs/` (mục lục `docs/index.md`).
- Giao diện: skill UI UX Pro Max và `design-system/life-manager/MASTER.md`; **mobile-first**; `DESIGN.md` thắng khi lệch.

## Quy tắc kỹ thuật
Stack: Next.js 16 App Router, TypeScript strict, Tailwind v4 + shadcn/ui, PostgreSQL + Drizzle, Better Auth. Ràng buộc AD-1…10 (user_id, tiền nguyên VND, UTC/múi giờ, hàm tổng hợp, logic thuần, token màu, chuỗi i18n, migration, quy ước component): xem mục Ràng buộc kỹ thuật trong constitution (gốc: `ARCHITECTURE-SPINE.md`). Không thêm tính năng ngoài phạm vi (Social, Travel, Writing, Speaking, Wishlist) khi chưa được duyệt.

## Agents
Mô tả đầy đủ từng agent: [`agents/README.md`](agents/README.md).

| Agent | Vai trò | File |
|---|---|---|
| bmad-task | Điều phối task, cửa duy nhất để thay đổi dự án | `agents/bmad-task-orchestrator.md` |
| Spec Kit | Làm rõ, đối chiếu trùng lặp, lập task + checklist (không code) | `agents/speckit-clarifier.md` |
| bmad-build | Thực hiện task `in-progress` | `agents/bmad-build.md` |
| bmad-code-review | Rà soát trước khi đóng task | `agents/bmad-code-review.md` |
| Mary / John / Winston / Amelia / Sally | Persona BMAD: phân tích / PRD+epic / kiến trúc / lập trình / UX | `agents/persona-*.md` |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
