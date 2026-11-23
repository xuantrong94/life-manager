# Đặc tả: Story 1.5 (task A) — Khung điều hướng di động trước, token và banner mất mạng

**Thư mục spec**: `specs/011-app-shell`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "tạo task tiếp theo" — Story 1.5 của Epic 1 (không FR; phủ UX-DR1, UX-DR2, UX-DR3, UX-DR7, UX-DR10, UX-DR12, UX-DR13, AR9, NFR-1, NFR-4, NFR-7). Task A trong hai task của story. Task `ui: yes`.

## Clarifications
Phỏng vấn 4 vòng (bảng trong `qa.md`); mockup `design/mockup.html` (dựng tay, đã đo tương phản, đã sửa lỗi nhãn tab 4,27:1) và `design/ui-ux-pro-max.md`.

## Câu chuyện
Là người dùng điện thoại, tôi có khung điều hướng một tay và giao diện nhất quán để mọi khu vực dùng chung.

## Yêu cầu chức năng
- **FR-001**: layout `(site)` có tab bar dưới 5 mục (Trang chủ, Lịch, To-do, Thu chi, Thêm) cao 64px + safe-area iPhone; nút "+" nổi 56px không che nội dung; từ 768px thanh bên thu gọn 96px; từ 1024px thanh bên 240px + thanh trên (tìm kiếm, "+ Thêm").
- **FR-002**: "Thêm" là trang `/more` (Thói quen, Thực đơn, Ghi chú, Tìm kiếm, Cài đặt, Đăng xuất); Đăng xuất cũng ở cuối thanh bên.
- **FR-003**: 8 khu vực (`/calendar`, `/todo`, `/finance`, `/habits`, `/meals`, `/notes`, `/search`, `/settings`) và `/` có trang giữ chỗ dùng khung + EmptyState "Khu vực này đang được chuẩn bị. Bạn quay lại sau nhé.".
- **FR-004**: toàn bộ token DESIGN.md vào `globals.css` (`@theme`) sáng/tối theo hệ thống; thêm `ink-yellow-dark`; không hard-code màu.
- **FR-005**: banner "Không có kết nối…" + `useOnline` (React context); chưa chặn nút nào.
- **FR-006**: trợ năng: link "Bỏ qua tới nội dung", `nav` có `aria-label`, `aria-current`, icon kèm chữ, vùng chạm ≥ 44px, chữ phóng 200%, `prefers-reduced-motion`.

## Giả định
- Nút "+" chưa mở gì cho đến task B (Card, Chip, ProgressBar, Sheet, Skeleton, Toast, QuickAddSheet).
- Chưa có phụ thuộc mới; form đăng nhập/đăng ký không dùng khung này.
