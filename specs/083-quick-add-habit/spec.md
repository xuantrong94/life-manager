# Feature Specification: Thêm nhanh — Ghi nhận thói quen

**Feature Branch**: `083-quick-add-habit`

**Created**: 2026-12-05

**Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications

### Session 2026-12-05
- Q: Phạm vi? → A: Mục "Ghi nhận thói quen", rà ngày mặc định cả menu, lỗi hydration nút "+"
- Q: Thao tác? → A: Sheet chọn thói quen rồi mở HabitLogSheet
- Q: Ghi chú? → A: Giữ chuyển sang /notes/new (ngoại lệ của "không rời trang")
- Q: Ngày? → A: Bản ghi thói quen luôn cho hôm nay
- Q: Tải dữ liệu? → A: Khi mở mục Thói quen
- Q: Kiểm thử? → A: Unit, DB, trình duyệt

## Requirements *(mandatory)*

- **FR-001**: Mục "Ghi nhận thói quen" mở sheet liệt kê thói quen chưa lưu trữ của người đăng nhập kèm tiến độ kỳ; chọn một thói quen mở biểu mẫu ghi nhận, lưu mà không rời trang.
- **FR-002**: Ghi xong có toast Hoàn tác như tab Hôm nay; trang đang đứng cập nhật số liệu.
- **FR-003**: Sheet chọn có trạng thái đang tải, chưa có thói quen, tải lỗi kèm "Thử lại"; mất mạng thì không ghi.
- **FR-004**: Biểu mẫu mở từ "+" mặc định ngày hôm nay hoặc ngày đang xem (Việc, Sự kiện, Giao dịch).
- **FR-005**: Nút "+" không gây lỗi hydration khi bấm trước lúc dữ liệu tải xong.
