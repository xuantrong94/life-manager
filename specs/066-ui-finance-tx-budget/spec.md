# Feature Specification: Thu chi: tab Giao dịch, Ngân sách và biểu mẫu theo kiểu mới (Story 7.8)

**Created**: 2026-12-03

**Status**: Draft

## Clarifications

### Session 2026-12-03

- Q: Mockup chỉ có 3 tab, app có 7 mục. Hóa đơn, Tiết kiệm, Ví, Danh mục xử lý thế nào? → A: 3 tab + menu phụ (Recommended)
- Q: Task này làm lại giao diện những phần nào của trang Thu chi? → A: Cả 7 mục
- Q: Nút "Thêm giao dịch" trong thẻ và "Ghi mới" cạnh tiêu đề làm thế nào? → A: Đổi thành liên kết gọn (Recommended)
- Q: Màu và chữ lấy theo mockup hay theo token dự án? → A: Token dự án (Recommended)
- Q: Chia task thế nào (thêm story mới vào Epic 7)? → A: 3 task (Recommended)
- Q: "Dùng component shadcn" có gồm cả biểu mẫu thêm/sửa của Thu chi không? → A: Gồm cả biểu mẫu (Recommended)
- Q: Tháng chưa đặt ngân sách thì thẻ ngân sách hiện gì? → A: Vẫn hiện chi theo mục (Recommended)
- Q: Thẻ Lịch sử giao dịch trên Tổng quan hiện bao nhiêu giao dịch? → A: 5 mới nhất (Recommended)
- Q: Trạng thái tải, rỗng và lỗi của trang Thu chi mới làm thế nào? → A: Đủ bộ (Recommended)
- Q: Số tiền và câu chữ lấy theo đâu? → A: Theo mockup (Recommended)
- Q: Dùng lại truy vấn, Server Action và bảng dữ liệu Thu chi hiện có (lọc theo user)? → A: Dùng lại (Recommended)
- Q: Dùng lại truy vấn, Server Action và bảng dữ liệu Thu chi hiện có (lọc theo user), không migration? → A: Dùng lại (Recommended)
- Q: Cần cài thêm shadcn; checklist ghi kiểm thử gì? → A: Vitest + kiểm tay (Recommended)
- Q: Mockup có nút nhỏ và chỉ vẽ nền sáng. Truy cập và chế độ tối xử lý thế nào? → A: Theo chuẩn dự án (Recommended)
- Q: Trang Thu chi có cần ảnh/banner hay animation không? → A: Hiện dần nhẹ (Recommended)
- Q: Duyệt 2 file mockup stitch làm thiết kế, với các lệch: giữ khung chung và nút "+", màu theo token, thêm menu "Khác", nút trong thẻ thành liên kết; 4 mục không có mockup suy theo cùng kiểu? → A: Duyệt

## User Scenarios & Testing

- Hai tab và biểu mẫu không còn `input`, `label`, `button` viết tay, trừ ngoại lệ ghi lý do trong report.
- Thêm, sửa, xóa, hoàn tác giao dịch và ngân sách, sao chép ngân sách tháng trước vẫn đúng.
- Mở thêm giao dịch từ nút "+" vẫn <= 3 thao tác, bàn phím số mở sẵn.
- Loại trừ: bốn mục còn lại (7.9), đổi nghiệp vụ.

## Requirements

- `TransactionList`, `TransactionRowMenu`: thẻ chứa danh sách, giữ nhóm theo ngày và cảnh báo cắt 500 dòng; nút viết tay sang `Button`.
- `BudgetList`: thẻ tổng và thẻ theo danh mục; nút viết tay sang `Button`.
- `TransactionSheet`, `BudgetSheet`: `input`/`label` sang `Input`/`Label`; nhóm radio tự viết sang `RadioGroup` hoặc `ToggleGroup`; ô ngày vẫn là input date gốc trong `Input`; `input type="hidden"` giữ nguyên.
- shadcn thêm: toggle-group (nếu dùng). Không migration, không đổi Server Action hay truy vấn; mọi dữ liệu vẫn lọc theo user qua `requireUser()` (AD-1).
