| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:FinanceTabs | Ba tab và menu Khác | Giống: chọn mục theo URL; khác: bố cục | Cần | Mở rộng | Giữ liên kết URL | 3 tab + menu phụ (Recommended) |
| cmp:FinanceMonthNav, cmp:FinanceFilters | Thẻ công cụ | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ logic URL | Dùng lại (Recommended) |
| cmp:FinanceOverview | Tổng quan hai cột | Giống: ba số; khác: thêm giao dịch và ngân sách | Cần | Mở rộng | Giữ một component Tổng quan | Dùng lại (Recommended) |
| cmp:TransactionList | Danh sách 5 giao dịch mới nhất | Giống: dòng giao dịch; khác: không menu, không nhóm ngày | Cần | Tạo mới | Thẻ rút gọn riêng | 5 mới nhất (Recommended) |
| cmp:BudgetList, cmp:BudgetGauge | Thẻ ngân sách tháng | Giống số liệu; khác: tóm tắt chỉ đọc | Cần | Tạo mới | BudgetList là màn sửa, Gauge là đồng hồ trang chủ | Vẫn hiện chi theo mục (Recommended) |
| cmp:ProgressBar | Thanh trong thẻ ngân sách | Giống; đổi nền sang shadcn | Cần | Mở rộng | Một thanh tiến độ chung | Dùng lại (Recommended) |
| fn:formatVndShort | Số đầy đủ, quá dài thì rút gọn | Giống định dạng tiền; khác: chọn theo độ lớn | Cần | Tạo mới | Gọi lại formatVnd và formatVndShort | Theo mockup (Recommended) |
| fn:budgetStatus, fn:describeBudget, cmp:EmptyState | Trạng thái ngân sách và rỗng | Giống hoàn toàn | Cần | Tái sử dụng | Đã có | Dùng lại (Recommended) |
