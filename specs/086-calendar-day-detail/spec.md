# Feature Specification: Lịch — chi tiết ngày và nhập nhanh Sự kiện

**Feature Branch**: `086-calendar-day-detail` · **Created**: 2026-12-06 · **Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications
### Session 2026-12-06
- Q: Tạo Việc hay Sự kiện? → A: Chỉ Sự kiện (yêu cầu "todo" là nhầm)
- Q: Thao tác? → A: Chạm ô mở hộp thoại (desktop) / drawer (mobile) chi tiết ngày, trong đó có tạo nhanh
- Q: Biểu mẫu? → A: Nhập nhanh ngay trong hộp thoại, cả ngày, màu mặc định; "Thêm chi tiết" mở EventSheet
- Q: Nội dung? → A: Theo chip lọc; mỗi Sự kiện có giờ, ghi chú, màu/loại
- Q: Danh sách dưới lưới? → A: Bỏ; Dashboard giữ nguyên
- Q: Tuần 7 card trên điện thoại? → A: Task riêng, sau task này

## Requirements
- **FR-001**: Chạm/Enter/Space ô ngày trong phạm vi mở chi tiết ngày (dialog ≥768px, drawer <768px).
- **FR-002**: Chi tiết ngày liệt kê Sự kiện và Hóa đơn theo chip đang bật với giờ/cả ngày, lặp, ghi chú 3 dòng, màu, nhãn loại.
- **FR-003**: Nhập nhanh tiêu đề tạo Sự kiện cả ngày, màu mặc định cho ngày đó; "Thêm chi tiết" mở EventSheet điền sẵn.
- **FR-004**: Sửa/xóa/Hoàn tác trong chi tiết ngày; bỏ danh sách dưới lưới; `?edit=` vẫn hoạt động.
- **FR-005**: Trạng thái rỗng, mất mạng, lưu lỗi, tắt hết chip; Esc/Back đóng và trả focus.
