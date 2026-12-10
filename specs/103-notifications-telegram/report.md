# Report feat-0104 — Thông báo nhắc việc qua Telegram

## Đã làm
- Ba bảng `notification_channels`, `notification_prefs`, `notification_log` (migration `0031_notifications.sql`).
- Module `src/features/notifications/`: danh mục loại thông báo mở rộng được (`NOTIFICATION_TYPES`), logic thuần (cửa sổ gửi bù 30 phút, giờ yên lặng qua nửa đêm, tin tổng hợp), client Telegram, truy vấn, Server Action, engine `runNotifications`.
- Route `/api/cron/notify` (Bearer `CRON_SECRET`) và `/api/telegram/webhook` (secret token); `proxy.ts` miễn đăng nhập cho hai route này.
- Trang `/settings/notifications` (thẻ Telegram 4 trạng thái, danh mục loại có công tắc và tùy chọn, giờ yên lặng) và dòng liên kết ở `/settings`.
- `.github/workflows/notify.yml` (cron mỗi 10 phút), hướng dẫn tạo bot và đặt secret ở `docs/trien-khai-vercel.md` mục 6, biến mới trong `.env.example` (file này bị gitignore).
- Engine dùng lại truy vấn có phạm vi người dùng của Lịch, To-do, Thói quen; truy vấn chéo người dùng duy nhất là `listDeliverableUsers`.

## Kiểm chứng
- `pnpm test` 524 đạt (14 test mới của logic), `pnpm test:db` 212 đạt (17 test mới: liên kết, hết hạn, một chat một tài khoản, cách ly A/B, khử trùng, gửi bù, giờ yên lặng, bot bị chặn, lỗi tạm thời), e2e `notifications.spec.ts` đạt, `tsc` và `lint` sạch.
- Ảnh chụp: `design/feat-0104/screens/` (390, 768, 1280 × light, dark).

## Điều chỉnh so với kế hoạch
- Hạ tầng e2e: thêm `distDir` theo `NEXT_DIST_DIR` (`.next-e2e`) để e2e chạy song song với `next dev` của máy dev; thêm vào `.gitignore`, ESLint, tsconfig.
- Route không dùng `export const dynamic` vì không tương thích `cacheComponents`.
- `collectDueNotifications` đổi thành `runNotifications`; `NotificationSettings` tách thành `NotificationTypeList` và `NotificationSwitch`.

## Việc người dùng cần làm ngoài mã
Tạo bot, đặt `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`, `CRON_SECRET` trên Vercel, đăng ký webhook, thêm secret `APP_URL` và `CRON_SECRET` cho GitHub Actions, chạy `pnpm db:migrate` cho Neon (xem docs).

## Kết quả code-review
Rà soát nội tuyến (không chạy đa tác tử): 1 phát hiện — liên kết lại từ trạng thái bị chặn không tự làm mới trang; đã sửa bằng làm mới định kỳ. Không còn phát hiện mở.
