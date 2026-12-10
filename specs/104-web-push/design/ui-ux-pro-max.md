# Bằng chứng chạy ui-ux-pro-max (feat Web Push, 2026-12-10)
Truy vấn đã chạy: `search.py "permission request notification opt-in" --domain ux` (không có kết quả khớp), rồi `search.py "notifications" --domain ux` (1 kết quả: Feedback › Toast Notifications, đã áp dụng: phản hồi tạm thời qua FeedbackSlot, không giữ mãi).
Không có mục cơ sở dữ liệu riêng cho xin quyền thông báo, nên áp dụng quy tắc chung của MASTER.md và feat-0104: chỉ xin quyền khi người dùng bấm Bật (không xin lúc mở trang), nói rõ lý do và cách khắc phục khi bị từ chối, một nút chính duy nhất, các thao tác phụ là liên kết chữ.
Token màu hiện có, thẻ bo 16px, chỉ icon lucide, nút có nhãn và vùng chạm ≥ 44px, trạng thái dùng role=status/alert. iPhone: nêu 4 bước Thêm vào Màn hình chính.
Mockup: [mockup.html](mockup.html) (7 trạng thái, sáng/tối) — người dùng đã xem và duyệt bố cục ngày 2026-12-10.
