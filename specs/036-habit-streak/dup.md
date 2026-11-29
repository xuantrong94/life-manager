| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:periodProgress | Tiến độ Kỳ ở trang chi tiết | Giống: đúng phép tính | Cần | Tái sử dụng | Cùng số với tab Hôm nay | Dùng lại + 2 hàm mới (Recommended) |
| fn:describePeriodProgress | Nhãn tiến độ Kỳ | Giống: đúng nhãn | Cần | Tái sử dụng | Không tạo nhãn thứ hai | Dùng lại + 2 hàm mới (Recommended) |
| fn:habitPeriodStart | Gom Bản ghi theo Kỳ để đếm chuỗi | Giống: mốc đầu Kỳ | Cần | Tái sử dụng | Tuần bắt đầu thứ Hai đã đúng | Dùng lại + 2 hàm mới (Recommended) |
| cmp:ProgressBar | Thanh tiến độ ở trang chi tiết | Giống: thanh + nhãn | Cần | Tái sử dụng | Truyền giá trị đã kẹp | Dùng lại + 2 hàm mới (Recommended) |
| cmp:HabitSheet | Nút Sửa ở trang chi tiết | Giống: sửa Thói quen | Cần | Tái sử dụng | Không tạo biểu mẫu mới | Dùng lại + 2 hàm mới (Recommended) |
| cmp:HabitList | Chạm thẻ mở chi tiết | Giống: danh sách. Khác: hành vi chạm | Cần | Mở rộng | Đúng quy ước UX | Chạm mở chi tiết (Recommended) |
| cmp:HabitToday | Chạm dòng tên mở chi tiết | Giống: hàng Thói quen. Khác: thêm liên kết | Cần | Mở rộng | Một lối vào chi tiết từ tab mặc định | Chạm mở chi tiết (Recommended) |
| fn:taskProgress | Đếm Kỳ liên tiếp đạt mục tiêu | Giống: liên quan tiến độ. Khác: không đếm chuỗi | Cần: chưa có hàm chuỗi | Tạo mới | Tạo currentStreak, longestStreak trong habits/logic | Dùng lại + 2 hàm mới (Recommended) |
