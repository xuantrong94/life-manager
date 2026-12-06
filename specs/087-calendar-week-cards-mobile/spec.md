# Feature Specification: Lịch — tuần 7 card trên điện thoại

**Feature Branch**: `087-calendar-week-cards-mobile` · **Created**: 2026-12-06 · **Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications
### Session 2026-12-06
- Q: Điện thoại hiển thị thế nào? → A: Theo tuần, 7 card xếp chồng, ‹ › và ô chọn ngày
- Q: Tháng và Hôm nay? → A: Mobile chỉ tuần, giữ Hôm nay
- Q: Card? → A: Tóm tắt, chạm mở drawer chi tiết ngày (feat-0088)

## Requirements
- **FR-001**: Dưới 768px hiện 7 card của tuần chứa ngày đang xem; từ 768px giữ lưới.
- **FR-002**: Card tóm tắt tối đa 3 mục + "+n mục", "Trống", nhấn hôm nay, theo chip lọc.
- **FR-003**: Điều khiển ‹ tuần trước, ô chọn ngày, tuần sau ›, "Hôm nay"; ẩn Tháng/Tuần.
- **FR-004**: Chạm card mở chi tiết ngày của feat-0088.
