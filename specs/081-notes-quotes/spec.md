# Feature Specification: Ghi chú — Câu nói hay

**Feature Branch**: `081-notes-quotes`

**Created**: 2026-12-05

**Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications

### Session 2026-12-05
- Q: Phạm vi? → A: Thêm, sửa, xóa (Hoàn tác), yêu thích; không lọc, tìm, thẻ
- Q: Bố cục? → A: Thẻ câu ngẫu nhiên ở tab Ghi chú, danh sách ở tab Câu nói hay
- Q: Ngẫu nhiên? → A: Mỗi lần mở trang, có "Câu khác" không lặp câu đang hiện
- Q: Biểu mẫu? → A: Sheet/hộp thoại, nội dung 500, nguồn 100, cho trùng
- Q: Thiết kế? → A: Duyệt mockup, token theo DESIGN.md
- Q: Kiểm thử? → A: Unit, DB, kiểm tay

## Requirements *(mandatory)*

- **FR-001**: Thêm, sửa câu (nội dung bắt buộc 1–500, nguồn tùy chọn ≤ 100); xóa có Hoàn tác 6 giây.
- **FR-002**: Đánh dấu, bỏ yêu thích; không đổi thứ tự (mới thêm trước).
- **FR-003**: Tab Ghi chú hiện một câu ngẫu nhiên, "Câu khác"; chưa có câu thì trạng thái rỗng.
- **FR-004**: Câu của người này không đọc hay sửa được bởi người khác.
