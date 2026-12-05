# Bug: Nút "+" không dùng được khi trang còn đang tải

**Created**: 2026-12-05 · **Status**: Draft (chờ mã phê duyệt)

## Clarifications
### Session 2026-12-05
- Q: Phạm vi? → A: Cả hai lỗi ở 390, 768, 1280
- Q: Cách sửa? → A: Một nút cố định, dữ liệu đổ vào sau
- Q: Giao dịch khi chưa có dữ liệu? → A: Báo đang tải, tự mở khi xong
- Q: Truy vấn lỗi? → A: Nút vẫn dùng được, Giao dịch báo không tải được
- Q: Kiểm thử? → A: Kịch bản trình duyệt và kiểm tự động

## Requirements
- **FR-001**: Nút "+" đang hiện bấm được ngay cả khi dữ liệu của nó chưa tải xong.
- **FR-002**: Sheet đã mở từ "+" không bị đóng khi dữ liệu tới.
- **FR-003**: Chọn "Giao dịch" khi chưa có dữ liệu thì báo đang tải và tự mở biểu mẫu khi có; tải lỗi thì báo và mời tải lại trang.
