| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | epics.md chưa có story cho thông báo: thêm Epic 9 mới (9.1 Telegram + danh mục, 9.2 Web Push) kèm FR mới trong PRD? | Thêm Epic 9 (Khuyến nghị) |
| 1 | Phạm vi và loại trừ | Danh mục loại thông báo của task này gồm những loại nào? | tạo danh sách có thể bổ sung sau, hiện tại người dùng chưa nắm rõ mong muốn; Sự kiện sắp tới; To-do đến hạn/quá hạn; Thói quen chưa làm |
| 1 | Dữ liệu và cách ly người dùng | Tin Telegram có hiện tiêu đề đầy đủ của Việc/Sự kiện không? | Hiện tiêu đề đầy đủ (Khuyến nghị) |
| 1 | Phụ thuộc và rủi ro | Dùng bộ kích hoạt nào gọi /api/cron/notify theo giờ (Vercel Hobby chỉ cron 1 lần/ngày)? | GitHub Actions cron (Khuyến nghị) |
| 2 | Dữ liệu và cách ly người dùng | Quan hệ tài khoản và cuộc trò chuyện Telegram thế nào? | 1 tài khoản – 1 chat (Khuyến nghị) |
| 2 | Lỗi và ca biên | Bộ kích hoạt trễ nên lỡ mốc nhắc thì xử lý thế nào? | Gửi bù trong 30 phút (Khuyến nghị) |
| 2 | Kiểm thử | Mức kiểm thử cho task này? | Vitest + test DB + e2e (Khuyến nghị) |
| 2 | Bố cục | Khu vực Thông báo đặt ở đâu trong giao diện? | Trang con /settings/notifications (Khuyến nghị) |
| 3 | Duyệt thiết kế | Mockup trang /settings/notifications (5 trạng thái Telegram, sáng/tối): bố cục thế nào? | Duyệt bố cục này (Khuyến nghị) |
| 3 | Trạng thái lỗi, rỗng, tải | Chưa liên kết Telegram thì các công tắc loại thông báo xử lý thế nào? | Vẫn bật được, có dòng nhắc (Khuyến nghị) |
| 3 | Truy cập | Trợ năng: chốt thế nào? | Như mockup (Khuyến nghị) |
| 3 | Chế độ sáng tối | Chế độ sáng tối: chốt thế nào? | Như mockup (Khuyến nghị) |
| 3 | Nội dung chữ | Nội dung tin Telegram dùng mã UI nào? | Ngắn gọn có emoji (Khuyến nghị) |
| 4 | Tái sử dụng registry | Registry không có chức năng thông báo (đã tra thông báo, notification, reminder, cron, telegram); chốt cách tái sử dụng? | Tạo module mới, dùng lại hàm sẵn (Khuyến nghị) |
| 4 | Phụ thuộc và rủi ro | Ai tạo bot Telegram và cấu hình ngoài mã nguồn? | Bạn tự làm, tôi ghi hướng dẫn (Khuyến nghị) |
| 4 | Tài nguyên và banner | Giao diện dùng tài nguyên/banner gì? | Chỉ icon lucide, không ảnh (Khuyến nghị) |
