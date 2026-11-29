**Đã làm:** tab "Hôm nay" (mặc định) và tab "Danh sách" ở `/habits`; ghi nhanh một chạm theo 4 Kiểu theo dõi, tổng Kỳ hiện tại, Hoàn tác, sheet Ghi chú; bảng `habit_logs` (migration 0015, chỉ thêm bảng, đã áp vào database localhost); `periodProgress` cho Story 4.3; thêm `components/ui/textarea.tsx` theo shadcn (người dùng cho phép tải; nội dung 1 KB đã đọc, thay màu bằng token, dùng `cn` của dự án, đổi sang `export function` để registry nhận).

**Kiểm thử:** vitest 181/181, test:db 90/90, tsc, eslint, next build, prettier (file đã đổi), validate đạt. Test đánh dấu đồng thời đã thử bỏ khóa (fail) rồi khôi phục.

**Trình duyệt (Cốc Cốc headless, tài khoản test cục bộ, tạo thêm 2 thói quen "KT …" và còn một Bản ghi thử của "Nước lọc"):** ghi và Hoàn tác, ba chạm đồng thời chỉ thành một, phím Space giữ tiêu điểm, bỏ đánh dấu rồi Hoàn tác khôi phục ghi chú, lỗi nhập trong sheet, mất mạng, lưu lỗi trả số cũ; 390px chữ 100% và 200% không cuộn ngang, nút đo được tối thiểu 44px; đơn vị dài chỉ xuống dòng, không tràn thẻ (chèn thử vào DOM). Không có lỗi console trong các lượt kiểm sau khi sửa. Ảnh 390/768/1280 sáng, tối trong `design/feat-0039/screens/`.

**Lỗi tìm được khi kiểm và đã sửa:** đọc `?tab` ngoài Suspense làm Next.js báo lỗi; khung tải tab Hôm nay lệch 4px.

**Code review (5 subagent) đã sửa:** Hoàn tác bị bỏ qua khi hàng đang lưu (mất Hoàn tác); Hoàn tác không chặn khi mất mạng; sheet đóng được khi đang lưu; mở thẳng tab Danh sách hiện khung của tab Hôm nay; textarea tự viết; thiếu class gốc; mọi nút đều được xuống dòng (nay chỉ nút có đơn vị); sheet đánh dấu gửi lại ghi chú chưa sửa; tên có ký tự `$`; `Map.groupBy` cần Node 21; số trong toast chưa định dạng; Hoàn tác đánh dấu không đổi gì vẫn báo như thành công; `undoHabitLogAction` xóa được Bản ghi cũ (nay chỉ Bản ghi tạo trong 10 phút). Thêm 3 test DB và mở rộng 1 test. Sau sửa đã thử lại trên trình duyệt: Hoàn tác lúc đang lưu, Hoàn tác khi mất mạng, sheet khi đang lưu.

**Lệch kế hoạch và mockup:**
- Dòng tiến độ nằm dưới vạch (dùng `ProgressBar` nguyên trạng); người dùng chọn "Giữ ProgressBar (Recommended)".
- Sheet không có nút "Hủy"; người dùng chọn "Giữ như sheet khác (Recommended)".
- Cột `value` là integer. `plan.md` ghi lý do "khớp `habits.target_value`" là sai: cột đó là numeric. Lý do còn lại: mọi giá trị đều là số nguyên.
- Ngoài mục 10: `fn:habitPeriodStart`, `const:HABIT_LOG_DEFAULT_MINUTES`, `cmp:Textarea`. Cửa sổ Hoàn tác 10 phút là mặc định đặt khi sửa review.
- Nút chỉ chứa đơn vị người dùng nhập được xuống dòng (đã ghi trong phân tích đã duyệt). Nút "Đánh dấu" vừa đổi chữ vừa có `aria-pressed` (như đã chọn).

**Chưa kiểm:** trình đọc màn hình thật; forced-colors; trạng thái rỗng của tab Hôm nay trên trình duyệt; mở trang qua nửa đêm. Ảnh trong `screens/skeleton/` là khung trung tính đầu tiên (chụp khi tắt JavaScript); khung riêng của tab Hôm nay khớp trang đã tải ở 390/768/1280 theo số đo vị trí 3 thẻ trước lượt sửa review (mã khung đó không đổi), chưa chụp lại; khung riêng của tab Danh sách chưa đo lại phần thẻ.

**Việc hoãn:** xem mục feat-0039 trong `deferred-work.md`.
