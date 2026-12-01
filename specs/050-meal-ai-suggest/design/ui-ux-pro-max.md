# ui-ux-pro-max — Gợi ý món

## Truy vấn đã chạy
- `search.py "AI generate suggestions loading error retry" --domain ux -n 5`
- `search.py "form chips optional fields helper text privacy notice" --domain ux -n 5`
- `search.py "result list cards actions external link new tab" --domain ux -n 4`

## Áp dụng
- AI Disclaimer: kết quả ghi rõ do AI tạo, kèm lời nhắc.
- Error Messages, Error Placement: lỗi có khối tóm tắt và nằm cạnh nhóm chip, được đọc cho trình đọc màn hình.
- Submit Feedback: nút khóa khi đang hỏi, có khung chờ và câu báo thời gian chờ.
- Chip Collection Reflow: chip xuống dòng, không cuộn ngang, không cắt chữ.
- Form Labels: mọi ô có nhãn hiển thị.
- Bỏ qua: Streaming (kết quả ngắn, kiểm xong mới hiện), Feedback Loop (ngoài phạm vi).

## Quyết định giao diện
- Trang riêng `/meals/suggest`, một cột; kết quả nằm dưới biểu mẫu.
- Khung "Gửi cho AI" đứng ngay trên số lượt và nút gửi.
- Mỗi món một thẻ; "Dán link công thức" là nút chính, hai nút còn lại là nút viền.
- Mockup bản 3 đã được duyệt (bản 1 có dị ứng, bản 2 có ô đồng ý đều đã bỏ).
