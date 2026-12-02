# ui-ux-pro-max — Khung giao diện dùng chung (Story 7.1)

## Truy vấn đã chạy
- `search.py "collapsible sidebar navigation accessibility" --domain ux -n 3`
- `search.py "mobile top bar drawer bottom tab bar" --domain ux -n 3`
- `search.py "dark mode toggle theme" --domain ux -n 3` (không có kết quả)
- `search.py "sidebar" --stack shadcn -n 4`

## Áp dụng
- Skip Links: giữ liên kết bỏ qua tới nội dung.
- Keyboard Navigation: mọi điều khiển dùng được bằng bàn phím, focus thấy rõ, ngăn kéo đóng bằng Esc.
- Mobile First: khung điện thoại là mặc định, thanh bên từ 768px.
- shadcn Sidebar: dùng component Sidebar và SidebarProvider thay vì tự dựng.
- Giao diện tối: không có mục trong cơ sở dữ liệu; theo token có sẵn của dự án.
