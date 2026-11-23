| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Duyệt thiết kế | Màu và token cho 2 màn lấy nguồn nào: Stitch (nút #256441, nền #FDF9F5) hay token dự án (accent #3F7D58, nền #FFFFFF)? | Giữ token dự án |
| 1 | Bố cục | Kiểu ô nhập: nền đặc như Stitch (#F7F3EF, không viền, focus vòng 2px) hay viền hairline 1px nền trắng theo MASTER? | Nền đặc như Stitch, thêm viền hairline mờ (đính chính ở vòng 4: viền đủ 3:1) |
| 1 | Tài nguyên và banner | Dùng ảnh banner nào khi mới có một ảnh sáng ngang 1024x474? | Dùng ảnh bạn gửi; desktop cắt object-cover; chế độ tối giảm sáng bằng CSS |
| 1 | Bố cục | Banner mobile tràn viền hay thụt lề; chia đôi ở màn rộng; màn /login suy từ /register? | Tràn viền mobile, chia đôi từ 768px, login suy từ register |
| 2 | Trạng thái lỗi, rỗng, tải | Chốt hành vi trạng thái: lỗi từng ô, tóm tắt lỗi, đang gửi, lỗi mạng, banner chưa tải? | Cả bốn: lỗi từng ô khi rời ô cộng khối tóm tắt có link; nút đang gửi vô hiệu có spinner; lỗi mạng có nút thử lại; banner chưa tải có nền pastel giữ chỗ |
| 2 | Truy cập | Những cam kết truy cập nào đưa vào tiêu chí chấp nhận? | Cả bốn: nhãn hiển thị, autocomplete đúng, cho dán và trình quản lý mật khẩu; focus vào khối tóm tắt role=alert, nút mắt aria-label và aria-pressed; vùng chạm từ 44px, vòng focus rõ, tương phản từ 4.5 tới 1 sáng và tối; tôn trọng prefers-reduced-motion, chữ phóng 200 phần trăm không vỡ |
| 2 | Chế độ sáng tối | Chế độ sáng tối cho hai màn này? | Theo cài đặt hệ thống, không có nút chuyển |
| 2 | Nội dung chữ | Nội dung chữ dùng thế nào? | Dùng chữ của Stitch cho /register; /login giữ Chào bạn quay lại |
| 3 | Tái sử dụng registry | Cấu trúc UI mới so với AuthForm, actions, route hiện có? | Mở rộng: shadcn Input, Button, Label cộng PasswordField, FormErrorSummary, AuthShell |
| 3 | Phạm vi và loại trừ | Xác nhận các mục phạm vi và loại trừ? | Thêm ô nhập lại mật khẩu kiểm khớp ở server (Zod) không đổi DB; bỏ khỏi sản phẩm thanh xem trước, bảng token, mã xuất mẫu, Tailwind CDN, Material Symbols (dùng Lucide); bỏ bóng đổ trên nút và gradient chữ trên banner; không thêm quên mật khẩu, ghi nhớ tôi, đăng nhập mạng xã hội, không đổi phạm vi backend |
| 3 | Dữ liệu và cách ly người dùng | Có đụng DB, migration hay cách ly người dùng không? | Không áp dụng: không đổi DB, migration, cookie, proxy, AD-1; người dùng xác nhận ở câu Phạm vi chọn không đổi DB và không đổi phạm vi backend |
| 3 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: email trùng thông báo chung; mật khẩu có dấu cách hoặc rất dài tối đa 128, tên toàn dấu cách, email hoa thường; link chuyển trang giữ next, đã đăng nhập vào /login thì về trang chủ, bấm hai lần; banner lỗi tải hoặc không có ảnh form vẫn dùng được không dịch bố cục |
| 3 | Kiểm thử | Kiểm thử chấp nhận các mục nào? | Vitest cho Zod (confirmPassword, chuẩn hóa) cộng ảnh chụp thật 390/768/1280 sáng tối cả login và register; không chọn script đo tương phản riêng (đo tương phản ghi trong ui-ux-pro-max.md) |
| 3 | Phụ thuộc và rủi ro | Cho phép cài phụ thuộc và tối ưu banner không? | Cho phép cài shadcn (Label, Button, Input) và phụ thuộc Radix, cva cần thiết qua pnpm; tối ưu banner từ 338 KB xuống tối đa 150 KB WebP, khai báo width và height, next/image priority |
| 4 | Duyệt thiết kế | Mockup bổ sung (login, tối, tablet và desktop, đang gửi, lỗi mạng, banner của bạn) đã đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
| 4 | Truy cập | Đính chính: viền hairline mờ chỉ đạt 1,22 tới 1 nên xử lý viền ô nhập thế nào? | Viền đủ 3:1: #928D85 sáng, #77736B tối |
| 4 | Phụ thuộc và rủi ro | Màu viền ô là token mới (--color-border-field) nên thêm token thế nào khi validate.py đối chiếu DESIGN.md và MASTER.md? | Thêm vào cả DESIGN.md và MASTER.md trong task này |
