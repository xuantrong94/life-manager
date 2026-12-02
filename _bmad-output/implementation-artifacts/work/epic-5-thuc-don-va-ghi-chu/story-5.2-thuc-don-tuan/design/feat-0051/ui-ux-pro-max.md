# ui-ux-pro-max — Thực đơn tuần

## Truy vấn đã chạy
- `search.py "weekly planner schedule day selector horizontal scroll drag drop alternative" --domain ux -n 4`
- `search.py "meal plan empty state generate draft confirm overwrite undo" --domain ux -n 3`

## Áp dụng
- Dragging Movements (WCAG 2.2 AA): kéo thả chỉ ở máy tính, mọi thiết bị có nút "Chuyển sang…" và bàn phím.
- Horizontal Scroll: dải 7 ngày chia đều 7 ô, vừa 390px; chỉ cuộn khi chữ 200%.
- Empty States: tuần trống có thông điệp và nút "Lập tuần mới"; chưa có công thức thì nút tạo công thức.
- Confirmation Messages: toast sau khi lưu, bỏ món có Hoàn tác 6 giây, Lập lại và xóa tuần có xác nhận.
- Bỏ qua: hiệu ứng chuyển động, ảnh món (ngoài phạm vi).

## Quyết định giao diện
- Điện thoại: bộ chuyển tuần, tab Hôm nay / Cả tuần, dải 7 ngày, danh sách bữa Trưa, Tối, Phụ của ngày chọn; máy tính 7 cột từ 1024px.
- Nhãn: Bản nháp / Đã duyệt, Bận / Rảnh, Lặp món, Nên ăn ngay, Để dành được, Công thức đã xóa.
- Mockup cần được người dùng xem và duyệt trước khi lập task.
