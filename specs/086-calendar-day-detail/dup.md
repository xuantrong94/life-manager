| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Sheet | Hộp thoại (desktop) / drawer (mobile) chi tiết ngày | Giống: đã tự đổi dialog/drawer theo 768px, có Back | Cần | Tái sử dụng | Không dựng modal thứ hai | Đồng ý (Recommended) |
| cmp:EventList | Danh sách Sự kiện + Hóa đơn của ngày | Giống: hàng Sự kiện, Hóa đơn chỉ đọc, ?edit=; khác: thêm ghi chú, nhãn loại, nằm trong hộp thoại | Cần | Mở rộng | Bỏ vị trí dưới lưới, chuyển vào DayDetailSheet | calendar hiển thị title, click ô ngày hiển thị chi tiết ngày, mỗi sự kiện cũng nhiều thông tin hơn |
| cmp:EventSheet, act:createEventAction | Tạo Sự kiện nhanh và "Thêm chi tiết" | Giống: tạo Sự kiện; khác: chỉ tiêu đề, mặc định cả ngày; EventSheet nhận giá trị điền sẵn | Cần | Mở rộng | Một đường lưu duy nhất | Nhập nhanh ngay trong modal (Recommended) |
| cmp:QuickAddSheet, fn:resolveQuickAddDate | Thêm Sự kiện theo ngày đang xem | Giống: mở EventSheet với ngày; khác: menu + chung, không gắn ô ngày | Không | Tái sử dụng | Nút + vẫn là lối chung | Đồng ý (Recommended) |
| cmp:CalendarGrid | Chạm ô mở chi tiết ngày | Giống: ô ngày, nhãn tiêu đề desktop; khác: mở hộp thoại | Cần | Mở rộng | Giữ roving tabindex | Đồng ý (Recommended) |
