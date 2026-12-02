# Feature Specification: Lời chào, ảnh theo buổi và bốn thẻ chỉ số (Story 7.2)

**Created**: 2026-12-02

**Status**: Draft

## Clarifications

### Session 2026-12-02

- Q: Thẻ Thực đơn? → A: Giữ thẻ cũ đến Story 7.4
- Q: Dòng tóm tắt? → A: Việc, sự kiện, bữa tối; phần không có dữ liệu thì ẩn
- Q: Thẻ rỗng? → A: Ẩn; cả bốn rỗng thì ẩn hàng thẻ
- Q: Người dùng mới? → A: Hướng dẫn hiện ngay trang chủ, làm trọn ở Story 7.6; nút popup là task khác
- Q: Bố cục? → A: Theo mockup
- Q: Ảnh? → A: 5 file theo buổi, thiếu thì nền pastel
- Q: Duyệt mockup? → A: Ưng, giữ nguyên

## User Scenarios & Testing

1. **Given** có ngân sách và chi vượt, **Then** thẻ Thu chi ghi "Vượt X" và thanh đỏ.
2. **Given** không có thói quen Đọc sách nhưng có hóa đơn đến hạn trong 7 ngày, **Then** thẻ Đọc sách & Nhắc chỉ hiện dòng hóa đơn và mở Thu chi.
3. **Given** cả bốn thẻ rỗng, **Then** không còn hàng thẻ.
