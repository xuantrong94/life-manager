# Feature Specification: Ghi chú — Ghim, thẻ, tìm kiếm

**Feature Branch**: `080-notes-pin-tags-search`

**Created**: 2026-12-04

**Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications

### Session 2026-12-04
- Q: Phạm vi? → A: Ghim, thẻ, tìm; không có màu ghi chú
- Q: Tìm? → A: Bỏ dấu, lọc ở máy chủ, giữ trên địa chỉ
- Q: Thẻ? → A: Gõ tự do, lọc một thẻ, lưu cùng ghi chú
- Q: Ghim? → A: Nhóm đầu danh sách; ghi chú chưa lưu thì lưu cùng lần tự lưu đầu
- Q: Thiết kế? → A: Duyệt mockup, token theo DESIGN.md
- Q: Kiểm thử? → A: Unit, DB, kiểm tay

## Requirements *(mandatory)*

- **FR-001**: Ghim, bỏ ghim từ menu card và trình soạn; ghim thành nhóm đầu; không đổi thời điểm sửa.
- **FR-002**: Mỗi ghi chú tối đa 10 thẻ, mỗi thẻ 30 ký tự, không trùng không phân biệt hoa thường; có gợi ý thẻ đã dùng.
- **FR-003**: Lọc theo một thẻ và tìm theo tiêu đề, nội dung bỏ dấu; cùng thỏa; giữ ở `?q=`, `?tag=`.
- **FR-004**: Thẻ và ghim của người này không lộ hay sửa được bởi người khác.
