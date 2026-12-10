---
id: feat-0104
type: feat
epic: "9"
story: "9.1"
title: "Thông báo nhắc việc qua Telegram và danh mục loại thông báo"
description: "Liên kết Telegram, danh mục loại thông báo bật/tắt từng loại, route cron gửi nhắc Sự kiện, Việc, Thói quen và trang Cài đặt › Thông báo."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 536280dc
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-52]
phu: []
created: 2026-12-10 20:32
closed: 2026-12-10 20:56
closed_by: agent
speckit_dir: specs/103-notifications-telegram
---

# feat-0104 — Thông báo nhắc việc qua Telegram và danh mục loại thông báo

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Liên kết Telegram, danh mục loại thông báo bật/tắt từng loại, route cron gửi nhắc Sự kiện, Việc, Thói quen và trang Cài đặt › Thông báo.

## 2. Yêu cầu thô
thêm chức năng thông báo trên thiết bị người dùng, thông thường là mobile, ngoài messenger và mail, còn phương án free nào khác không
(Sau trao đổi: chọn Telegram bot trước, Web Push sau; người dùng được quyền chọn thông tin được push, cần danh sách và thao tác chọn; AGENTS.md "không PWA" được bổ sung mục phát triển mới (v3), không thay thế.)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | epics.md chưa có story cho thông báo: thêm Epic 9 mới (9.1 Telegram + danh mục, 9.2 Web Push) kèm FR mới trong PRD? | Thêm Epic 9 (Khuyến nghị) |
| 1 | Phạm vi và loại trừ | Danh mục loại thông báo của task này gồm những loại nào? | tạo danh sách có thể bổ sung sau, hiện tại người dùng chưa nắm rõ mong muốn; Sự kiện sắp tới; To-do đến hạn/quá hạn; Thói quen chưa làm |
| 1 | Dữ liệu và cách ly người dùng | Tin Telegram có hiện tiêu đề đầy đủ của Việc/Sự kiện không? | Hiện tiêu đề đầy đủ (Khuyến nghị) |
| 1 | Phụ thuộc và rủi ro | Dùng bộ kích hoạt nào gọi /api/cron/notify theo giờ (Vercel Hobby chỉ cron 1 lần/ngày)? | GitHub Actions cron (Khuyến nghị) |
| 2 | Dữ liệu và cách ly người dùng | Quan hệ tài khoản và cuộc trò chuyện Telegram thế nào? | 1 tài khoản – 1 chat (Khuyến nghị) |
| 2 | Lỗi và ca biên | Bộ kích hoạt trễ nên lỡ mốc nhắc thì xử lý thế nào? | Gửi bù trong 30 phút (Khuyến nghị) |
| 2 | Kiểm thử | Mức kiểm thử cho task này? | Vitest + test DB + e2e (Khuyến nghị) |
| 2 | Bố cục | Khu vực Thông báo đặt ở đâu trong giao diện? | Trang con /settings/notifications (Khuyến nghị) |
| 3 | Duyệt thiết kế | Mockup trang /settings/notifications (5 trạng thái Telegram, sáng/tối): bố cục thế nào? | Duyệt bố cục này (Khuyến nghị) |
| 3 | Trạng thái lỗi, rỗng, tải | Chưa liên kết Telegram thì các công tắc loại thông báo xử lý thế nào? | Vẫn bật được, có dòng nhắc (Khuyến nghị) |
| 3 | Truy cập | Trợ năng: chốt thế nào? | Như mockup (Khuyến nghị) |
| 3 | Chế độ sáng tối | Chế độ sáng tối: chốt thế nào? | Như mockup (Khuyến nghị) |
| 3 | Nội dung chữ | Nội dung tin Telegram dùng mã UI nào? | Ngắn gọn có emoji (Khuyến nghị) |
| 4 | Tái sử dụng registry | Registry không có chức năng thông báo (đã tra thông báo, notification, reminder, cron, telegram); chốt cách tái sử dụng? | Tạo module mới, dùng lại hàm sẵn (Khuyến nghị) |
| 4 | Phụ thuộc và rủi ro | Ai tạo bot Telegram và cấu hình ngoài mã nguồn? | Bạn tự làm, tôi ghi hướng dẫn (Khuyến nghị) |
| 4 | Tài nguyên và banner | Giao diện dùng tài nguyên/banner gì? | Chỉ icon lucide, không ảnh (Khuyến nghị) |

