# Feature Specification: Phản hồi tại chỗ thay toast

**Feature Branch**: `090-inline-feedback-replace-toast` · **Created**: 2026-12-06 · **Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications
### Session 2026-12-06
- Q: Cách thay? → A: Giữ API `notify*`, đổi nơi hiển thị; nâng dần từng nơi
- Q: Sau khi Sheet đóng/chuyển trang? → A: InlineFeedback ở trang đích
- Q: Lỗi? → A: Tại chỗ: nút Thử lại + dòng role=alert
- Q: Vị trí khe? → A: Ngay dưới tiêu đề trang, giữ chỗ
- Q: Chuyển trang khi đang đếm Hoàn tác? → A: Phản hồi đi theo sang trang mới
- Q: Sonner? → A: Gỡ `sonner` và `AppToaster` khi xong
- Q: Chuỗi? → A: Dùng lại `*.toasts.*` trong vi.ts

## Requirements
- **FR-001**: Mọi phản hồi `notifyInfo/Error/Offline/Undo/Action` hiện trong khe phản hồi giữ chỗ 36px dưới tiêu đề trang (hoặc trong Sheet đang mở), không còn toast.
- **FR-002**: Một phản hồi mỗi lúc, mới thay cũ; 4 giây, có Hoàn tác 6 giây kèm vòng đếm ngược; tạm dừng khi rê chuột/focus; đi theo khi chuyển trang.
- **FR-003**: Sheet lưu lỗi thì không đóng: nút Lưu thành "Thử lại" và dòng `role="alert"` trong Sheet.
- **FR-004**: Hàng vừa thêm/sửa nháy nền, hàng bị xóa thu gọn (TodoList, TransactionList, NoteList).
- **FR-005**: Gỡ `sonner`, `AppToaster`; DESIGN.md, MASTER.md, epics UX-DR9 ghi phản hồi tại chỗ.
