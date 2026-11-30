**Đã làm:** chip "Mẫu Học tập" khi thêm Thói quen (điền sẵn 10 giờ mỗi tuần, khóa Kiểu, bỏ chọn trả về giá trị trước); thẻ Bài tập ở trang chi tiết của mẫu này (thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác, nhóm Đã xong, chữ Quá hạn); bảng `habit_items` (migration 0016, đã áp dụng vào database dev trên máy này). Thêm `DropdownMenuRadioItem` và prop tùy chọn `fallbackFocus` cho `Sheet`.

**Lệch kế hoạch:** ngày hạn hiện "Thứ Sáu, 04/12" theo hàm ngày sẵn có, khác "T6, 4/12" trong mockup; hạn khác năm hiện thêm năm. `Sheet` được sửa dù không nằm trong mục 6, để trả tiêu điểm đúng sau khi sửa từ menu và sau khi thêm mục đầu tiên.

**Kiểm thử:** Vitest 211 đạt, test:db 103 đạt (có cách ly hai người dùng, Thói quen không phải mẫu, đã lưu trữ, mốc 200, khôi phục), tsc, eslint, next build đạt. Playwright (Cốc Cốc) trên localhost, tài khoản thử đã xóa: luồng mẫu, thêm, lỗi nhập, đổi trạng thái bằng bàn phím, tải lại, sửa, xóa và Hoàn tác, mất mạng (chặn đổi trạng thái và nút Thêm), không lỗi console; không tràn ngang ở 390, 768, 1280, 375 và chữ 200%; mọi nút trong thẻ đủ 44px. Ảnh chụp ở `design/feat-0042/screens/` (390, 768, 1280 × light, dark), thêm menu, sheet mẫu, lỗi, Hoàn tác, chữ 200%. Chưa kiểm: trình đọc màn hình thật, bản production chạy thật, khung chờ riêng của thẻ.

**Việc còn lại:** xem `deferred-work.md`, mục self review of feat-0042.
