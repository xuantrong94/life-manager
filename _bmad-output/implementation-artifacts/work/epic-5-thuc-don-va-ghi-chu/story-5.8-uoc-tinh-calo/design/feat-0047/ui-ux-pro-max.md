# ui-ux-pro-max — Story 5.8

## Truy vấn đã chạy
- `search.py "form inline per-item select optional enhancement disclosure" --domain ux -n 4`
- `search.py "summary stat card estimated value missing data" --domain ux -n 4`

## Áp dụng
- Form Labels: ô chọn nguyên liệu trong bảng và ô số gam có nhãn hiển thị, không dùng placeholder thay nhãn.
- Error Placement: lỗi số gam nằm ngay dưới ô, nối bằng `aria-describedby`.
- Focusable Error Summary: lỗi số gam cũng vào khối tóm tắt lỗi sẵn có của biểu mẫu (`FormErrorSummary`); mở phần "Đổi" của dòng bị lỗi để đưa tiêu điểm tới ô.
- Chip Collection Reflow (nguyên tắc xuống dòng): tên nguyên liệu và tên trong bảng xuống dòng, không cắt chữ.
- Submit Feedback: không đổi, dùng trạng thái lưu sẵn có.
- Bỏ qua: Bulk Actions, Auto-Play Video (không liên quan).

## Quyết định giao diện
- Thẻ "Calo ước tính" nằm trên danh sách nguyên liệu, nền cam pastel (token `card-orange`), chữ `ink-primary`.
- Số cả món và mỗi suất làm tròn đến 10 kcal; phần cách tính hiện số từng dòng (làm tròn 1 kcal) trong khối đóng/mở.
- Thiếu dữ liệu được nói bằng chữ, không chỉ bằng màu.
- Biểu mẫu: mỗi dòng nguyên liệu thêm một dòng trạng thái calo; bấm "Đổi" mới hiện ô chọn và ô gam.
- Ô chọn dùng `<select>` gốc của trình duyệt (bàn phím và trình đọc màn hình dùng được sẵn).
