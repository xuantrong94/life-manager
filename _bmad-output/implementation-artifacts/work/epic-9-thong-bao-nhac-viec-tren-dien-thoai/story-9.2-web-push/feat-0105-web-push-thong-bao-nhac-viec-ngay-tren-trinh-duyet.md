---
id: feat-0105
type: feat
epic: "9"
story: "9.2"
title: "Web Push: thông báo nhắc việc ngay trên trình duyệt và điện thoại"
description: "Service worker và manifest tối thiểu, đăng ký nhiều thiết bị, engine gửi đa kênh dùng chung danh mục và nhật ký của Telegram, thẻ bật Web Push ở Cài đặt › Thông báo."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 851b2411
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-53]
phu: []
created: 2026-12-10 22:07
closed: 2026-12-10 22:40
closed_by: agent
speckit_dir: specs/104-web-push
---

# feat-0105 — Web Push: thông báo nhắc việc ngay trên trình duyệt và điện thoại

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Service worker và manifest tối thiểu, đăng ký nhiều thiết bị, engine gửi đa kênh dùng chung danh mục và nhật ký của Telegram, thẻ bật Web Push ở Cài đặt › Thông báo.

## 2. Yêu cầu thô
Task 9.2 (FR-53): Web Push — kênh thông báo thứ hai dùng lại danh mục loại thông báo, giờ yên lặng, nhật ký chống trùng và engine của feat-0104. Gồm service worker tối thiểu, bảng push_subscriptions, khóa VAPID, nút bật/tắt Web Push ở Cài đặt › Thông báo, kênh webpush trong bộ gửi. Trước khi tạo task: bổ sung (không thay thế) mục "Giai đoạn v3 — Thông báo/PWA" vào AGENTS.md và constitution. Ghi chú iPhone: phải Thêm vào Màn hình chính (iOS 16.4+).
(Sau trao đổi: iPhone cần thêm manifest tối thiểu; AGENTS.md, constitution 1.5.1, PRD, epics đã sửa.)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Dữ liệu và cách ly người dùng | Một tài khoản dùng Web Push trên mấy thiết bị? | Nhiều thiết bị (Khuyến nghị) |
| 1 | Phạm vi và loại trừ | Khi bật cả Telegram và Web Push, một thông báo được gửi thế nào? | Gửi mọi kênh đang bật (Khuyến nghị) |
| 1 | Phạm vi và loại trừ | Bấm vào thông báo đẩy thì mở đâu? | Trang liên quan (Khuyến nghị) |
| 1 | Lỗi và ca biên | Đăng ký thiết bị hết hạn hoặc bị trình duyệt hủy (HTTP 404/410) thì xử lý? | Tự xóa đăng ký đó (Khuyến nghị) |
| 2 | Duyệt thiết kế | Mockup thẻ Thông báo trên trình duyệt (7 trạng thái, đã thêm 4 bước iPhone): bố cục thế nào? | Duyệt bố cục này (Khuyến nghị) — kèm câu hỏi "hoạt động như app trên màn hình không", đã trả lời: iPhone thêm vào Màn hình chính, mở như app, thông báo hiện tên và biểu tượng |
| 2 | Tái sử dụng registry | Trùng với engine feat-0104 (runNotifications, notification_log, listDeliverableUsers, sendTelegramMessage): chốt cách tái sử dụng? | Mở rộng engine, thêm cột channel (Khuyến nghị) |
| 2 | Phụ thuộc và rủi ro | Gửi Web Push bằng cách nào (khóa VAPID do người dùng tự tạo và đặt biến môi trường)? | Thêm thư viện web-push (Khuyến nghị) |
| 2 | Kiểm thử | Mức kiểm thử? | Vitest + test DB + e2e giao diện (Khuyến nghị) |
| 3 | Bố cục | Thẻ mới đặt ở đâu? | Duyệt bố cục này: giữa Telegram và Loại thông báo (Khuyến nghị) |
| 3 | Tài nguyên và banner | Biểu tượng manifest và thông báo (PNG 192/512) lấy từ đâu? | Tạo từ logo hiện có (Khuyến nghị) |
| 3 | Trạng thái lỗi, rỗng, tải | Mất mạng thì nút Bật xử lý thế nào? | Khóa nút khi mất mạng (Khuyến nghị) |
| 3 | Nội dung chữ | Tiêu đề và thân thông báo đẩy? | Tiêu đề theo loại, thân như Telegram (Khuyến nghị) |
| 3 | Truy cập | Trợ năng cho thẻ mới? | Như mockup và feat-0104 (Khuyến nghị) |
| 3 | Chế độ sáng tối | Chế độ sáng tối cho thẻ mới? | Như mockup và feat-0104 (Khuyến nghị) |

