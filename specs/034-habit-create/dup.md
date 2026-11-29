| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CategorySheet | Bộ chọn biểu tượng và màu cho Thói quen | Giống: radiogroup biểu tượng và màu. Khác: bộ biểu tượng của Thói quen | Cần: tránh lặp mã, đúng AD-5 | Mở rộng | Tách bộ chọn ra components/shared, nhận danh sách lựa chọn qua props | Tách thành dùng chung |
| const:CATEGORY_COLORS | 6 khóa màu card-* cho Thói quen | Giống: cùng 6 màu. Khác: dùng ngoài Thu chi | Cần: một nguồn màu cho hai feature | Mở rộng | Chuyển danh sách và class nền sang src/lib, Thu chi dùng lại | Tách thành dùng chung |
| mod:habits | Thư mục feature Thói quen | Giống: đúng mục giữ chỗ. Khác: chưa có mã | Cần | Mở rộng | Hiện thực mục planned | Tạo đủ cột ngay |
| tbl:habits | Bảng habits | Giống: đúng data-model mục 5. Khác: chưa có migration | Cần | Mở rộng | Hiện thực mục planned với đủ cột | Tạo đủ cột ngay |
