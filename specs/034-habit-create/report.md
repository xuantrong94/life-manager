**Đã làm:** trang `/habits` (danh sách, trạng thái rỗng, khung tải, sheet tạo và sửa), bảng `habits` (migration 0014, chỉ thêm bảng), queries và actions cách ly theo người dùng với khóa tư vấn chống trùng tên và quá 100; tách `IconPicker`, `ColorPicker` trên radio-group của shadcn (tải 1 file đã được người dùng cho phép), 6 màu chuyển sang `src/lib/card-colors.ts`.

**Kiểm thử:** vitest 168/168, test:db 78/78, tsc, eslint, registry, validate đạt; prettier đạt trên file của task. Test đổi tên đồng thời đã được thử bằng cách bỏ khóa (fail) rồi khôi phục (đạt). Không chạy `next build`.

**Trình duyệt tích hợp (khung ẩn, tài khoản test cục bộ):** tạo và sửa Thói quen, lỗi nhập, trùng tên, khóa Lưu khi giả lập mất mạng, khóa kiểu khi sửa; chữ 200% ở 390px không tràn ngang; sau sửa review: link tóm tắt lỗi đưa tới đúng ô mà sheet vẫn mở, chip gợi ý rộng 44 đến 63px, ô phút không xóa lỗi ô giờ, tiêu đề giữ nguyên khi đóng sheet sửa. Ảnh chụp 390/768/1280 sáng, tối trong screens/ (chụp trước lượt sửa review).

**Code review (5 subagent) đã sửa:** (high) link trong khối tóm tắt lỗi đóng sheet, mất dữ liệu; sửa ở `FormErrorSummary` dùng chung nên áp dụng cho mọi biểu mẫu. (medium) action ném lỗi không được bắt; đổi giờ/phút chuyển sang `logic.ts` có test và không còn xóa nhầm lỗi; chip gợi ý đủ 44px; khung tải hiện tiêu đề thật; thêm test còn thiếu. (low) khóa i18n thô, tiêu đề nhảy khi đóng, thông báo chữ số, lỗi đơn vị, giới hạn 100 hiện trong biểu mẫu, chuẩn hóa NFC, kiểu forced-colors, ghi ngoại lệ AD-10.

**Lệch kế hoạch và ngoại lệ:**
- Trạng thái rỗng dùng `EmptyState` sẵn có nên khác mockup (khung nét đứt, vòng icon xanh dương, tiêu đề riêng, nút có dấu +); người dùng chọn "Giữ khung có sẵn (Recommended)".
- AD-10: thẻ Thói quen là `<button>` viết tay vì `shared/Card` chỉ nhận liên kết.
- Mục 10 bổ sung `fn:splitDurationMinutes`, `fn:readHabitTarget` sau review.
- Prettier định dạng lại một số đoạn cũ trong file đã sửa.

**Chưa kiểm:** phím mũi tên bằng bàn phím thật (chỉ giả lập giữ phím); lưu thử một Danh mục sau khi tách bộ chọn; khung tải so bằng số đo trước lượt sửa review, chưa đo lại; giới hạn 100 và action ném lỗi chưa thử trên giao diện; forced-colors chưa nhìn thật.

**Việc còn lại (hoãn, ở `deferred-work.md`):** ràng buộc DB; quy tắc mục lưu trữ (Story 4.8); gộp hàm tên sang src/lib; focus sau mục đầu tiên; error boundary; test tương tác bộ chọn; Badge 12px; lỗi hydration ở QuickAddButton.
