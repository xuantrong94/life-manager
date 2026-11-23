# Đặc tả: Story 1.5 (task B) — Thành phần dùng chung: Card, Chip, ProgressBar, Skeleton, Sheet, Toast, QuickAddSheet

**Thư mục spec**: `specs/012-shared-components`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "Tạo task B" — Story 1.5 task B (sau feat-0014). Phủ UX-DR3, UX-DR7, UX-DR10, UX-DR12, NFR-1, NFR-4, NFR-7; Card/Chip/Toast cũng là nền cho UX-DR5 và UX-DR9 (được phủ chính thức ở story 2.x). Task `ui: yes`.

## Clarifications
Phỏng vấn 4 vòng (`qa.md`); mockup `design/mockup.html` (đã sửa theo phép đo tương phản) và `design/ui-ux-pro-max.md`.

## Câu chuyện
Là người dùng điện thoại, tôi có bộ thành phần nhất quán (thẻ, chip, tiến độ, tải, hộp thêm nhanh, thông báo) và thao tác ghi bị chặn rõ ràng khi mất mạng.

## Yêu cầu chức năng
- **FR-001**: `Card` (6 màu khu vực, icon, tiêu đề, câu phụ, một số, ProgressBar tùy chọn; cả thẻ là liên kết; thẻ rỗng "Chưa có dữ liệu"), `Chip` + `ChipRow`, `ProgressBar` (nhãn chữ, `role="progressbar"`, đổi danger khi vượt), `Skeleton` (+ SkeletonCard, SkeletonRow).
- **FR-002**: `Sheet` (bottom sheet dưới 768px, hộp thoại từ 768px; tiêu điểm, Esc, vuốt xuống, Hủy, hỏi lại "Bỏ thay đổi?" qua `dirty`, nút Lưu dính đáy, tối đa 90%, Back đóng sheet) và `QuickAddSheet` (5 lựa chọn, mỗi lựa chọn đóng menu và hiện toast "Phần này đang được chuẩn bị.").
- **FR-003**: Toast (Sonner): điện thoại nổi trên tab bar, desktop dưới giữa, 4 giây, có Hoàn tác 6 giây, tối đa 1, icon + chữ, `aria-live` polite; hàm `notifyInfo`, `notifyError`, `notifyOffline`, `notifyUndo`.
- **FR-004**: `Button` có `requiresOnline`: mất mạng thì `aria-disabled` (vẫn focus), bấm hiện toast, không chạy hành động; áp cho nút "+", QuickAddSheet và nút gửi đăng nhập/đăng ký.
- **FR-005**: trang `/dev/components` (chỉ dev, production 404) trưng bày thành phần để chụp ảnh và thử tương tác.
- **FR-006**: sửa quy tắc chữ trên pastel trong MASTER.md (chữ luôn ink-primary; ink-* chỉ cho icon và thanh tiến độ).

## Giả định
- Biểu mẫu thật của 5 lựa chọn thuộc story sau; không đổi DB, auth, proxy.
- `OnlineProvider` và `AppToaster` chuyển lên layout gốc để cả trang đăng nhập/đăng ký dùng được.
