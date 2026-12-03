# Bằng chứng chạy ui-ux-pro-max

## Truy vấn đã chạy (2026-12-03)
1. `search.py "recipe step images list reorder buttons" --domain ux -n 4`
2. `search.py "image lazy loading aspect ratio placeholder broken alt" --domain ux -n 4`

## Kết quả áp dụng
- Ảnh có chữ thay thế mô tả bước; tải chậm (`loading="lazy"`) cho ảnh dưới màn đầu; giữ chỗ theo tỉ lệ 4:3 để không giật bố cục.
- Thư viện dùng bản thu nhỏ, không tải ảnh gốc.
- Nút Lưu khóa và hiện đang xử lý trong lúc tải ảnh để không gửi hai lần.
- Đổi thứ tự bằng nút lên/xuống 44px, cách nhau 8px; nút đầu/cuối bị khóa.

## Mockup
`mockup-cach-lam-co-anh.html`: bổ sung trên nền giao diện feat-0073 (thư viện, chi tiết, biểu mẫu, bản nháp, trạng thái), desktop và 390px, sáng và tối. Ô màu là chỗ giữ ảnh, không dùng tài nguyên ngoài. Biểu mẫu nền theo `specs/072-meals-ui-redesign/design/mockup-form-cong-thuc-*.html`.

## Lệch so với mockup gốc của người dùng (đã chốt ở vòng 4)
- Bỏ nút "Thêm ảnh"; thêm nút lên/xuống; thêm ảnh đại diện.
