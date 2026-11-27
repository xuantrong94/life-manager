| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Chip | Hàm class chung cho trạng thái active (Chip, Link tab, nút radio) | Giống: kiểu viên thuốc đang chọn. Khác: hàm chỉ trả chuỗi class, dùng được cho Link và role=radio | Cần: tránh lặp class ở nhiều file | Mở rộng | Chip gọi hàm chung, các nút giữ nguyên HTML và role | Một hàm class chung (Recommended) |
