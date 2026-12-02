# Feature Specification: Khung giao diện dùng chung mới (Story 7.1)

**Created**: 2026-12-02

**Status**: Draft

**Input**: Epic 7 — áp dụng mockup `specs/057-ui-shadcn-survey/design/` bằng màu dự án và component shadcn.

## Clarifications

### Session 2026-12-02

- Q: Phạm vi Epic 7? → A: Khung dùng chung và trang chủ; task này chỉ làm khung (7.1)
- Q: Dựng khung thế nào? → A: shadcn sidebar, mở rộng thành phần cũ
- Q: Thanh bên? → A: Thu gọn 240↔72px, nút Sáng/Tối, nhóm Tiện ích, thẻ tài khoản có email
- Q: Điện thoại? → A: Thanh đầu mới, ngăn kéo từ avatar, giữ nút tròn "+", tab "Thêm" vẫn mở /more
- Q: Tablet? → A: Thanh bên gọn 72px cố định
- Q: Nút Sáng/Tối? → A: Bật/tắt Sáng ↔ Tối
- Q: Dữ liệu và lỗi? → A: Thu gọn lưu cookie; Thư viện sách mở thói quen Đọc sách đầu tiên hoặc /habits; lỗi lưu giao diện thì hoàn lại và toast
- Q: Duyệt mockup? → A: Ưng, giữ nguyên

## User Scenarios & Testing

1. **Given** desktop, **When** bấm nút thu gọn rồi tải lại trang, **Then** thanh bên vẫn 72px.
2. **Given** điện thoại, **When** chạm avatar, **Then** ngăn kéo mở; Esc hoặc chạm nền đóng và trả tiêu điểm.
3. **Given** giao diện đang sáng, **When** chạm nút Sáng/Tối, **Then** đổi sang tối ngay và được lưu.
