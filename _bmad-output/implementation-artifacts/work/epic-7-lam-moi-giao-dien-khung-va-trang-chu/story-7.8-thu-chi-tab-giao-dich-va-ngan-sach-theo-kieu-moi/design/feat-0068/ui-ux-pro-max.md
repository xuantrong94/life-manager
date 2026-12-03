# Bằng chứng chạy ui-ux-pro-max

## Truy vấn đã chạy (2026-12-03)
1. Skill `ui-ux-pro-max`: finance dashboard page: segmented tabs, month navigator and filters, 3 summary stat cards, transaction list + budget card two-column, mobile-first, shadcn, Tailwind v4
2. `search.py "dashboard summary cards list responsive" --domain ux -n 4`
3. `search.py "select progress alert dialog" --stack shadcn -n 4`

## Kết quả áp dụng
- Vùng chạm >= 44px, khoảng cách >= 8px; không cuộn ngang ở 390px.
- Một nút chính mỗi màn hình; hành động trong thẻ là liên kết chữ.
- Số tiền dùng `tabular-nums`; thu/chi có dấu +/-, không chỉ dựa vào màu.
- shadcn `Select` đủ Trigger, Value, Content, Item; hộp xác nhận dùng Dialog/AlertDialog.
- Skeleton giữ đúng chỗ để không xê dịch bố cục; hiệu ứng <= 250ms, tắt khi giảm chuyển động.

## Mockup
Người dùng tự cung cấp (stitch), không dựng mockup mới. File: `mockup-desktop.html`, `mockup-mobile.html`, ảnh `mockup-desktop.png`, `mockup-mobile.png`.

## Lệch so với mockup (đã được duyệt ở vòng 4)
- Giữ khung chung và nút "+" của story 7.1 (không dùng nút nổi "Thêm nhanh" của mockup).
- Màu, chữ theo token `DESIGN.md`.
- Thêm menu "Khác" cho Hóa đơn, Tiết kiệm, Ví, Danh mục.
- "Thêm giao dịch" trong thẻ là liên kết chữ; bỏ "Ghi mới" cạnh tiêu đề. Trạng thái rỗng giữ một nút.
- Bốn mục không có mockup suy theo cùng kiểu thẻ.
