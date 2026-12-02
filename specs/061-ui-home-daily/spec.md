# Feature Specification: Lịch, To-do, Thực đơn tối và tab điện thoại (Story 7.4)

**Created**: 2026-12-02

**Status**: Draft

## Clarifications

### Session 2026-12-02

- Q: Dòng hóa đơn? → A: Mở trang hóa đơn
- Q: Phân biệt chấm? → A: Sự kiện tròn, Hóa đơn vuông
- Q: Tab điện thoại? → A: Hôm nay, Thu chi, Lịch tháng; không nhớ; ẩn tab Thu chi khi hàng biểu đồ trống hẳn
- Q: Thực đơn tối rỗng? → A: Ẩn thẻ
- Q: Checkbox? → A: Đổi bên trong TodoCheckbox
- Q: Tablet? → A: Một cột: To-do, Thực đơn, Lịch
- Q: Duyệt mockup? → A: Ưng, giữ nguyên

## User Scenarios & Testing

1. **Given** tháng 12/2026, **Then** ngày 30/11 và 1–10/01 được làm nhạt.
2. **Given** điện thoại, **When** chọn "Lịch tháng", **Then** chỉ lịch hiện dưới hàng thẻ.
3. **Given** mất mạng, **When** tick một Việc, **Then** không đổi trạng thái và có toast.
