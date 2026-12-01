| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:habit_items | Lưu Cuốn sách | Giống: Mục theo dõi con của Thói quen. Khác: thêm tác giả, trang, đánh giá, ngày xong | Cần | Mở rộng | Đúng kiến trúc, dùng lại xóa mềm và phân quyền | Mở rộng habit_items (Recommended) |
| tbl:habit_logs | Đếm sách theo năm | Giống: Bản ghi nuôi tiến độ, chuỗi, biểu đồ. Khác: thêm item_id gắn sách | Cần | Mở rộng | Không viết lại cách tính tiến độ | Sách sinh Bản ghi (Recommended) |
| cmp:HabitSheet | Chip Mẫu Đọc sách | Giống: chip mẫu đã có. Khác: thêm mẫu thứ hai, khóa thêm Kỳ và Đơn vị | Cần | Mở rộng | Một lối tạo duy nhất | Khóa kiểu, kỳ, đơn vị (Recommended) |
| cmp:HabitDetail | Thẻ Kệ sách | Giống: chỗ cắm thẻ theo mẫu đã có | Cần | Tái sử dụng | Dùng itemsSlot sẵn có | Thẻ ở trang chi tiết (Recommended) |
| cmp:HabitItems | Danh sách sách | Giống: hàng, menu trạng thái, menu ⋯, Hoàn tác. Khác: kệ theo chip, trang, đánh giá, nhóm theo năm | Cần: khác trường và cách nhóm | Tạo mới | Gộp vào sẽ rẽ nhánh khắp component | Mở rộng habit_items (Recommended) |
| cmp:HabitToday | Nút Mở kệ sách | Giống: cùng thẻ Hôm nay. Khác: mẫu reading bỏ +1 và Ghi chú | Cần để không đếm đôi | Mở rộng | Một danh sách Hôm nay | Khóa kiểu, kỳ, đơn vị (Recommended) |
