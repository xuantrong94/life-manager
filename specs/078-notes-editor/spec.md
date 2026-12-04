# Feature Specification: Ghi chú — Soạn Ghi chú

**Feature Branch**: `078-notes-editor`

**Created**: 2026-12-04

**Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications

### Session 2026-12-04
- Q: Phạm vi? → A: CRUD, xem trước, tự lưu, mục "Ghi chú" ở menu "+"; loại 5.5 và 5.6
- Q: Markdown? → A: react-markdown + GFM
- Q: Cột bảng? → A: Chỉ title, content (cùng user_id, deleted_at)
- Q: Tiêu đề? → A: Bắt buộc; rời trang khi thiếu tiêu đề mà đã gõ nội dung thì hỏi "Bỏ thay đổi?"
- Q: Lưu lỗi? → A: Giữ chữ, tự thử lại
- Q: Bố cục? → A: Trang riêng; dưới 1024px tab Soạn/Xem trước, từ 1024px hai cột (design/quyet-dinh-thiet-ke.md)

## Requirements *(mandatory)*

- **FR-001**: `/notes` liệt kê ghi chú của người dùng đang đăng nhập.
- **FR-002**: Tạo, sửa ở `/notes/new` và `/notes/[id]`; xóa mềm có Hoàn tác 6 giây.
- **FR-003**: Xem trước markdown (GFM), không chạy HTML thô.
- **FR-004**: Tự lưu sau 800ms ngừng gõ, hiện "Đã lưu"; chỉ lưu khi có tiêu đề.
- **FR-005**: Lưu lỗi hoặc mất mạng thì giữ chữ, báo "Chưa lưu · Thử lại", tự lưu lại; cảnh báo khi rời trang.
- **FR-006**: Mục "Ghi chú" ở menu "+" mở `/notes/new`.
- **FR-007**: Giới hạn tiêu đề 200, nội dung 20.000 ký tự, kiểm cả ở máy chủ; danh sách sửa gần nhất đứng đầu.
