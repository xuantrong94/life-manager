| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Epic 6 phụ thuộc Epic 1–5 mà Ghi chú chưa làm. Làm Dashboard bây giờ thì phạm vi thế nào? | chỉ hiện thông tin đã có, tính năng nào chưa có thì chưa hiển thị ở dashboard, giai đoạn sau mỗi tính năng sẽ bổ sung task phụ để cập nhật dashboard |
| 1 | Dữ liệu và cách ly người dùng | Thẻ Thực đơn lấy dữ liệu từ đâu, nay đã có Phòng? | Theo chế độ đang dùng: ưu tiên Phòng nếu có, không thì Riêng tư (Recommended) |
| 1 | Nội dung chữ | Lời chào dùng tên người dùng và mốc giờ nào? | "Chào buổi sáng, <tên>" theo múi giờ người dùng (Recommended) |
| 1 | Tái sử dụng registry | Dashboard cần dữ liệu tổng hợp mỗi khu vực: cách gọi? | Mỗi feature xuất getSummary(userId); Dashboard gọi song song (Recommended) |
| 2 | Phạm vi và loại trừ | Làm 6.1–6.4 trong một task, chỉ hiển thị khối/thẻ của tính năng đã có; Ghi chú và 6.5+ để sau? | Đúng, một task 6.1–6.4, chưa có thẻ Ghi chú (Recommended) |
| 2 | Lỗi và ca biên | Khối To-do hôm nay hiển thị tối đa bao nhiêu Việc? | Tối đa 8 Việc, còn lại 'Xem tất cả' sang /todo (Recommended) |
| 2 | Phạm vi và loại trừ | Khối Lịch tháng thu gọn hiển thị dấu thế nào? | Lưới 42 ô thu gọn, chấm màu theo loại Mục lịch; chạm ngày mở /calendar ở ngày đó (Recommended) |
| 2 | Kiểm thử | Kiểm thử Dashboard theo cách nào? | Vitest lời chào + test:db getSummary + trình duyệt (Recommended) |
| 3 | Bố cục | Lưới thẻ và bố cục Dashboard khi mới có 3 thẻ? | Đúng EXPERIENCE: điện thoại xếp dọc; tablet thẻ rồi hai cột Lịch/To-do; desktop thẻ rồi Lịch trái + To-do phải (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Khi một khối tải chậm hoặc lỗi? | Mỗi khối có skeleton riêng và khung lỗi riêng có 'Thử lại' (Recommended) |
| 3 | Phạm vi và loại trừ | Thẻ tổng quan hiện những gì (chỉ dữ liệu đã có)? | 3 thẻ: Thu chi, Thói quen (chỉ Học tập), Thực đơn (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Cách ly dữ liệu? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: mọi getSummary lọc user_id; Thực đơn chế độ Phòng chỉ cho thành viên hiện tại |
| 3 | Truy cập | Truy cập? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: theo quy ước sẵn có, thẻ là liên kết 44px, thanh tiến độ role=progressbar, chữ 200% |
| 3 | Chế độ sáng tối | Sáng tối? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: token pastel sẵn có |
| 3 | Tài nguyên và banner | Ảnh và banner? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: không thêm ảnh hay banner |
| 3 | Phụ thuộc và rủi ro | Rủi ro? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: phụ thuộc Thu chi, Thói quen, Thực đơn, To-do, Lịch; thẻ sách và Ghi chú bổ sung bằng task phụ về sau |
| 4 | Duyệt thiết kế | Mockup Dashboard (6 màn) đã gửi. Bạn duyệt thiết kế chưa? | Lần 1: "button màn hình 3 quá lớn, tìm phương án điều chỉnh khác"; Lần 2 (sau khi đổi sang liên kết chữ gọn): Đạt, duyệt thiết kế |
