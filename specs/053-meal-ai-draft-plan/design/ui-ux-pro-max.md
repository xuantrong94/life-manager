# ui-ux-pro-max — AI lập bản nháp Thực đơn

## Truy vấn đã chạy
- `search.py "ai generated draft preview apply confirm overwrite loading skeleton retry" --domain ux -n 4`
- `search.py "multi select checklist sheet two step wizard progress" --domain ux -n 3`

## Áp dụng
- AI Interaction / Disclaimer: nội dung AI có nhãn chữ "AI đề xuất" và khung ghi chú nói rõ dữ liệu gửi, app không lọc dị ứng.
- AI Interaction / Feedback Loop: nút "Lập lại" và "Thử lại" ở bước xem trước và khi lỗi (mỗi lần trừ một lượt, hiện số lượt còn).
- Feedback / Progress Indicators: Sheet hai bước có chỉ báo "Bước 1/2", "Bước 2/2".
- Feedback / Confirmation Messages: toast sau Áp dụng, Hoàn tác 6 giây; hộp xác nhận khi ghi đè.
- Bỏ qua: hiệu ứng chuyển động, ảnh, biểu tượng riêng cho AI.

## Quyết định giao diện
- Điện thoại: Sheet toàn chiều rộng; bước 1 gồm tùy chọn, danh sách tick, khung ghi chú, nút Gửi AI; bước 2 là xem trước theo ngày, nút Áp dụng.
- Trạng thái: đang chạy (skeleton + Hủy), lỗi/hết lượt (giữ lựa chọn, Thử lại, Xếp tay), thiếu khóa (nút mờ kèm giải thích).
- Mockup cần được người dùng xem và duyệt trước khi lập task.
