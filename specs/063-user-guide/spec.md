# Feature Specification: Hướng dẫn sử dụng cho người mới (Story 7.6)

**Created**: 2026-12-02

**Status**: Draft

## Clarifications

### Session 2026-12-02

- Q: Ai thấy? → A: Người chưa từng tạo gì; Ví, danh mục tạo sẵn không tính
- Q: Vị trí? → A: Thay các khối dưới lời chào
- Q: Hình thức? → A: Ba bước nhanh và accordion từng khu vực
- Q: Ba bước? → A: Việc, ngân sách, thói quen
- Q: Khi nào mất? → A: Có dữ liệu là mất; không nút đóng
- Q: Popup? → A: Task khác; chỉ tách component dùng lại
- Q: Nút trong thẻ? → A: Không nút CTA; cả thẻ là liên kết
- Q: Biểu tượng? → A: Lớn hơn, trong ô bo góc có đệm
- Q: Duyệt mockup? → A: Ưng, lập hồ sơ

## User Scenarios & Testing

1. **Given** tài khoản mới đăng ký, **When** mở trang chủ, **Then** thấy lời chào và hướng dẫn, không thấy lịch, To-do, tab.
2. **Given** người đó thêm một Việc, **When** mở lại trang chủ, **Then** trang chủ bình thường.
3. **Given** người chỉ tham gia một Phòng nấu cùng, **Then** không thấy hướng dẫn.
