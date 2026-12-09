| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| mod:meals-ai | Gọi Gemini phân tích câu | Giống: client, timeout, phân loại lỗi. Khác: prompt, schema | Cần | Tạo mới | Lớp riêng theo mẫu, không sửa Thực đơn | Lớp riêng theo mẫu (Recommended) |
| const:AI_MODEL | Model phân tích câu | Giống: cùng model mặc định. Khác: của khu vực khác | Cần | Tạo mới | Đặt tên riêng, tránh trùng export | Lớp riêng theo mẫu (Recommended) |
| tbl:meal_ai_attempts | Đếm lượt AI của ô nhập | Giống: lưu thời điểm gọi. Khác: quỹ 50 lượt riêng | Cần | Tạo mới | Không mượn bảng của Thực đơn | 50 lượt/24h, bảng mới (Recommended) |
