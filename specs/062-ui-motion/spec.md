# Feature Specification: Animation và phản hồi vi mô (Story 7.5)

**Created**: 2026-12-02

**Status**: Draft

## Clarifications

### Session 2026-12-02

- Q: Hiệu ứng? → A: Nội dung hiện dần, vạch active trượt, biểu đồ vẽ một lần, fade khi chuyển trang
- Q: Phạm vi? → A: Khung và trang chủ
- Q: Tần suất? → A: Mỗi lần mở trang; không chạy lại khi tick, đổi tab, làm mới dữ liệu
- Q: Thư viện? → A: framer-motion chỉ ở chỗ CSS không làm được
- Q: Rê, chạm? → A: Đổi viền; chạm mờ nhẹ
- Q: Trạng thái? → A: Chỉ nội dung thật có hiệu ứng
- Q: Duyệt bản chạy thử? → A: Ưng, giữ nguyên

## User Scenarios & Testing

1. **Given** giảm chuyển động bật, **When** mở trang chủ và đổi trang, **Then** không có chuyển động nào.
2. **Given** đang ở trang chủ, **When** tick một Việc, **Then** thẻ và biểu đồ không chạy lại hiệu ứng.
