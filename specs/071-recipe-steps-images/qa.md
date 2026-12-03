| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Ảnh trong công thức đến từ đâu? | Chỉ từ link (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Ảnh lấy từ link lưu ở đâu? | Trong Postgres (Recommended) |
| 1 | Phạm vi và loại trừ | Dữ liệu công thức cũ xử lý thế nào khi đổi cột Cách làm? | Migration xóa hết |
| 1 | Lỗi và ca biên | Vài ảnh không tải được khi Lưu thì làm gì? | Lưu, báo thiếu (Recommended) |
| 2 | Phụ thuộc và rủi ro | Migration xóa hết ở MỌI môi trường: công thức của mọi người và bữa trong thực đơn tuần (cả Phòng) đang dùng, không khôi phục được. Đúng ý không? | Đúng, xóa hết |
| 2 | Dữ liệu và cách ly người dùng | Ai đăng nhập cũng xem ảnh; chỉ người tạo thêm hay bỏ; bản sao chép cả ảnh; xóa mềm giữ ảnh; máy chủ chỉ tải đường dẫn nó tự đọc từ trang. Đồng ý? | Đồng ý (Recommended) |
| 2 | Lỗi và ca biên | JPEG, PNG, WebP; mỗi ảnh ≤ 2 MB; mỗi công thức ≤ 40 ảnh và 10 MB; vượt thì bỏ, báo thiếu; bước chỉ có tên và ảnh vẫn giữ; trang không khai ảnh thì chỉ lấy chữ; lượt lấy link tính như cũ. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phạm vi và loại trừ | Gộp việc đọc "Dầu ăn 1 ít" thành "vừa đủ"? | Gộp vào (Recommended) |
| 3 | Tái sử dụng registry | Mở rộng bộ tải trang, bộ đọc JSON-LD, action lấy link, lưu và sao chép, form, trang chi tiết; thay hàm tách dòng bằng dữ liệu bước; tạo mới bảng ảnh và đường dẫn xem ảnh; khai báo sharp. Đồng ý? | Đồng ý (Recommended) |
| 3 | Kiểm thử | Vitest dữ liệu tự viết; test:db cho migration, lưu, sao chép, quyền hai tài khoản; nghiệm thu link xiên nướng đủ 6 bước, 18 ảnh bước và ảnh đại diện; trình duyệt 390/768/1280 sáng và tối. Đồng ý? | Đồng ý (Recommended) |
| 3 | Phụ thuộc và rủi ro | Rủi ro bản quyền khi chép ảnh trang khác vào công thức dùng chung. Xử lý? | Ghi nợ, giữ nguồn (Recommended) |
| 3 | Phạm vi và loại trừ | Ghi vào story nào? | Story 5.13 mới (Recommended) |
| 4 | Giao diện và trạng thái | feat-0073, 0074, 0075 đã done. Mockup mới chưa có ảnh đại diện trong thư viện/chi tiết và chưa có nút đổi thứ tự bước. Phần thiếu này làm thế nào? | Tôi dựng bổ sung (Recommended) |
| 4 | Phạm vi và loại trừ | Mockup biểu mẫu có nút "Thêm ảnh" ở mỗi bước, hồ sơ chốt ảnh chỉ lấy từ link. Xử lý nút này thế nào? | Bỏ nút (Recommended) |
| 4 | Giao diện và trạng thái | Đổi thứ tự các bước làm trong biểu mẫu bằng cách nào? | Nút lên/xuống (Recommended) |
| 4 | Dữ liệu và cách ly người dùng | Ở bản nháp lấy từ link (chưa Lưu), ảnh xem trước hiện bằng cách nào? | Qua máy chủ app (Recommended) |
| 5 | Bố cục | Thư viện ảnh nhỏ bên trái thẻ; chi tiết ảnh đại diện trên thẻ calo; ảnh bước 1 cột nếu 1 ảnh, 2 cột nếu nhiều; điện thoại sửa ảnh đại diện ở tab Cơ bản; token màu dự án, sáng và tối. Đồng ý bố cục và sáng/tối? | Đồng ý (Recommended) |
| 5 | Chế độ sáng tối | Thư viện ảnh nhỏ bên trái thẻ; chi tiết ảnh đại diện trên thẻ calo; ảnh bước 1 cột nếu 1 ảnh, 2 cột nếu nhiều; điện thoại sửa ảnh đại diện ở tab Cơ bản; token màu dự án, sáng và tối. Đồng ý bố cục và sáng/tối? | Đồng ý (Recommended) |
| 5 | Trạng thái lỗi, rỗng, tải | Trạng thái: giữ chỗ khi ảnh đang tải; ô "Không tải được ảnh" khi lỗi; nút Lưu khóa khi đang tải ảnh; toast báo số ảnh thiếu; xóa bước có Hoàn tác. Truy cập: nút 44px, bàn phím, chữ thay thế cho ảnh, tắt chuyển động khi máy yêu cầu. Đồng ý? | Đồng ý (Recommended) |
| 5 | Truy cập | Trạng thái: giữ chỗ khi ảnh đang tải; ô "Không tải được ảnh" khi lỗi; nút Lưu khóa khi đang tải ảnh; toast báo số ảnh thiếu; xóa bước có Hoàn tác. Truy cập: nút 44px, bàn phím, chữ thay thế cho ảnh, tắt chuyển động khi máy yêu cầu. Đồng ý? | Đồng ý (Recommended) |
| 5 | Nội dung chữ | Nội dung: chuỗi ở vi.ts, tên món và bước trong mockup chỉ là mẫu, câu báo lỗi như mockup. Tài nguyên: không thêm banner hay ảnh trang trí; ô giữ chỗ dùng icon sẵn có; ảnh duy nhất là ảnh công thức lấy từ link. Đồng ý? | Đồng ý (Recommended) |
| 5 | Tài nguyên và banner | Nội dung: chuỗi ở vi.ts, tên món và bước trong mockup chỉ là mẫu, câu báo lỗi như mockup. Tài nguyên: không thêm banner hay ảnh trang trí; ô giữ chỗ dùng icon sẵn có; ảnh duy nhất là ảnh công thức lấy từ link. Đồng ý? | Đồng ý (Recommended) |
| 5 | Duyệt thiết kế | Bạn đã xem mockup-cach-lam-co-anh.html và duyệt làm thiết kế cho task 071 chưa? | Đúng, đã duyệt |
