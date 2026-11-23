| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| const:vi (planned, src/lib/i18n/vi.ts) | hiện thực vi.ts + hàm t(key) | giống: cùng file và mục đích AD-8; khác: thêm hàm t kiểu an toàn | cao | Tái sử dụng | chuyển const:vi planned → active bằng chính file này; t đăng ký mới fn:t | Tái sử dụng (Recommended) |
| const:DEFAULT_TIMEZONE (planned, src/lib/dates.ts) | hằng 'Asia/Ho_Chi_Minh' | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active | Tái sử dụng (Recommended) |
| mod:lib-dates (planned, src/lib/dates.ts) | hiện thực các hàm ngày giờ | giống: cùng file; khác: có danh sách hàm cụ thể | cao | Tái sử dụng | chuyển planned → active, hàm đăng ký fn:* riêng | Tái sử dụng (Recommended) |
