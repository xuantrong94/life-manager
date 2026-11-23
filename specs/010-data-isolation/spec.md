# Đặc tả: Story 1.4 — Cách ly dữ liệu giữa người dùng

**Thư mục spec**: `specs/010-data-isolation`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "tạo task tiếp theo" — Story 1.4 của Epic 1 (FR-2; AR3, AR4, NFR-3). Task `ui: no`.

## Clarifications
Phỏng vấn 2 vòng (bảng trong `qa.md`): khuôn gồm ActionResult + ownedBy + tài liệu mẫu; bảng thử tạo lúc chạy test; `pnpm test:db` riêng; luật ESLint cấm import `@/lib/db`; ca biên đủ bốn nhóm; mã mới ở `src/lib/action-result.ts` và `src/lib/ownership.ts`; giả danh user bằng `vi.mock`; ghi quy định chạy `test:db` vào khuôn.

## Câu chuyện
Là người dùng, tôi chỉ thấy dữ liệu của chính mình để thông tin cá nhân không bị lộ.

## Yêu cầu chức năng
- **FR-001**: có khuôn truy vấn (`requireUser()` + lọc `user_id` qua `ownedBy`) và khuôn Server Action (Zod, trả `{ ok, data | error }` với `message` tiếng Việt) làm mẫu cho mọi feature.
- **FR-002**: có test tự động hai tài khoản A và B trên Postgres thật: A không đọc/ghi/xóa được bản ghi của B kể cả khi đoán id; test dùng lại được cho các epic sau.
- **FR-003**: `pnpm lint` báo lỗi khi import `@/lib/db` ngoài `queries.ts`, `actions.ts`, `auth.ts` (và `src/db`, `tests`).
- **FR-004**: `docs/khuon-feature.md` có ví dụ đầy đủ và quy định chạy `pnpm test:db` khi đụng `queries.ts`/`actions.ts`.

## Giả định
- Không có bảng nghiệp vụ mới, không migration; bảng thử chỉ tồn tại trong database `life_manager_test` lúc chạy `test:db`.
- Action auth (`loginAction`…) giữ nguyên; `requireUser` giữ nguyên.
