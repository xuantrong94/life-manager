# ui-ux-pro-max — Danh sách đi chợ

## Truy vấn đã chạy
- `search.py "shopping checklist grouped list checkbox tick strike-through" --domain ux -n 3` (không có mục khớp đủ gần; dùng quy tắc chung bên dưới)
- `search.py "icon set consistent stroke svg category" --domain icons -n 3` (không có kết quả trong cơ sở dữ liệu; dùng mặc định chung: một bộ icon, cùng độ dày nét, SVG, không emoji)

## Áp dụng
- Không dùng emoji làm icon; một bộ SVG cùng độ dày nét (style-consistent), một màu theo token để đổi theo sáng tối.
- Trạng thái không chỉ bằng màu: dòng đã mua có tick, gạch ngang và chữ "Đã mua".
- Mục tiêu chạm 44px; checkbox lớn 24px trong hàng cao 56px.
- Empty states có thông điệp và nút; confirmation: toast Hoàn tác 6 giây, hộp xác nhận khi xóa dòng không còn trong thực đơn.
- Bỏ qua: hiệu ứng chuyển động, ảnh nguyên liệu.

## Quyết định giao diện
- Điện thoại: thanh tiêu đề + tiến độ, khung ghi chú cảnh báo, nhóm Cần mua theo nhóm thực phẩm (icon + chữ), nhóm Đã mua gập được, nút "+ Thêm mục", "Cập nhật từ thực đơn", "Sao chép".
- Icon nhóm do người dùng cung cấp (prompt ở `icon-prompts.md`), 6 tệp SVG ở `design/icons/`; task chép vào `public/icons/shopping/<nhóm>.svg`.
- Mockup cần được người dùng xem và duyệt trước khi lập task.