## 4. Phân tích và gợi ý
- Android và máy tính nhận Web Push ngay trong trình duyệt; iPhone (iOS 16.4+) chỉ nhận khi trang được Thêm vào Màn hình chính và mở như web app, nên cần manifest `display: standalone` (đã sửa AGENTS.md, constitution 1.5.1, PRD, epics: trước đó ghi "không manifest" là thiếu).
- proxy.ts chặn mọi đường dẫn khi chưa đăng nhập: `/sw.js`, `/manifest.webmanifest` và biểu tượng phải được miễn, nếu không trình duyệt nhận trang đăng nhập thay vì file.
- Engine hiện claim một dòng nhật ký rồi gửi Telegram; nhiều kênh cần claim riêng từng kênh (cột `channel`), nếu không một kênh lỗi sẽ chặn kênh kia gửi lại. Migration đổi chỉ mục duy nhất: bảng nhỏ, thêm cột có mặc định `telegram` nên an toàn với bản đang chạy.
- Khóa riêng VAPID chỉ ở biến môi trường máy chủ; khóa công khai truyền xuống trang từ máy chủ. Thiếu khóa thì thẻ báo "chưa cấu hình" và engine bỏ qua kênh Web Push.
- Rủi ro: endpoint đăng ký là dữ liệu nhạy cảm (ai biết endpoint và khóa mới gửi được); lưu theo người dùng, chỉ đọc qua queries.ts, không trả về client ngoài nhãn thiết bị. Server Action kiểm endpoint là https.
- Rủi ro: Playwright không nhận push thật; kiểm gửi bằng mock thư viện, kiểm đăng ký thật làm thủ công.
- Thêm phụ thuộc `web-push`: cần duyệt `allowBuilds` nếu có script cài đặt.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:runNotifications, fn:listDeliverableUsers | Gửi qua nhiều kênh | Giống: quét người dùng đã bật, gom mốc, gửi; khác: kênh Web Push theo từng thiết bị | Cần | Mở rộng | Một engine cho mọi kênh, tránh lệch logic | Mở rộng engine, thêm cột channel (Khuyến nghị) |
| tbl:notification_log, fn:claimNotification, fn:releaseNotification | Chống trùng theo kênh | Giống: duy nhất theo người dùng, loại, nguồn, mốc; khác: thêm channel (telegram hoặc webpush:<id thiết bị>) | Cần | Mở rộng | Gửi lại riêng kênh lỗi mà không gửi trùng kênh đã xong | Mở rộng engine, thêm cột channel (Khuyến nghị) |
| fn:sendTelegramMessage | Gửi một tin tới thiết bị | Giống: trả ok hoặc bị từ chối vĩnh viễn; khác: giao thức Web Push | Không | Tạo mới | sendWebPush riêng với cùng dạng kết quả | Thêm thư viện web-push (Khuyến nghị) |
| cmp:TelegramLinkCard | Thẻ bật Web Push | Giống: thẻ trạng thái kênh; khác: quyền trình duyệt và danh sách thiết bị | Cần | Tạo mới | WebPushCard riêng, cùng khung và token | Duyệt bố cục này (Khuyến nghị) |
| act:setNotificationPrefAction, act:setQuietHoursAction, const:NOTIFICATION_TYPES | Danh mục và giờ yên lặng | Giống hoàn toàn: áp dụng cho mọi kênh | Cần | Tái sử dụng | Không đổi | Gửi mọi kênh đang bật (Khuyến nghị) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Phụ thuộc: `web-push` (+ `@types/web-push`); dùng `/opt/homebrew/bin/pnpm`. Biến môi trường: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (mailto: hoặc https). Người dùng tự tạo khóa bằng `pnpm dlx web-push generate-vapid-keys` và đặt trên Vercel; ghi hướng dẫn vào `docs/trien-khai-vercel.md` và `.env.example`.
- DB (migration mới): bảng `push_subscriptions` (id, user_id, endpoint duy nhất, p256dh, auth, label thiết bị từ User-Agent rút gọn, created_at, last_seen_at); `notification_log` thêm cột `channel text not null default 'telegram'`, đổi chỉ mục duy nhất thành (user, type, source, slot, channel).
- `public/sw.js`: chỉ `push` (hiện thông báo từ JSON {title, body, url}) và `notificationclick` (focus tab đang mở của app hoặc mở `url` cùng gốc). Không `fetch`, không cache. `src/app/manifest.ts`: tên, `display: standalone`, `start_url: /`, màu theo token, biểu tượng PNG 192/512 trong `public/icons/` tạo từ logo cây non (lucide Sprout) trên nền accent. `proxy.ts` miễn đăng nhập cho `/sw.js`, `/manifest.webmanifest`.
- `src/features/notifications/webpush.ts`: `isWebPushConfigured()`, `sendWebPush(sub, payload)` trả `{ok}` hoặc `{ok:false, gone}` (404/410 là gone). Mở rộng `PlannedNotification` có `title` và `url` (event→/calendar, todo→/todo, habit→/habits; tiêu đề theo loại trong vi.ts). `engine.ts`: danh sách kênh của người dùng = Telegram (nếu active) + từng thiết bị Web Push; claim/gửi/hoàn lại theo kênh; gone thì xóa đăng ký; Telegram bị chặn vẫn đánh dấu như cũ và không dừng kênh khác. `listDeliverableUsers` trả người có ít nhất một kênh và một loại bật.
- Server Action: `savePushSubscriptionAction` (Zod: endpoint https, khóa), `removePushSubscriptionAction(id)`, `sendTestPushAction` (đều qua `safeAction`, theo `ownedBy`); `queries.ts`: `listPushSubscriptions(userId)` (chỉ id, label, ngày), `getPushPublicKey`.
- UI: `WebPushCard` (client) giữa `TelegramLinkCard` và `NotificationTypeList` trong `/settings/notifications`; phát hiện hỗ trợ (serviceWorker, PushManager, Notification, iOS chưa standalone), đăng ký service worker chỉ khi bấm Bật; `useRequireOnline` khóa nút khi mất mạng; chuỗi vào `vi.ts`.
- Kiểm thử: Vitest cho tạo payload và chọn nhãn thiết bị; test DB (mock `web-push`): gửi nhiều thiết bị, 410 xóa đăng ký, kênh lỗi gửi lại riêng không trùng kênh khác, cách ly hai người dùng, endpoint không https bị từ chối; e2e: `/sw.js` và manifest tải được khi chưa đăng nhập, thẻ các trạng thái, tắt thiết bị khác từ danh sách. Push thật kiểm thủ công.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0105/](design/feat-0105/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0105/ui-ux-pro-max.md](design/feat-0105/ui-ux-pro-max.md)
- Mã duyệt: `851b2411` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0105/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 851b2411 — nguyên văn người dùng: «duyệt 851b2411» (2026-12-10 22:07)

