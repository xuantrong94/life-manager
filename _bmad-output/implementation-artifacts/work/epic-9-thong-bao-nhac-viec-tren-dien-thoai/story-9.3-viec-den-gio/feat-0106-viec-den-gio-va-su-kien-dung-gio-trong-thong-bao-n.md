---
id: feat-0106
type: feat
epic: "9"
story: "9.3"
title: "Việc đến giờ và Sự kiện đúng giờ trong thông báo nhắc việc"
description: "Thêm loại Việc đến giờ nhắc trước 0/5/15/30/60 phút theo giờ của Việc, thêm Đúng giờ cho Sự kiện, đổi ô chọn trong Loại thông báo sang shadcn Select."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: bae00d39
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-52]
phu: []
created: 2026-12-11 16:46
closed: 2026-12-11 19:17
closed_by: agent
speckit_dir: specs/105-viec-su-kien-den-gio
---

# feat-0106 — Việc đến giờ và Sự kiện đúng giờ trong thông báo nhắc việc

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thêm loại Việc đến giờ nhắc trước 0/5/15/30/60 phút theo giờ của Việc, thêm Đúng giờ cho Sự kiện, đổi ô chọn trong Loại thông báo sang shadcn Select.

## 2. Yêu cầu thô
tạo task cho "Việc đến giờ" & sự kiện đến giờ
(Bối cảnh: loại "Việc đến hạn / quá hạn" chỉ gửi tin tổng hợp 08:00; To-do 16:00 không được nhắc đúng giờ. Yêu cầu bổ sung: ô chọn giờ trong Loại thông báo phải dùng shadcn Select thay thẻ select gốc.)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Loại "Việc đến giờ" (To-do có giờ) nhắc vào lúc nào? | Trước X phút, chọn 0/5/15/30/60 (Khuyến nghị) |
| 1 | Tái sử dụng registry | "Sự kiện đến giờ" khác gì loại Sự kiện sắp tới hiện có? | Thêm lựa chọn "Đúng giờ" vào loại hiện có (Khuyến nghị) |
| 1 | Dữ liệu và cách ly người dùng | Việc có giờ đã nhắc theo giờ thì có còn nằm trong tin tổng hợp 08:00 không? | Vẫn nằm trong tin 08:00 (Khuyến nghị) |
| 1 | Lỗi và ca biên | Việc lặp và Việc đã tick xong xử lý thế nào? | Nhắc từng lần lặp, bỏ Việc đã xong (Khuyến nghị) |
| 2 | Phạm vi và loại trừ | Chia thành mấy task? | Một task gộp (Khuyến nghị) |
| 2 | Bố cục | Giao diện: dùng lại hàng có sẵn hay dựng mockup? | Dùng hàng có sẵn, chú ý ô chọn giờ đang dùng thẻ select gốc, yêu cầu của dự án luôn là shadcn |
| 2 | Dữ liệu và cách ly người dùng | Giờ của Việc là giờ địa phương không có múi giờ; nhắc tính theo đâu? | Giờ Việt Nam UTC+7 như Sự kiện (Khuyến nghị) |
| 2 | Kiểm thử | Mức kiểm thử? | Vitest logic + test DB (Khuyến nghị) |
| 3 | Duyệt thiết kế | Mockup hàng "Việc đến giờ" và ô chọn shadcn Select (đóng, mở, tắt, sáng/tối)? | Duyệt bố cục này (Khuyến nghị) |
| 3 | Nội dung chữ | Tên, mô tả loại mới và tin gửi đi? | Như mockup; tin ngắn có emoji như Telegram hiện tại (Khuyến nghị) |
| 3 | Truy cập | Trợ năng cho ô chọn? | Như feat-0104 (Khuyến nghị) |
| 3 | Chế độ sáng tối | Chế độ sáng tối? | Như feat-0104 (Khuyến nghị) |
| 3 | Trạng thái lỗi, rỗng, tải | Ô chọn khi tắt, lỗi lưu, mất mạng? | Như feat-0104 (Khuyến nghị) |
| 3 | Tài nguyên và banner | Cần ảnh, banner mới? | Như feat-0104: không cần, chỉ icon lucide (Khuyến nghị) |
| 3 | Phụ thuộc và rủi ro | Phụ thuộc thêm? | Không thêm thư viện; dùng shadcn Select có sẵn `src/components/ui/select.tsx` |

