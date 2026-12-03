# Bằng chứng chạy ui-ux-pro-max

## Truy vấn đã chạy (2026-12-03)
1. `search.py "meal planner recipe app mobile first cards" --domain product -n 3`
2. `search.py "loading skeleton empty state error" --domain ux -n 3`
3. `search.py "modal bottom sheet form unsaved changes confirm" --domain ux -n 3`
4. `search.py "touch target drag and drop alternative" --domain ux -n 3`
5. `search.py "weekly calendar grid responsive mobile" --domain ux -n 3`
6. `search.py "server components suspense loading forms" --stack nextjs -n 2`

## Kết quả áp dụng
- Bố cục mobile-first, không cuộn ngang ở 390px; thẻ công thức tông ấm theo token sẵn có.
- Lỗi đặt cạnh ô, nối bằng `aria-describedby`, tóm tắt lỗi có `role=alert`; trạng thái rỗng có lời mời và hành động.
- Gửi biểu mẫu có trạng thái đang xử lý rồi thông báo thành công hoặc lỗi.
- Kéo thả luôn có cách thay thế một chạm và bàn phím; khoảng cách vùng chạm >= 8px, kích thước >= 44px theo quy ước dự án.
- Khung chờ theo Suspense hoặc `loading.tsx`.

## Mockup
Người dùng cung cấp (Stitch), 18 tệp `mockup-*.html` trong thư mục này; chỉ đã xóa nhãn mã hộp thoại. Không dựng mockup mới.

## Lệch so với mockup (đã duyệt ở vòng 3 và 4)
- Giữ khung app; màu, chữ, icon theo dự án; một nút chính mỗi màn.
- Không có nút Thêm ảnh, ảnh bước, ảnh đại diện hay đổi thứ tự bước (thuộc hồ sơ 071, làm sau cả 3 task).
- Giữ loại món và mục tiêu AI của app; bỏ chữ "video"; số lượt lấy theo dữ liệu thật.
