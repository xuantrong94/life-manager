# Feature Specification: Thu chi: thêm giờ giao dịch và xếp theo thời điểm giao dịch (Story 7.11)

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

- Hai giao dịch cùng ngày thêm theo thứ tự bất kỳ đều hiện theo giờ, mới nhất ở trên.
- Khoản không giờ nằm cuối ngày và không hiện giờ.
- Giao dịch cũ không đổi dữ liệu; sửa và hoàn tác giữ đúng giờ.
- Loại trừ: giờ cho hóa đơn hoặc mục tiêu, lọc theo giờ, sửa thứ tự bằng tay.

## Requirements

- `db/schema.ts`: `fin_transactions` thêm cột `time` (kiểu time, cho phép NULL); migration bằng `drizzle-kit generate` (AD-9), không điền dữ liệu cũ.
- `schema.ts` và `actions.ts`: nhận giờ `HH:mm` tùy chọn khi tạo, sửa, khôi phục; trả hóa đơn tạo giao dịch lấy giờ hiện tại nếu ngày trả là hôm nay, ngược lại để trống.
- `queries.ts` và `groupTransactionsByDate`: xếp `date` giảm dần, giờ giảm dần với NULL xếp cuối, rồi `created_at` giảm dần; giới hạn 5 dòng của Tổng quan lấy đúng theo thứ tự này.
- `TransactionSheet`: ô giờ (`Input type="time"` shadcn) cạnh ô ngày, thêm mới điền giờ hiện tại, có nút xoá.
- `TransactionList`, `RecentTransactionsCard`: hiện giờ ở dòng phụ khi có.
