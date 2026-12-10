| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Dữ liệu và cách ly người dùng | Một tài khoản dùng Web Push trên mấy thiết bị? | Nhiều thiết bị (Khuyến nghị) |
| 1 | Phạm vi và loại trừ | Khi bật cả Telegram và Web Push, một thông báo được gửi thế nào? | Gửi mọi kênh đang bật (Khuyến nghị) |
| 1 | Phạm vi và loại trừ | Bấm vào thông báo đẩy thì mở đâu? | Trang liên quan (Khuyến nghị) |
| 1 | Lỗi và ca biên | Đăng ký thiết bị hết hạn hoặc bị trình duyệt hủy (HTTP 404/410) thì xử lý? | Tự xóa đăng ký đó (Khuyến nghị) |
| 2 | Duyệt thiết kế | Mockup thẻ Thông báo trên trình duyệt (7 trạng thái, đã thêm 4 bước iPhone): bố cục thế nào? | Duyệt bố cục này (Khuyến nghị) — kèm câu hỏi "hoạt động như app trên màn hình không", đã trả lời: iPhone thêm vào Màn hình chính, mở như app, thông báo hiện tên và biểu tượng |
| 2 | Tái sử dụng registry | Trùng với engine feat-0104 (runNotifications, notification_log, listDeliverableUsers, sendTelegramMessage): chốt cách tái sử dụng? | Mở rộng engine, thêm cột channel (Khuyến nghị) |
| 2 | Phụ thuộc và rủi ro | Gửi Web Push bằng cách nào (khóa VAPID do người dùng tự tạo và đặt biến môi trường)? | Thêm thư viện web-push (Khuyến nghị) |
| 2 | Kiểm thử | Mức kiểm thử? | Vitest + test DB + e2e giao diện (Khuyến nghị) |
| 3 | Bố cục | Thẻ mới đặt ở đâu? | Duyệt bố cục này: giữa Telegram và Loại thông báo (Khuyến nghị) |
| 3 | Tài nguyên và banner | Biểu tượng manifest và thông báo (PNG 192/512) lấy từ đâu? | Tạo từ logo hiện có (Khuyến nghị) |
| 3 | Trạng thái lỗi, rỗng, tải | Mất mạng thì nút Bật xử lý thế nào? | Khóa nút khi mất mạng (Khuyến nghị) |
| 3 | Nội dung chữ | Tiêu đề và thân thông báo đẩy? | Tiêu đề theo loại, thân như Telegram (Khuyến nghị) |
| 3 | Truy cập | Trợ năng cho thẻ mới? | Như mockup và feat-0104 (Khuyến nghị) |
| 3 | Chế độ sáng tối | Chế độ sáng tối cho thẻ mới? | Như mockup và feat-0104 (Khuyến nghị) |
