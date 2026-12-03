# Feature Specification: Ô chọn ngày dùng chung bằng Date Picker shadcn trên toàn app (Story 7.10)

**Created**: 2026-12-03

**Status**: Draft

## Clarifications

### Session 2026-12-03

- Q: Đổi 11 ô ngày sang Date Picker ở đâu? → A: Toàn app (Recommended)
- Q: Đổi 11 ô ngày sang Date Picker ở đâu (một component dùng chung hay chỉ Thu chi)? → A: Toàn app (Recommended)
- Q: Mã đã sắp theo ngày giao dịch, chỉ cùng ngày mới theo lúc thêm. Bạn thấy sai ở đâu? → A: Các giao dịch cùng ngày
- Q: Các giao dịch cùng một ngày xếp theo gì? → A: Thêm giờ giao dịch (Recommended)
- Q: Giao dịch cũ và khoản không nhập giờ xử lý thế nào? → A: Để trống, xếp cuối (Recommended)
- Q: Hai việc này chia task thế nào? → A: 2 task (Recommended)
- Q: Ô ngày không bắt buộc và ô có giới hạn min/max xử lý thế nào? → A: Giữ đúng hành vi (Recommended)
- Q: Ô giờ giao dịch hoạt động thế nào? → A: Gọn (Recommended)
- Q: Thêm cột giờ cho phép trống bằng migration, dùng lại Server Action và truy vấn hiện có (lọc theo user). Kiểm thử gì? → A: Chỉ Vitest và kiểm tay
- Q: Kiểm thử gì? → A: Chỉ Vitest và kiểm tay
- Q: Chuẩn chung: dùng bàn phím được, ô ngày >= 44px. Đồng ý? → A: Đồng ý (Recommended)
- Q: Chuẩn chung: màu theo token sáng/tối. Đồng ý? → A: Đồng ý (Recommended)
- Q: Chuẩn chung: chữ tiếng Việt ("Chọn ngày"), lỗi hiện dưới ô như cũ. Đồng ý? → A: Đồng ý (Recommended)
- Q: Chuẩn chung: không ảnh hay banner. Đồng ý? → A: Đồng ý (Recommended)
- Q: Cần cài popover, calendar, react-day-picker; lịch trong ngăn kéo điện thoại dễ lỗi. Thứ tự làm? → A: Date Picker trước (Recommended)
- Q: Mockup: lịch tuần từ thứ Hai, chọn nhanh tháng/năm, "Xoá ngày", ô giờ cạnh ô ngày, trong ngày giờ mới ở trên, khoản không giờ ở cuối. Duyệt không? → A: Duyệt

## User Scenarios & Testing

- Không còn `type="date"` trong `src/` (ngoài `components/ui/`).
- Ngày chọn trên lịch lưu đúng ngày đó; ngày ngoài giới hạn không chọn được.
- Mở lịch trong sheet ở điện thoại và hộp thoại desktop: chọn, đóng, Esc, tiêu điểm đúng.
- Loại trừ: ô giờ, chọn khoảng ngày, gõ tay ngày, điều hướng tháng/ngày trên trang.

## Requirements

- Thêm `src/components/ui/popover.tsx`, `calendar.tsx` (dependency `react-day-picker`).
- Tạo `src/components/shared/DatePicker.tsx`: nhận `id`, `value` (YYYY-MM-DD hoặc rỗng), `onChange`, `min`, `max`, `clearable`, `aria-invalid`, `aria-describedby`; hiện dd/mm/yyyy, "Chọn ngày" khi rỗng; locale vi, tuần từ thứ Hai, dropdown tháng và năm; chọn xong đóng lịch.
- Thay 11 ô; giữ `min`/`max` hiện có (BillSheet, BillPaySheet, GoalSheet, HabitItemSheet, RepeatField); `clearable` chỉ cho ô đang được phép để trống.
- Không đổi schema, Server Action, truy vấn.
