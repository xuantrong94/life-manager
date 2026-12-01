# ui-ux-pro-max — Hồ sơ sức khỏe

## Truy vấn đã chạy
- `search.py "form conditional fields progressive disclosure validation" --domain ux -n 4`
- `search.py "sensitive health data privacy consent delete confirmation" --domain ux -n 4`

## Áp dụng
- Required Indicators: ô bắt buộc có dấu *.
- Form Labels: mọi ô có nhãn hiển thị.
- Inline Validation, Submit Feedback: lỗi ngay dưới ô kèm khối tóm tắt lỗi sẵn có; nút Lưu có trạng thái đang lưu.
- Confirmation Dialogs: xóa hẳn hồ sơ phải xác nhận.
- Confirmation Messages: toast sau khi lưu, xóa.
- Bỏ qua: Bulk Actions, Auto-Play Video (không liên quan).

## Quyết định giao diện
- Trang riêng `/meals/health`, một cột, vào bằng liên kết trên trang Thực đơn.
- Câu hỏi loại trừ đứng trước ô số đo; trả lời "Có" thì không có ô tính.
- Hai cách đặt mức calo là tabs 2 mục; mức vận động 5 mục là dropdown (quy tắc "Nhóm chọn một").
- Thẻ kết quả dùng token `card-orange` như thẻ calo; số làm tròn đến 10 kcal.
