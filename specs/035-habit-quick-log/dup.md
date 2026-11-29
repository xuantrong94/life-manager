| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:ProgressBar | Thanh tiến độ Kỳ của Thói quen | Giống: thanh + nhãn chữ. Khác: vượt mục tiêu không đổi đỏ | Cần | Tái sử dụng | Truyền giá trị đã kẹp, không sửa component | Dùng lại + tạo periodProgress (Recommended) |
| fn:notifyUndo | Hoàn tác sau khi ghi | Giống: toast 6 giây | Cần | Tái sử dụng | Đúng mẫu toàn dự án | Dùng lại + tạo periodProgress (Recommended) |
| cmp:Sheet | Sheet Ghi chú | Giống: sheet nhập liệu | Cần | Tái sử dụng | Dùng làm khung cho HabitLogSheet | Dùng lại + tạo periodProgress (Recommended) |
| fn:pillStateClass | Hai tab Hôm nay / Danh sách và nút Đã xong | Giống: trạng thái active | Cần | Tái sử dụng | Rule giao diện chung | Dùng lại + tạo periodProgress (Recommended) |
| fn:taskProgress | Tổng tiến độ theo Kỳ | Giống: tính tiến độ. Khác: taskProgress đếm Việc trong ngày | Cần: chưa có hàm tính theo Kỳ | Tạo mới | Tạo periodProgress trong habits/logic, Story 4.3 dùng tiếp | Dùng lại + tạo periodProgress (Recommended) |
| tbl:habit_logs | Bảng Bản ghi | Giống: đúng mục giữ chỗ | Cần | Mở rộng | Hiện thực mục planned | Chỉ ràng buộc bảng mới (Recommended) |
| cmp:HabitList | Trang /habits có thêm tab Hôm nay | Giống: danh sách Thói quen. Khác: tab Hôm nay để ghi nhận | Cần | Mở rộng | HabitList giữ vai trò tab Danh sách; tab mới là component riêng | Hai tab trong /habits (Recommended) |
