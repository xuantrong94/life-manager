# Report feat-0106 — Việc đến giờ và Sự kiện đúng giờ

## Đã làm
- Loại mới `todo_time` ("Việc đến giờ", mặc định tắt, mốc 0/5/15/30/60 phút, mặc định 15), URL `/todo`, tiêu đề đẩy riêng.
- "Đúng giờ" (0) thêm vào cả Sự kiện sắp tới và Việc đến giờ; `planEventReminders` nhận lead 0.
- `planTodoReminders` thuần: Việc chưa xong có giờ, cửa sổ bù 30 phút, UTC+7, sourceId `<todoId>:<ngày>` nên Việc lặp nhắc từng ngày; Việc xong, đã xóa, không giờ bị bỏ.
- Collector `todo_time` trong engine dùng lại `listTodosForView` (không truy vấn chéo, không bảng mới, không migration).
- `NotificationTypeList` dùng shadcn Select thay `<select>` gốc theo quy ước dự án.
- Telegram: "⏰ {title} ({time}) còn {n} phút" / "đã đến giờ"; tin tổng hợp 08:00 giữ nguyên.

## Kiểm thử
- Vitest 534/534; `logic.test.ts` thêm ca lead 0, cửa sổ, Việc xong/không giờ, HH:MM:SS, nửa đêm.
- test:db: notifications.test.ts 20/20 (3 ca mới: một lần, xong/xóa/không giờ/cách ly A-B, lặp hằng ngày + đúng giờ).
- Playwright notifications.spec.ts 2/2 (ca mới chọn "Đúng giờ" qua Select, lưu DB, tải lại vẫn giữ).
- tsc, lint sạch; `registry.py check` OK.
- Lưu ý: chạy trọn `pnpm test:db` có 5 ca `search.test.ts` rớt như đã ghi ở feat-0105; chạy riêng thì đạt 5/5, không liên quan thay đổi này.

## Ảnh chụp
`design/feat-0106/screens/` : 390/768/1280 × sáng/tối, Select đang mở.

## Rà soát
Rà trực tiếp, không còn phát hiện mở. Lưu ý đã biết: Việc lặp theo ngày dùng trạng thái xong theo từng ngày của `listTodosForView`; lần lặp đã tick không nhắc.
