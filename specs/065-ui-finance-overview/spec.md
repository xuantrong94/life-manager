# Feature Specification: Thu chi: khung trang mới và tab Tổng quan theo mockup (Story 7.7)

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

- Ở 1280px: tiêu đề và tab một hàng, thanh tháng và bộ lọc một thẻ, ba thẻ một hàng, giao dịch (8 cột) cạnh ngân sách (4 cột).
- Ở 390px: một cột, Tổng thu và Tổng chi cạnh nhau, Còn lại cả hàng, không cuộn ngang.
- Mở được đủ 7 mục từ tab và menu "Khác"; liên kết `?tab=` cũ vẫn đúng.
- Chuyển tháng, lọc, xóa lọc cho số liệu đúng như trước.
- Chỉ còn một nút chính mỗi màn hình ngoài trạng thái rỗng.
- Loại trừ: làm lại nội dung các tab khác (7.8, 7.9), đổi token màu, đổi khung chung.

## Requirements

- `src/app/(site)/finance/page.tsx`: khung rộng, tiêu đề và câu phụ, skeleton mới; Tổng quan đọc thêm `listTransactionsInMonth` (giới hạn 5) và `getBudgetsForMonth`; thêm `error.tsx` có "Thử lại".
- `FinanceTabs`: ba tab và `DropdownMenu` "Khác"; desktop nằm bên phải tiêu đề.
- `FinanceMonthNav` và `FinanceFilters`: gom trong một thẻ công cụ; `select` chuyển sang shadcn `Select` (giá trị "tất cả" không dùng chuỗi rỗng); "Xóa lọc" chỉ hiện khi đang lọc.
- `FinanceOverview`: ba thẻ (shadcn `Card`) có biểu tượng; số đầy đủ, từ 1 tỷ rút gọn qua hàm thuần `formatVndFit` kèm `sr-only` số đầy đủ; giữ nhãn "Vượt thu"; điện thoại thẻ Còn lại ghi thêm "Ngân sách: x% đã dùng" khi có ngân sách tổng.
- `RecentTransactionsCard`: 5 giao dịch mới nhất, liên kết "Thêm giao dịch" (mở `TransactionSheet`, chặn khi mất mạng) và "Xem tất cả" giữ bộ lọc.
- `MonthBudgetCard`: đã chi/hạn mức, phần trăm, thanh tổng, chi theo danh mục (liên kết sang Giao dịch đã lọc); vượt thì `danger` kèm chữ "Vượt …"; chưa có ngân sách tổng thì chỉ chi theo mục và liên kết "Đặt ngân sách".
- Rỗng: một nút "Thêm giao dịch"; lọc không ra kết quả thì liên kết "Xóa lọc". Hiện dần <= 250ms bằng `StaggerItem`, tắt khi giảm chuyển động.
- shadcn thêm: card, select, progress. `ProgressBar` dựng trên Progress, giữ nguyên props. Không migration, không đổi Server Action hay truy vấn; mọi dữ liệu vẫn lọc theo user qua `requireUser()` (AD-1).
