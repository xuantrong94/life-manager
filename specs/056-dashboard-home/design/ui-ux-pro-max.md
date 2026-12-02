# ui-ux-pro-max — Dashboard (trang chủ)

## Truy vấn đã chạy
- `search.py "dashboard overview cards summary progress empty state skeleton" --domain ux -n 3`
- `search.py "dashboard layout calendar todo summary cards" --domain chart -n 2`

## Áp dụng
- Empty States: thẻ chưa có dữ liệu hiện "Chưa có dữ liệu" kèm nút mở khu vực, không hiện "0".
- Progressive Loading: lời chào hiện ngay, từng khối có skeleton riêng (không spinner chặn cả trang).
- Content Jumping: skeleton cùng chiều cao với khối thật để tránh nhảy bố cục.
- Không dùng màu làm tín hiệu duy nhất: thanh tiến độ luôn có nhãn số; trạng thái Việc đã xong có tick và chữ.
- Bỏ qua: hiệu ứng chuyển động, ảnh, popup chào mừng (EXPERIENCE tránh).

## Quyết định giao diện (theo EXPERIENCE.md)
- Điện thoại: lời chào → To-do → Thẻ (2 cột) → Lịch; tablet: Thẻ (3 cột) rồi hai cột Lịch/To-do; desktop: Thẻ rồi Lịch (trái, rộng) + To-do (phải).
- Chỉ có ba thẻ (Thu chi, Thói quen, Thực đơn); không thẻ Ghi chú, không dòng sách.
- Mockup cần được người dùng xem và duyệt trước khi lập task.
