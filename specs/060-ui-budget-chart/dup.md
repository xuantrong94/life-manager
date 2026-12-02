| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:getBudgetsForMonth, fn:budgetStatus | Hạn mức Tổng, đã chi, còn lại, vượt | Giống hoàn toàn | Cần | Tái sử dụng | Đã tính sẵn bằng BigInt | Đồng ý (Recommended) |
| fn:formatVnd, cmp:SegmentedField | Định dạng tiền, chọn Tuần/Tháng | Giống hoàn toàn | Cần | Tái sử dụng | Giữ quy ước tab | Đồng ý (Recommended) |
| fn:listTransactionsInMonth, fn:getMonthSummary | Tổng chi theo ngày trong khoảng | Giống bảng; khác: gom theo ngày, vượt ranh giới tháng, không giới hạn 500 dòng | Cần | Tạo mới | Truy vấn tổng hợp riêng | Đồng ý (Recommended) |
| cmp:FinanceOverview, cmp:BudgetList | Hiển thị chi so với ngân sách | Giống số liệu; khác: biểu đồ và đồng hồ trên trang chủ | Cần | Tạo mới | Chưa có component biểu đồ | shadcn chart (Recommended) |
