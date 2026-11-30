| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:todos | Lưu Bài tập | Giống: tên, hạn, xong. Khác: ba trạng thái, thuộc một Thói quen | Cần: Việc không chứa được ba trạng thái | Tạo mới | Tạo habit_items đúng kiến trúc | Bảng habit_items gọn (Recommended) |
| tbl:habit_items | Hiện thực mục giữ chỗ | Giống: đúng bảng đã dự kiến. Khác: chỉ cột cần bây giờ | Cần | Tạo mới | Cột sách để Story 4.6 thêm | Bảng habit_items gọn (Recommended) |
| cmp:HabitSheet | Chip Mẫu Học tập | Giống: đúng biểu mẫu tạo. Khác: thêm chip và khóa Kiểu | Cần | Mở rộng | Một lối tạo duy nhất | Chip trong sheet (Recommended) |
| cmp:HabitDetail | Thẻ Bài tập | Giống: đúng trang. Khác: thêm một thẻ cho mẫu Học tập | Cần | Mở rộng | Mỗi Thói quen có danh sách riêng | Trang chi tiết (Recommended) |
| cmp:Sheet | Biểu mẫu, menu và Hoàn tác của Bài tập | Giống: khung sheet, menu, toast dùng chung | Cần | Tái sử dụng | Không tạo khung mới | Bảng habit_items gọn (Recommended) |
