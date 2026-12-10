| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:runNotifications, fn:listDeliverableUsers | Gửi qua nhiều kênh | Giống: quét người dùng đã bật, gom mốc, gửi; khác: kênh Web Push theo từng thiết bị | Cần | Mở rộng | Một engine cho mọi kênh, tránh lệch logic | Mở rộng engine, thêm cột channel (Khuyến nghị) |
| tbl:notification_log, fn:claimNotification, fn:releaseNotification | Chống trùng theo kênh | Giống: duy nhất theo người dùng, loại, nguồn, mốc; khác: thêm channel (telegram hoặc webpush:<id thiết bị>) | Cần | Mở rộng | Gửi lại riêng kênh lỗi mà không gửi trùng kênh đã xong | Mở rộng engine, thêm cột channel (Khuyến nghị) |
| fn:sendTelegramMessage | Gửi một tin tới thiết bị | Giống: trả ok hoặc bị từ chối vĩnh viễn; khác: giao thức Web Push | Không | Tạo mới | sendWebPush riêng với cùng dạng kết quả | Thêm thư viện web-push (Khuyến nghị) |
| cmp:TelegramLinkCard | Thẻ bật Web Push | Giống: thẻ trạng thái kênh; khác: quyền trình duyệt và danh sách thiết bị | Cần | Tạo mới | WebPushCard riêng, cùng khung và token | Duyệt bố cục này (Khuyến nghị) |
| act:setNotificationPrefAction, act:setQuietHoursAction, const:NOTIFICATION_TYPES | Danh mục và giờ yên lặng | Giống hoàn toàn: áp dụng cho mọi kênh | Cần | Tái sử dụng | Không đổi | Gửi mọi kênh đang bật (Khuyến nghị) |
