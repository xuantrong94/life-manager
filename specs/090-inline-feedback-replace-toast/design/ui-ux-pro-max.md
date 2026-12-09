# UI UX Pro Max — Phản hồi tại chỗ thay toast (story 7.5)

| Truy vấn (`--domain ux`) | Kết quả | Áp dụng |
|---|---|---|
| `toast notification replacement inline feedback undo` | Toast Notifications; Inline Validation; Error Placement | Giữ tự ẩn 4 giây (6 giây khi có Hoàn tác), không để phản hồi treo mãi; lỗi của Sheet hiện ngay trong Sheet, cạnh nút Lưu |
| `success feedback inline status message live region` | Success Feedback; Submit Feedback; Contextual Live Badge Updates | Nút Lưu đi qua tải → thành công/lỗi (`FeedbackLabel`); chỉ một khe `role=status` mỗi trang, mỗi lúc một thông điệp trọn câu, không có nhiều vùng live tranh nhau |
| `undo action timeout destructive delete` | Confirmation Dialogs | Giữ hành vi hiện có: xóa thường dùng Hoàn tác 6 giây kèm vòng đếm ngược, tạm dừng khi rê chuột hoặc focus; các hộp xác nhận nguy hiểm hiện có (`ConfirmDangerDialog`) giữ nguyên |
