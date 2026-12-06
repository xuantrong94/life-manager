# Thời gian tìm (bản build production, Postgres local, 2026-12-06)

Dữ liệu một người dùng: 1.000 Ghi chú (nội dung khoảng 1.900 ký tự), 3.000 Việc, 1.000 Sự kiện (200 lặp hằng ngày), 5.000 Giao dịch có ghi chú. Đo trọn phản hồi của `GET /search?q=…`, 5 lượt.

| Từ khóa | Trước tối ưu | Sau tối ưu |
|---|---|---|
| khớp gần mọi mục | 973–2086 ms | 237–415 ms |
| không khớp | 150–387 ms | 135–281 ms |

Tối ưu: lọc bằng `toSearchKey` thay vì tính vị trí khớp cho mọi dòng; chỉ trích đoạn cho mục được hiển thị (không còn gửi cả nội dung Ghi chú xuống trình duyệt); thử cửa sổ 8 ngày trước khi mở rộng Sự kiện lặp.
