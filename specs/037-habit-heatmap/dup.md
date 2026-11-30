| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CalendarGrid | Lưới 12 tuần của Thói quen | Giống: lưới ngày đi bằng bàn phím. Khác: không có Mục lịch, không đổi ngày qua URL | Cần: nhu cầu khác Lịch | Tạo mới | Tạo HabitHeatmap trong habits, không sửa component của Lịch | Tạo mới trong habits (Recommended) |
| fn:buildMonthGrid | Dựng 12 tuần ô ngày | Giống: dựng ô ngày từ thứ Hai. Khác: 12 tuần kèm mức ghi nhận | Cần | Tạo mới | Tạo buildHabitHeatmap trong habits/logic | Tạo mới trong habits (Recommended) |
| fn:getHabitDetail | Dữ liệu cho biểu đồ | Giống: đã đọc Bản ghi gộp theo ngày | Cần | Mở rộng | Trả thêm 12 tuần, không thêm truy vấn | Dùng lại dữ liệu (Recommended) |
| cmp:HabitDetail | Thẻ biểu đồ ở trang chi tiết | Giống: đúng trang. Khác: thêm một thẻ | Cần | Mở rộng | Đúng nghiệm thu của story | Đúng vậy (Recommended) |