## 8. Phạm vi và tiêu chí chấp nhận
- `/sw.js` và `/manifest.webmanifest` trả đúng file khi chưa đăng nhập; manifest có `display: standalone` và biểu tượng 192/512.
- Thẻ "Thông báo trên trình duyệt" hiện đúng 7 trạng thái của mockup; nút Bật bị khóa khi mất mạng; iPhone chưa Thêm vào Màn hình chính thấy 4 bước hướng dẫn.
- Bấm Bật: trình duyệt hỏi quyền, đăng ký lưu cho đúng người dùng; thiết bị hiện trong danh sách và tắt được từng thiết bị; một tài khoản có nhiều thiết bị.
- Cron gửi mọi kênh đang bật: Telegram và từng thiết bị Web Push nhận đúng một thông báo cho mỗi mốc; kênh lỗi tạm thời được gửi lại riêng, kênh đã xong không bị gửi trùng.
- Đăng ký trả 404/410 thì bị xóa; Telegram bị chặn không làm Web Push dừng gửi.
- Thông báo có tiêu đề theo loại, thân như Telegram, bấm mở trang liên quan; danh mục và giờ yên lặng áp dụng cho cả hai kênh; không gửi Thu chi, Ghi chú, sức khỏe.
- Tin của người dùng A không tới thiết bị của B; không lộ endpoint hay khóa ra client.
- Thiếu khóa VAPID thì thẻ báo chưa cấu hình, engine bỏ qua Web Push, Telegram vẫn chạy.

## 9. Checklist
- [x] Thêm web-push, migration push_subscriptions và cột channel của notification_log
- [x] public/sw.js tối thiểu, manifest.ts, biểu tượng 192/512, proxy miễn đăng nhập
- [x] webpush.ts (isWebPushConfigured, sendWebPush) và Vitest
- [x] Mở rộng PlannedNotification (title, url) và vi.ts
- [x] Engine gửi đa kênh, claim theo kênh, xóa đăng ký 404/410
- [x] Server Action và truy vấn đăng ký thiết bị, cách ly người dùng
- [x] WebPushCard đủ 7 trạng thái, khóa khi mất mạng, token màu, chỉ icon lucide
- [x] Test DB (mock web-push) và e2e giao diện, ảnh chụp 390/768/1280 sáng tối
- [x] Hướng dẫn VAPID trong docs/trien-khai-vercel.md và .env.example
- [x] Cập nhật registry và features FR-53
- [x] pnpm test, test:db, tsc, lint đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ tbl:push_subscriptions
+ route:/manifest.webmanifest
+ fn:isWebPushConfigured
+ fn:sendWebPush
+ fn:listPushDevices
+ fn:listPushTargets
+ fn:deviceLabel
+ fn:endpointKey
+ fn:deletePushTarget
+ const:NOTIFICATION_URLS
+ act:savePushSubscriptionAction
+ act:removePushSubscriptionAction
+ act:sendTestPushAction
+ cmp:WebPushCard
~ fn:runNotifications
~ fn:listDeliverableUsers
~ fn:claimNotification
~ fn:releaseNotification
~ tbl:notification_log
~ route:/settings/notifications

## 11. Nhật ký task
- 2026-12-10 22:07 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-10 22:07 · started · ready → in-progress
- 2026-12-10 22:40 · review · in-progress → review
- 2026-12-10 22:40 · done · Web Push: nhận nhắc việc ngay trên trình duyệt và iPhone, gửi mọi kênh đang bật, nhiều thiết bị mỗi tài khoản (Epic 9, feat-0105)

## 12. Kết quả và Report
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

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát nội tuyến: không còn phát hiện mở

