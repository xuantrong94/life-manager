**Nguyên nhân (đã đo, khớp giả thuyết):** khi một sheet đóng, `Sheet.tsx` tăng bộ đếm `suppressNextPopState` rồi gọi `history.back()` sau khi trình nghe đã gỡ; bộ đếm còn lại và nuốt lần Back thật ở sheet sau.

**Đã sửa:** bỏ bộ đếm; đánh dấu đúng sự kiện `popstate` do Sheet tạo bằng một trình nghe một lần ở pha capture, trình nghe của sheet bỏ qua sự kiện đó. Chỉ đổi `src/components/shared/Sheet.tsx`.

**Kiểm hồi quy (Playwright, Cốc Cốc, localhost, 390 và 1280px, 34/34 đạt):** Back đóng sheet sau khi đóng bằng nút Đóng, Esc, Hủy, Lưu, Bỏ thay đổi, áp dụng bộ lọc; nhập dở vẫn hỏi "Bỏ thay đổi?"; menu + sang Việc và Ghi chú mới đúng; lọc Công thức tới đúng địa chỉ. Kịch bản lưu ở `specs/082-bug-sheet-back/evidence/`. Trước khi sửa, ca "Back sau khi đóng bằng nút" trượt ở cả hai kích thước.

**Tự động:** tsc, eslint, vitest 366/366, build đạt. Không thêm test vào repo theo lựa chọn của người dùng.
