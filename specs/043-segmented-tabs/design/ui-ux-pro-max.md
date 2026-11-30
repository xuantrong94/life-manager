# ui-ux-pro-max — Thanh chọn liền khối

## Truy vấn đã chạy
- `search.py "segmented control keyboard radio group" --domain ux -n 3`
- `search.py "horizontal scroll tabs overflow affordance" --domain ux -n 3`
- `search.py "tabs segmented radio group" --stack shadcn`

## Áp dụng
- Thứ tự bàn phím theo thứ tự nhìn; trạng thái chọn được khai đúng nghĩa (link: aria-current; form: radio).
- Trang không cuộn ngang: chỉ riêng thanh chuyển trang cuộn bên trong khung; mục đang chọn được cuộn vào tầm nhìn.
- "Tabs cho các phần nội dung liên quan": chỉ dùng role tab khi có panel; lựa chọn trong form dùng radio.
- Gợi ý nút play/pause và scroll-behavior toàn trang không liên quan.
