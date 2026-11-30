| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_recipes | Bảng Công thức dùng chung | Giống: đúng mục giữ chỗ | Cần | Mở rộng | Hiện thực mục planned | Đạt cả bộ |
| mod:meals | Mở module Thực đơn | Giống: mục giữ chỗ | Cần | Mở rộng | Hiện thực mục planned | Đạt cả bộ |
| mod:meals-logic | Logic thuần của Công thức | Giống: logic Thực đơn. Khác: trước ghi gộp đi chợ | Cần | Mở rộng | Gộp đi chợ làm ở 5.3 | Đạt cả bộ |
| route:/meals | Thư viện thay trang sắp có | Giống: cùng route | Cần | Mở rộng | Tab Tuần, Đi chợ thêm sau | Đạt cả bộ |
| feat:FR-34 | Công thức | Giống: đúng FR | Cần | Mở rộng | Trừ kiểm duyệt | Chưa làm ở 5.1 |
| cmp:Chip | Chip lọc thẻ, Của tôi, loại món | Giống: chip chọn | Cần | Tái sử dụng | Đúng mẫu dự án | Danh sách có sẵn (Recommended) |
| cmp:Sheet | Biểu mẫu công thức | Giống: sheet thêm/sửa | Cần | Tái sử dụng | Đúng mẫu dự án | Danh sách có sẵn (Recommended) |
| fn:ownedById | Quyền ghi công thức | Giống: lọc theo người tạo | Cần | Tái sử dụng | Đọc dùng chung viết riêng | Danh sách có sẵn (Recommended) |
| fn:normalizeFinanceName | Bỏ dấu để tìm tên món | Giống: chuẩn hóa chữ. Khác: bỏ dấu | Cần: chưa có hàm bỏ dấu cho tìm kiếm | Tạo mới | toRecipeSearchKey trong meals/logic | Tên, thẻ và Của tôi (Recommended) |
