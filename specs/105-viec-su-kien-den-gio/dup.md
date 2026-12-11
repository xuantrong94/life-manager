| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| const:NOTIFICATION_TYPES, fn:NOTIFICATION_TYPE_IDS | Thêm loại Việc đến giờ | Giống: mỗi loại có công tắc và tùy chọn; khác: tùy chọn phút gồm 0 | Cần | Mở rộng | Thêm một mục todo_time vào danh mục, không đổi cấu trúc | Trước X phút, chọn 0/5/15/30/60 (Khuyến nghị) |
| fn:planEventReminders | Nhắc Sự kiện đúng giờ | Giống: cửa sổ bù 30 phút trước giờ bắt đầu; khác: thêm lead 0 phút | Cần | Mở rộng | Thêm 0 vào LEAD_MINUTES_OPTIONS, giữ hàm | Thêm lựa chọn "Đúng giờ" vào loại hiện có (Khuyến nghị) |
| fn:planEventReminders, fn:planTodoDigest | Nhắc Việc có giờ | Giống: gom mốc trong cửa sổ bù; khác: nguồn là Việc có giờ, kể cả lần lặp | Cần | Tạo mới | planTodoReminders riêng, tái dùng cách gom lần lặp của To-do | Nhắc từng lần lặp, bỏ Việc đã xong (Khuyến nghị) |
| fn:runNotifications | Engine nhắc theo giờ | Giống: collectors theo loại, khử trùng theo kênh | Cần | Mở rộng | Thêm collector todo_time | Vẫn nằm trong tin 08:00 (Khuyến nghị) |
| cmp:NotificationTypeList | Ô chọn giờ | Giống: danh sách hàng công tắc; khác: select gốc đổi sang shadcn Select | Cần | Mở rộng | Thay thẻ select bằng Select có sẵn | yêu cầu của dự án luôn là shadcn |