## 4. Phân tích và gợi ý
- Gốc vấn đề: loại todo_due là tin tổng hợp một lần mỗi ngày (08:00); Việc có giờ 16:00 không có mốc nhắc riêng. Loại mới `todo_time` thêm mốc theo giờ của từng Việc, tin tổng hợp giữ nguyên.
- Giờ của Việc (`due_date` + `due_time`) là giờ địa phương không múi giờ: tính theo UTC+7 như Sự kiện (không thêm cột múi giờ).
- Việc lặp: lần xuất hiện trong ngày lấy từ cách mở rộng lần lặp của To-do (tra registry khi làm: dùng lại, không viết lại). `sourceId` của nhật ký phải gồm cả ngày lần lặp để không gửi trùng và không bỏ sót lần sau.
- Việc đã tick xong hoặc đã xóa mềm không nhắc; với Việc lặp "xong" tính theo lần của ngày đó.
- Lead 0 phút: cửa sổ bù 30 phút giữ nguyên; nhật ký chống trùng theo (user, type, sourceId, slot, channel) nên một lần nhắc chỉ gửi một lần mỗi kênh.
- `normalizeOption` và Zod phải nhận 0 là hợp lệ; dữ liệu cũ (option 15 đã lưu) không đổi, không cần migration (type là chuỗi, `notification_prefs` chưa có dòng todo_time thì dùng mặc định tắt).
- Thay select gốc bằng shadcn Select: kiểm tra `onValueChange` trả chuỗi; giá trị 0 phải là chuỗi "0"; thẻ gốc `<select>` ở IngredientCalorie (Thực đơn) nằm ngoài phạm vi.
- Rủi ro: hai tin cho cùng một Việc (nhắc theo giờ và tin 08:00) là chủ ý, đã được người dùng chọn.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| const:NOTIFICATION_TYPES, fn:NOTIFICATION_TYPE_IDS | Thêm loại Việc đến giờ | Giống: mỗi loại có công tắc và tùy chọn; khác: tùy chọn phút gồm 0 | Cần | Mở rộng | Thêm một mục todo_time vào danh mục, không đổi cấu trúc | Trước X phút, chọn 0/5/15/30/60 (Khuyến nghị) |
| fn:planEventReminders | Nhắc Sự kiện đúng giờ | Giống: cửa sổ bù 30 phút trước giờ bắt đầu; khác: thêm lead 0 phút | Cần | Mở rộng | Thêm 0 vào LEAD_MINUTES_OPTIONS, giữ hàm | Thêm lựa chọn "Đúng giờ" vào loại hiện có (Khuyến nghị) |
| fn:planEventReminders, fn:planTodoDigest | Nhắc Việc có giờ | Giống: gom mốc trong cửa sổ bù; khác: nguồn là Việc có giờ, kể cả lần lặp | Cần | Tạo mới | planTodoReminders riêng, tái dùng cách gom lần lặp của To-do | Nhắc từng lần lặp, bỏ Việc đã xong (Khuyến nghị) |
| fn:runNotifications | Engine nhắc theo giờ | Giống: collectors theo loại, khử trùng theo kênh | Cần | Mở rộng | Thêm collector todo_time | Vẫn nằm trong tin 08:00 (Khuyến nghị) |
| cmp:NotificationTypeList | Ô chọn giờ | Giống: danh sách hàng công tắc; khác: select gốc đổi sang shadcn Select | Cần | Mở rộng | Thay thẻ select bằng Select có sẵn | yêu cầu của dự án luôn là shadcn |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Không thêm bảng, không migration. `logic.ts`: thêm `todo_time` vào `NOTIFICATION_TYPE_IDS`, `NOTIFICATION_TYPES` (optionKey leadMinutes, mặc định 15), `NOTIFICATION_URLS` (`/todo`), tiêu đề `notifications.push.title.todo_time`; `LEAD_MINUTES_OPTIONS` thêm 0 (đầu danh sách); hàm thuần `planTodoReminders(todos, now, leadMinutes)` trả `PlannedNotification[]` với sourceId = `<todoId>:<ngày lần lặp>` và slot theo mốc, chọn Việc chưa xong có giờ trong cửa sổ [giờ - lead, giờ - lead + 30 phút]; cập nhật `planEventReminders` để chấp nhận lead 0 (nhắc đúng giờ bắt đầu).
- `engine.ts`: thêm collector `todo_time` dùng truy vấn To-do có phạm vi người dùng (tra registry để dùng lại hàm lấy Việc hôm nay và mở rộng lặp; không truy vấn mới trong engine nếu tránh được; nếu cần thì thêm vào `src/features/todo/queries.ts`).
- `schema.ts` (notifications Zod) và `actions.ts`: chấp nhận option 0 cho cả hai loại leadMinutes; `normalizeOption` kiểm theo danh sách options của loại.
- `NotificationTypeList.tsx`: thay `<select>` bằng shadcn Select (`@/components/ui/select`), nhãn liên kết `aria-labelledby`, lưu ngay khi đổi, khóa khi công tắc tắt hoặc mất mạng (notifyOffline như hiện tại); bỏ hằng `SELECT_CLASS` nếu không còn dùng.
- `vi.ts`: nhãn, mô tả, nhãn tùy chọn "Đúng giờ", tiêu đề đẩy, mẫu tin Telegram: "⏰ {title} ({time}) còn {n} phút" và "⏰ {title} ({time}) đã đến giờ".
- Kiểm thử: Vitest `planTodoReminders` (cửa sổ, lead 0, Việc không giờ, Việc đã xong, Việc lặp, qua nửa đêm, múi giờ) và `planEventReminders` lead 0; test DB (mock web-push và fetch Telegram): Việc có giờ nhắc đúng một lần, Việc đã tick/xóa không nhắc, Việc lặp nhắc từng ngày, cách ly A/B, không gửi trùng; cập nhật e2e hoặc test DB đang có để bao ô chọn mới (Playwright mở Select, chọn "Đúng giờ", kiểm lưu).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0106/](design/feat-0106/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0106/ui-ux-pro-max.md](design/feat-0106/ui-ux-pro-max.md)
- Mã duyệt: `bae00d39` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0106/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt bae00d39 — nguyên văn người dùng: «duyệt bae00d39» (2026-12-11 16:46)