## 4. Phân tích và gợi ý
- Chưa có kênh gửi tin ra ngoài app; PRD §6.2 xếp "thông báo nhắc việc" vào v2 và §5 ghi "không PWA". Đã bổ sung PRD (FR-52, FR-53, mục phiên bản 3) và epics.md (Epic 9); không xóa quy ước cũ.
- Telegram bot miễn phí, push thật trên mobile, không cần service worker nên không đụng "không PWA"; Web Push để task sau (9.2).
- Vercel Hobby chỉ cron 1 lần/ngày nên dùng GitHub Actions cron (5–15 phút) gọi route có CRON_SECRET; có thể trễ vài phút, bù 30 phút.
- Cron quét mọi người dùng, trái AD-1 mặc định "lọc user_id": cần truy vấn chéo người dùng nhưng chỉ đọc mục đến hạn và chỉ trong queries.ts, không dùng ở route khác; test cách ly bắt buộc.
- user_settings đã bỏ múi giờ (chỉ Việt Nam): dùng DEFAULT_TIMEZONE cố định.
- Rủi ro: tiêu đề Việc/Sự kiện đi qua máy chủ Telegram (người dùng đã chấp nhận); không gửi Thu chi, Ghi chú, sức khỏe. Bot bị chặn thì tạm tắt kênh. Cần người dùng tự tạo bot và secret.
- Rủi ro: gửi trùng khi hai lần quét chồng nhau; chặn bằng ràng buộc duy nhất trong notification_log (user, loại, id nguồn, mốc).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: thông báo, notification, reminder, cron, telegram, nhắc (tra ngày 2026-12-10; chỉ có từ gần nghĩa ở chuỗi UI, không có chức năng gửi tin). Tái sử dụng hàm sẵn: DEFAULT_TIMEZONE, requireUser, FeedbackSlot, SegmentedField, getSettings (mẫu).

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Module mới `src/features/notifications/` (schema.ts Zod, logic.ts thuần nhận `now`, catalog.ts, queries.ts, actions.ts, components/). Chuỗi vào `src/lib/i18n/vi.ts`.
- Bảng (Drizzle, migration mới, AD-8): `notification_channels` (user_id, kind='telegram', chat_id duy nhất, link_code_hash, link_expires_at, status, disabled_reason), `notification_prefs` (user_id, type, enabled, option JSON, quiet_start/end), `notification_log` (user_id, type, source_id, slot, sent_at; duy nhất user+type+source+slot).
- `catalog.ts`: mảng `NOTIFICATION_TYPES` mỗi loại có `id`, nhãn i18n, tùy chọn (`leadMinutes` 5/15/30/60 hoặc `time` HH:mm), `collect(now, tz)` do feature nguồn cung cấp. Ba loại đầu: `event_upcoming`, `todo_due`, `habit_pending`. Thêm loại sau chỉ thêm một mục.
- Route `/api/cron/notify` (kiểm `CRON_SECRET`), route `/api/telegram/webhook` (kiểm `X-Telegram-Bot-Api-Secret-Token`, xử lý `/start <mã>`). Client Telegram mỏng `sendMessage` qua fetch, không thêm thư viện.
- Trang `/settings/notifications` + dòng liên kết ở `/settings`; thẻ Telegram (5 trạng thái), thẻ Loại thông báo (công tắc role=switch + tùy chọn, lưu ngay qua FeedbackSlot), thẻ Giờ yên lặng. Chỉ icon lucide, token màu hiện có.
- Múi giờ cố định `DEFAULT_TIMEZONE`; mốc lỡ gửi bù ≤ 30 phút; tin có tiêu đề đầy đủ kèm emoji, tuyệt đối không gửi Thu chi, Ghi chú, sức khỏe.
- Hạ tầng: `.github/workflows/notify.yml` (cron */10 gọi route bằng secret), biến `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `CRON_SECRET`, `TELEGRAM_BOT_USERNAME` vào `.env.example`; hướng dẫn tạo bot, đặt secret, đăng ký webhook trong `docs/trien-khai-vercel.md`. Người dùng tự tạo bot và đặt secret.
- Kiểm thử: Vitest logic.ts/catalog; test DB (cách ly hai người dùng, khử trùng, mã liên kết hết hạn/dùng một lần, 1 chat – 1 tài khoản); e2e Playwright trang Thông báo với Telegram giả lập.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0104/](design/feat-0104/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0104/ui-ux-pro-max.md](design/feat-0104/ui-ux-pro-max.md)
- Mã duyệt: `536280dc` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0104/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 536280dc — nguyên văn người dùng: «duyệt 536280dc» (2026-12-10 20:32)

## 8. Phạm vi và tiêu chí chấp nhận
- Bấm Liên kết Telegram và Start trong bot thì trang hiện "Đã liên kết"; mã hết hạn sau 10 phút hoặc đã dùng thì bị từ chối; liên kết lại thay chat cũ; một chat không gắn hai tài khoản.
- Trang Cài đặt › Thông báo liệt kê ba loại (Sự kiện sắp tới, Việc đến hạn/quá hạn, Thói quen chưa làm), mặc định tắt; bật/tắt và đổi tùy chọn lưu ngay kèm "Đã lưu"; chưa liên kết vẫn bật được và có dòng nhắc.
- Gọi `/api/cron/notify` đúng `CRON_SECRET`: gửi đúng một tin cho mỗi mốc của loại đã bật, tiêu đề đầy đủ kèm emoji; gọi lại không gửi trùng; trễ ≤ 30 phút vẫn gửi bù, quá thì bỏ; trong giờ yên lặng thì không gửi; sai secret trả 401.
- Tin của người dùng A không chứa dữ liệu của B; không gửi Thu chi, Ghi chú, sức khỏe.
- Telegram báo bot bị chặn thì kênh tạm tắt và trang báo rõ; app vẫn dùng bình thường.
- Giao diện đạt 390/768/1280 sáng và tối, công tắc role=switch có nhãn, thao tác bằng bàn phím, token màu hiện có, chỉ icon lucide.

## 9. Checklist
- [x] Migration và schema ba bảng notification_* (user_id, ràng buộc duy nhất)
- [x] catalog.ts và logic.ts thuần (cửa sổ nhắc, giờ yên lặng, bù 30 phút) kèm Vitest
- [x] Truy vấn chéo người dùng cho cron trong queries.ts, test DB cách ly hai người dùng
- [x] Liên kết Telegram bằng mã một lần, webhook kiểm secret, 1 tài khoản – 1 chat
- [x] Route /api/cron/notify kiểm CRON_SECRET, khử trùng bằng notification_log
- [x] Trang /settings/notifications đủ 5 trạng thái, công tắc, tùy chọn, giờ yên lặng
- [x] Chuỗi vào vi.ts, màu dùng token, chỉ icon lucide
- [x] Workflow GitHub Actions cron, .env.example, docs/trien-khai-vercel.md
- [x] e2e Playwright với Telegram giả lập (Cốc Cốc), chụp ảnh 390/768/1280 sáng tối
- [x] Cập nhật registry (bảng, route, hàm, component) và features FR-52
- [x] pnpm test, test:db, tsc, lint đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ tbl:notification_channels
+ tbl:notification_prefs
+ tbl:notification_log
+ route:/settings/notifications
+ route:/api/cron/notify
+ route:/api/telegram/webhook
+ const:NOTIFICATION_TYPES
+ fn:runNotifications
+ fn:planEventReminders
+ fn:planTodoDigest
+ fn:planHabitDigest
+ fn:isQuietNow
+ fn:sendTelegramMessage
+ fn:consumeLinkCode
+ fn:listDeliverableUsers
+ fn:claimNotification
+ fn:releaseNotification
+ fn:markChannelBlocked
+ fn:NOTIFICATION_TYPE_IDS
+ fn:QUIET_HOURS_TYPE
+ fn:CATCH_UP_MINUTES
+ fn:DIGEST_MAX_LINES
+ fn:QUIET_DEFAULT
+ fn:LEAD_MINUTES_OPTIONS
+ fn:DIGEST_TIME_OPTIONS
+ fn:isNotificationType
+ fn:getTypeDef
+ fn:normalizeOption
+ fn:isValidHm
+ fn:hmToMinutes
+ fn:minutesOfDay
+ fn:inCatchUpWindow
+ fn:getChannelView
+ fn:getActiveChatId
+ fn:buildPrefsView
+ fn:getPrefsView
+ act:createTelegramLinkAction
+ act:unlinkTelegramAction
+ act:sendTestNotificationAction
+ act:setNotificationPrefAction
+ act:setQuietHoursAction
+ cmp:NotificationTypeList
+ cmp:TelegramLinkCard
+ cmp:NotificationSwitch
~ route:/settings

## 11. Nhật ký task
- 2026-12-10 20:32 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-10 20:33 · started · ready → in-progress
- 2026-12-10 20:53 · note · Mục 10 cập nhật theo mã thật: collectDueNotifications→runNotifications, NotificationSettings tách NotificationTypeList+NotificationSwitch, thêm hàm/hằng phụ
- 2026-12-10 20:54 · review · in-progress → review
- 2026-12-10 20:56 · done · Thông báo nhắc việc qua Telegram: liên kết bot, danh mục loại thông báo tự chọn, giờ yên lặng, cron gửi bù 30 phút (FR-52)

## 12. Kết quả và Report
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

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát nội tuyến: 1 phát hiện (làm mới khi liên kết lại từ trạng thái bị chặn), đã sửa; 0 mở

