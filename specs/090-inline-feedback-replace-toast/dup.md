| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:notifyInfo, fn:notifyError, fn:notifyOffline, fn:notifyUndo, fn:notifyAction | Phản hồi tại chỗ | Giống: chữ ký và thời gian 4/6 giây; khác: hiện ở khe dưới tiêu đề thay toast, thêm kind | Cần | Mở rộng | Giữ API để 233 lời gọi không phải sửa | Giữ API notify*, đổi nơi hiển thị (Recommended) |
| cmp:AppToaster | Nơi hiện phản hồi | Giống: một phản hồi mỗi lúc; khác: toast nổi đáy màn hình | Không | Tạo mới | Gỡ AppToaster, thay bằng FeedbackSlot đặt dưới tiêu đề | Gỡ sonner + <Toaster> sau task B |
| fn:notifyHabitLogSaved | Phản hồi ghi nhận Thói quen | Giống: kèm Hoàn tác; khác: hiện tại chỗ | Cần | Tái sử dụng | Gọi notifyUndo nên tự đổi theo | notify.ts giữ tên hàm, đổi ruột (Recommended) |
| cmp:OfflineBanner | Báo mất mạng | Giống: báo mất kết nối; khác: banner thường trực, notifyOffline báo thao tác bị chặn | Không | Tái sử dụng | Giữ nguyên banner | Không áp dụng (Recommended) |
