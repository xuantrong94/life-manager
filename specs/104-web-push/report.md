# Report feat-0105 — Web Push cho thông báo nhắc việc

## Đã làm
- Bảng `push_subscriptions` (nhiều thiết bị mỗi tài khoản, endpoint duy nhất) và cột `channel` của `notification_log` với chỉ mục chống trùng theo kênh (migration `0032_web_push.sql`, mặc định `telegram`).
- `public/sw.js` tối thiểu (chỉ `push` và `notificationclick`, chỉ mở đường dẫn cùng gốc), `src/app/manifest.ts` (`display: standalone`), biểu tượng 192/512 và apple-touch-icon tạo từ logo cây non; `proxy.ts` miễn đăng nhập cho `/sw.js` và manifest; metadata `appleWebApp`.
- `webpush.ts` (thư viện `web-push`, khóa VAPID từ biến môi trường), `PlannedNotification` thêm `title` và `url`, `deviceLabel`, truy vấn thiết bị, ba Server Action (lưu, tắt, gửi thử).
- Engine gửi mọi kênh đang bật; mỗi kênh giữ chỗ, gửi và hoàn lại riêng; 404/410 xóa đăng ký; Telegram bị chặn không dừng Web Push; thiếu khóa VAPID thì bỏ qua Web Push.
- Thẻ `WebPushCard` với các trạng thái (đang kiểm tra, chưa cấu hình, không hỗ trợ, iPhone cần Thêm vào Màn hình chính, bị từ chối, chưa bật, đã bật + thiết bị khác); nút khóa khi mất mạng.
- Hướng dẫn VAPID ở `docs/trien-khai-vercel.md` mục 7 (mục Lưu ý thành 8), `.env.example`, AGENTS.md và constitution 1.5.1 (mục v3).

## Kiểm chứng
- `pnpm test` đạt (thêm 3 test: nhãn thiết bị, tiêu đề/trang mở), `pnpm test:db` 223 đạt (11 test mới: nhiều thiết bị, cách ly A/B, endpoint không https, VAPID thiếu, gửi đa kênh, gửi lại riêng kênh lỗi, 410 xóa, Telegram bị chặn), e2e `web-push.spec.ts` (3) và `notifications.spec.ts` đạt, `tsc`, `lint` sạch, `registry.py check` OK.
- Ảnh chụp: `design/feat-0105/screens/` (390, 768, 1280 × light, dark).
- Một lần chạy `test:db` đầy đủ có 5 test của `search.test.ts` rớt; chạy riêng, chạy cặp với web-push và chạy lại toàn bộ đều đạt, không lặp lại được.

## Điều chỉnh so với kế hoạch
- `web-push` 4.0 chỉ có export có tên: dùng `import { sendNotification }` (e2e phát hiện lỗi build với default import).
- Bổ sung manifest (kế hoạch ban đầu ghi sai là không cần) và sửa AGENTS.md, constitution, PRD, epics theo đó.

## Chưa kiểm
Nhận push thật trên Android, máy tính và iPhone chưa kiểm vì cần khóa VAPID thật và thiết bị thật; Playwright không nhận push.

## Việc người dùng cần làm ngoài mã
Tạo khóa VAPID (`pnpm dlx web-push generate-vapid-keys`), đặt `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` trên Vercel, chạy `pnpm db:migrate` cho Neon, deploy lại; trên iPhone Thêm vào Màn hình chính.

## Kết quả code-review
Rà soát nội tuyến (không chạy đa tác tử): không có phát hiện mở. Đã xem lại engine đa kênh, `savePushSubscriptionAction` (endpoint chuyển chủ khi cùng trình duyệt đăng ký tài khoản khác: chủ ý), quyền truy cập theo người dùng và đường dẫn mở khi bấm thông báo.