## 8. Phạm vi và tiêu chí chấp nhận
- Danh sách Loại thông báo có thêm "Việc đến giờ" (mặc định tắt) với ô "Trước" gồm Đúng giờ, 5, 15, 30 phút, 1 giờ; "Sự kiện sắp tới" có thêm "Đúng giờ".
- Mọi ô chọn trong danh sách là shadcn Select (không còn thẻ select gốc trong NotificationTypeList), có nhãn, dùng bàn phím được, khóa khi công tắc tắt.
- Việc có giờ chưa xong nhận đúng một tin cho mỗi kênh trong cửa sổ mốc; Việc đã tick hoặc đã xóa, Việc không giờ không nhận tin theo giờ.
- Việc lặp được nhắc từng lần theo ngày; giờ tính theo UTC+7.
- Sự kiện chọn "Đúng giờ" được nhắc đúng giờ bắt đầu, không gửi trùng.
- Tin tổng hợp "Việc đến hạn / quá hạn" lúc 08:00 giữ nguyên nội dung.
- Giờ yên lặng và danh mục áp dụng cho loại mới; cách ly giữa các người dùng.
- Giao diện đúng mockup đã duyệt ở 390/768/1280, sáng và tối.

## 9. Checklist
- [x] Thêm loại todo_time và lead 0 vào danh mục (logic.ts, NOTIFICATION_URLS, tiêu đề)
- [x] planTodoReminders thuần và planEventReminders nhận lead 0, Vitest đủ ca
- [x] Zod và normalizeOption nhận 0
- [x] Collector todo_time trong engine, dùng lại truy vấn To-do (không truy vấn chéo)
- [x] Thay select gốc bằng shadcn Select trong NotificationTypeList, i18n ở vi.ts
- [x] Test DB: nhắc đúng một lần, bỏ Việc xong/xóa, Việc lặp, cách ly, không trùng
- [x] Ảnh chụp 390/768/1280 sáng tối vào design/<id>/screens/
- [x] Cập nhật registry và features FR-52
- [x] pnpm test, test:db, tsc, lint đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:planTodoReminders
~ const:NOTIFICATION_TYPES
~ fn:NOTIFICATION_TYPE_IDS
~ fn:planEventReminders
~ fn:runNotifications
~ cmp:NotificationTypeList

## 11. Nhật ký task
- 2026-12-11 16:46 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-11 19:06 · started · ready → in-progress
- 2026-12-11 19:17 · review · in-progress → review
- 2026-12-11 19:17 · done · Nhắc Việc có giờ (Việc đến giờ) và Sự kiện đúng giờ trong thông báo, dùng shadcn Select

## 12. Kết quả và Report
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

### Kết quả code-review
Xanh (0 phát hiện mở). Rà trực tiếp: không phát hiện mở; tsc, lint, vitest, test:db, e2e đạt

