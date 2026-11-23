| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Story 1.6 làm những hạng mục nào? | Cả bốn: đổi tên hiển thị, múi giờ, giao diện sáng/tối/hệ thống, và dùng múi giờ mới trong lib/dates.ts (SAU ĐÓ người dùng bỏ múi giờ ở vòng 3, xem dòng vòng 3) |
| 1 | Dữ liệu và cách ly người dùng | Giao diện sáng/tối lưu ở đâu để không nháy màu? | Cookie đọc sớm đặt data-theme trên html, DB (user_settings) là nguồn sự thật |
| 1 | Chế độ sáng tối | Cách áp dụng chế độ sáng/tối/hệ thống? | Ba lựa chọn Sáng, Tối, Hệ thống; áp dụng ngay khi chọn; Hệ thống theo prefers-color-scheme |
| 1 | Bố cục | Cách lưu trên trang cài đặt? | Ô tên có nút Lưu; giao diện áp dụng ngay khi chọn kèm toast Đã lưu |
| 2 | Bố cục | Bố cục trang /settings? | Một cột, khối Hồ sơ (tên + email chỉ đọc), khối Giao diện (3 chip Sáng/Tối/Hệ thống có icon), Đăng xuất ở cuối; desktop rộng tối đa 640px |
| 2 | Phạm vi và loại trừ | Tên hiển thị hiện ở đâu ngoài /settings? | Chân thanh bên và đầu trang /more, kèm hình tròn chữ cái đầu; không ảnh đại diện |
| 2 | Dữ liệu và cách ly người dùng | Bản ghi user_settings tạo khi nào? | Tạo lười khi lưu lần đầu (upsert theo user_id); chưa có bản ghi thì dùng mặc định |
| 2 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: giá trị bị sửa tay (tên, giao diện) bị server từ chối bằng Zod; mất mạng chặn bằng requiresOnline; lưu lỗi hoàn lại lựa chọn cũ và toast lỗi, giữ tên đã nhập; đăng nhập đồng bộ cookie giao diện từ DB, đăng xuất xóa cookie |
| 3 | Phạm vi và loại trừ | Danh sách múi giờ rút gọn gồm những gì? | Bỏ tính năng múi giờ |
| 3 | Phạm vi và loại trừ | Phạm vi sau khi bỏ múi giờ, bảng user_settings giữ cột nào? | Phiên bản chỉ sử dụng ở Việt Nam. Chỉ user_id, theme, timestamps; không tạo cột timezone, week_starts_on; lib/dates.ts giữ nguyên |
| 3 | Phụ thuộc và rủi ro | Docs ghi múi giờ (epics.md Story 1.6, data-model.md) xử lý thế nào? | Task này sửa epics.md và data-model.md cho khớp: bỏ múi giờ, ghi lý do chỉ dùng ở Việt Nam |
| 3 | Truy cập | Trợ năng cho khối giao diện? | Bỏ phần múi giờ; giao diện dùng chip có chữ + icon + dấu tích, aria-pressed trong role group (theo guideline Compact Control Semantics của skill), vùng chạm 44px; toast aria-live; lỗi tên gắn FormErrorSummary/aria-describedby |
| 3 | Phụ thuộc và rủi ro | Đọc cookie ở root layout làm mọi trang động, xử lý thế nào? | Đặt data-theme bằng script nội tuyến chạy sớm, thêm kiểm thử build không vỡ (Suspense nếu cần phải đọc cookie phía server) |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Cả ba: unit schema Zod và hàm thuần; DB upsert theo user_id, cách ly, lưu đồng thời không lỗi; giao diện đo tương phản sáng/tối của chip chọn, ảnh chụp 375px và 1280px, kiểm tra không nháy theme khi tải lại |
| 4 | Trạng thái lỗi, rỗng, tải | Trạng thái và nội dung chữ trên /settings? | Tải: skeleton 2 khối; lưu tên: nút Đang lưu…; xong toast Đã lưu; lỗi tên Tên cần từ 1 đến 80 ký tự; lỗi lưu Không lưu được, thử lại; Đăng xuất nút viền cuối trang, không hỏi lại |
| 4 | Tái sử dụng registry | Tái sử dụng gì từ registry? | Tái sử dụng tbl:user_settings (planned thành active), route:/settings (đổi từ trang giữ chỗ), act:logoutAction, fn:safeAction, fn:ownedBy, fn:requireUser, Chip, ChipRow, Skeleton, notify, Button requiresOnline, FormErrorSummary; tạo mới feature settings (schema, queries, actions, logic, UserBadge) |
| 4 | Tài nguyên và banner | Có banner hoặc ảnh không? | Không áp dụng: không banner, không ảnh; icon Lucide có sẵn; mockup tôi dựng bằng HTML |
| 4 | Duyệt thiết kế | Mockup /settings (2 khối, không múi giờ, tên ở /more và chân thanh bên) đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
| 4 | Nội dung chữ | Chốt các chuỗi chữ trên /settings qua vi.ts? | Đúng như đề xuất: tải skeleton 2 khối; nút Đang lưu…; toast Đã lưu; lỗi tên Tên cần từ 1 đến 80 ký tự; lỗi lưu Không lưu được, thử lại; nút Đăng xuất viền cuối trang không hỏi lại |
