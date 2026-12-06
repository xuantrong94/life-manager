| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CalendarGrid | Hiển thị tuần trên điện thoại | Giống: 7 ngày của tuần; khác: card dọc có chi tiết thay vì ô chấm màu | Cần | Tạo mới | Bố cục khác hẳn, tách component để lưới desktop không phức tạp thêm | ở mobile lịch hiển thị thông tin theo tuần, mỗi item là 1 card xếp chồng thành 7 card |
| cmp:CalendarToolbar | Điều khiển ‹ ô chọn ngày › + Hôm nay | Giống: chuyển kỳ, Hôm nay; khác: thêm ô chọn ngày, ẩn Tháng/Tuần | Cần | Mở rộng | Một toolbar, hai bố cục theo độ rộng | bổ sung controller previous/next thuần và input chọn ngày |
| cmp:DatePicker, fn:shiftCalendarDate, fn:buildWeekDays | Chọn ngày, dịch tuần, dựng 7 ngày | Giống | Cần | Tái sử dụng | Hàm và component sẵn có | Đồng ý (Recommended) |
| cmp:DayDetailSheet | Chạm card mở chi tiết ngày | Giống | Cần | Tái sử dụng | Tạo ở feat-0088 | Card tóm tắt, chạm mở drawer (Recommended) |
