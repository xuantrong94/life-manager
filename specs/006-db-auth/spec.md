# Đặc tả: Story 1.3 — Cơ sở dữ liệu, đăng ký và đăng nhập

**Thư mục spec**: `specs/006-db-auth`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Đã làm rõ (chờ người dùng xác nhận tạo task)
**Đầu vào**: "Tạo task tiếp theo" — Story 1.3 của Epic 1 (FR-1; phủ AR2, AR3, AR11, AR12, NFR-3, UX-DR14).

## Clarifications

### Session 2026-11-23
- Q: Chia task? → A: 1 task trọn story 1.3.
- Q: Được chạy Docker local? → A: Có; `docker compose up -d` (postgres:17) để migrate và kiểm thử thật.
- Q: Trường biểu mẫu? → A: Email + mật khẩu, thêm tên hiển thị khi đăng ký; mật khẩu tối thiểu 8 ký tự; không xác minh email, không quên/đổi mật khẩu.
- Q: Kiểm thử tự động? → A: Vitest cho logic/Zod; đăng ký/đăng nhập kiểm tay bằng curl với server dev + DB Docker.
- Q: Trùng registry? → A: Tái sử dụng các mục planned (4 bảng, fn:requireUser, route /login, /register, /api/auth/[...all], FR-1).

## Câu chuyện
Là người dùng mới, tôi đăng ký và đăng nhập bằng email để có không gian dữ liệu riêng.

## Yêu cầu chức năng
- **FR-001**: Docker Compose + `.env.example` (không bí mật thật); `docker compose up -d && pnpm db:migrate` tạo 4 bảng `users`, `sessions`, `accounts`, `verifications`; `lib/db.ts` kết nối được.
- **FR-002**: Trang đăng ký tạo tài khoản và đăng nhập; mật khẩu băm.
- **FR-003**: `proxy.ts` chuyển người chưa đăng nhập về `/login` rồi quay lại trang cũ; `requireUser()` kiểm lại ở server.
- **FR-004**: Sai thông tin → lỗi chung không lộ email tồn tại; cookie `HttpOnly`, `Secure` (production), `SameSite`.
- **FR-005**: Điện thoại 390px: bàn phím không che nút chính; đăng xuất hủy phiên.

## Giả định
- Migration đầu tiên sinh bằng `drizzle-kit generate` (AD-9); id/cột theo `data-model.md`.
- Giọng tiếng Việt thân thiện ("bạn"), chuỗi qua `t()` (AD-8).
