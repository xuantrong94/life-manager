| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| route:/search, mod:search | Trang và module tìm kiếm chung | Giống: đã giữ chỗ cho FR-41 | Cần | Mở rộng | Thay trang "sắp có" | Đồng ý (Recommended) |
| cmp:Chip, cmp:ChipRow, cmp:EmptyState, fn:toSearchKey | Chip nguồn, trạng thái rỗng, khớp bỏ dấu | Giống | Cần | Tái sử dụng | Thành phần và hàm sẵn có | Đồng ý (Recommended) |
| cmp:NoteFilters | Ô tìm trên /search | Giống: ô tìm giữ trên địa chỉ; khác: gắn với thẻ ghi chú | Cần | Tạo mới | Ô tìm riêng cho trang chung | Đồng ý (Recommended) |
| fn:filterNotes, fn:listRecipes | Tìm Ghi chú và Công thức | Giống: lọc theo từ khóa; khác: cần đoạn trích và kết quả gộp | Cần | Mở rộng | Dùng lại cách lọc sẵn | Đồng ý (Recommended) |
| cmp:TodoList, cmp:EventList, cmp:TransactionList | Mở sheet sửa từ địa chỉ | Giống: sheet sửa sẵn có; khác: mở bằng tham số URL | Cần | Mở rộng | Không dựng sheet sửa thứ hai | Đúng ngày và mở sheet sửa (Recommended) |
