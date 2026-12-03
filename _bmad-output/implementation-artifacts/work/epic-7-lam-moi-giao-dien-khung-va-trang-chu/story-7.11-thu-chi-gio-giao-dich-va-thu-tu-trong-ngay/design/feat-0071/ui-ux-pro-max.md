# Bằng chứng chạy ui-ux-pro-max

## Truy vấn đã chạy (2026-12-03)
1. `search.py "date picker keyboard form" --domain ux -n 3`
2. `search.py "date picker popover calendar" --stack shadcn -n 3` (không ra mục phù hợp)

## Kết quả áp dụng
- Nhãn gắn với ô (`label for`), ngày định dạng theo locale tiếng Việt, lỗi hiện dưới ô.
- Theo hướng dẫn chung của skill: vùng chạm >= 44px, dùng được bằng bàn phím, Esc đóng lịch và trả tiêu điểm.
- Shadcn stack không có mục riêng cho date picker: dùng tài liệu shadcn Popover + Calendar.

## Mockup
`mockup.html`, `mockup.png` (390px mỗi khung, sáng và tối), người dùng đã duyệt ở vòng 4.
