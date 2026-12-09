| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| act:createTodoAction | Ghi các mục từ câu (cùng các action tạo của Sự kiện, Giao dịch, Thói quen, Ghi chú) | Giống: tạo bản ghi | Cần | Tái sử dụng | Giữ nguyên kiểm lỗi và cách ly | Dùng lại Server Action sẵn có (Recommended) |
| mod:meals-ai | Lớp gọi Gemini phân tích câu | Giống: client, timeout. Khác: prompt, schema | Cần | Tạo mới | Lớp riêng cho khu vực assistant | Đồng ý (Recommended) |
| tbl:meal_ai_attempts | Đếm lượt AI của ô nhập | Giống: lưu thời điểm. Khác: quỹ 50 lượt riêng | Cần | Tạo mới | Không mượn bảng của Thực đơn | Đồng ý (Recommended) |
