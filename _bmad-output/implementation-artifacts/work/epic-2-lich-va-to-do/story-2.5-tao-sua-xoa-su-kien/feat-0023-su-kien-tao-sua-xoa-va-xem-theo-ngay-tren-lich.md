---
id: feat-0023
type: feat
epic: "2"
story: "2.5"
title: "Sự kiện: tạo, sửa, xóa và xem theo ngày trên Lịch"
description: "Tạo, sửa, xóa Sự kiện một hoặc nhiều ngày (cả ngày hoặc có giờ, 6 màu, ghi chú) và xem danh sách theo ngày trên /calendar."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: a7e4f6c0
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-9]
phu: [UX-DR3, UX-DR9]
created: 2026-11-24 12:43
closed: 2026-11-24 14:13
closed_by: agent
speckit_dir: specs/019-event-crud
---

# feat-0023 — Sự kiện: tạo, sửa, xóa và xem theo ngày trên Lịch

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Tạo, sửa, xóa Sự kiện một hoặc nhiều ngày (cả ngày hoặc có giờ, 6 màu, ghi chú) và xem danh sách theo ngày trên /calendar.

## 2. Yêu cầu thô
task tiếp theo (Story 2.5 — Tạo, sửa, xóa Sự kiện, FR-9)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Lịch tháng/tuần thuộc Story 2.6; Sự kiện hiện ở đâu để thấy và sửa được? | Danh sách Sự kiện theo ngày trên /calendar (‹ Hôm nay ›, nút Thêm/sửa/xóa); lưới tháng/tuần để Story 2.6 |
| 1 | Phạm vi và loại trừ | Sự kiện có những trường nào? | Tiêu đề, ngày, giờ bắt đầu/kết thúc hoặc cả ngày, màu, ghi chú |
| 1 | Phạm vi và loại trừ | Màu chọn thế nào? | Bộ màu cố định từ token (6 màu), mặc định xanh lá; lưu khóa màu, không lưu hex |
| 1 | Tái sử dụng registry | Nút + ở QuickAddSheet mục Sự kiện (đang "sắp có")? | Mở EventSheet tại chỗ như Việc |
| 2 | Dữ liệu và cách ly người dùng | Sự kiện kéo dài nhiều ngày hay một ngày? | Hỗ trợ ngày kết thúc khác ngày bắt đầu (người dùng chọn phương án này thay vì phương án khuyến nghị một ngày) |
| 2 | Dữ liệu và cách ly người dùng | Xóa Sự kiện dùng cách nào để Hoàn tác 6 giây? | Xóa mềm deleted_at như Việc |
| 2 | Lỗi và ca biên | Thứ tự và giới hạn trường? | Cả ngày trước rồi theo giờ tăng; tiêu đề ≤ 120, ghi chú ≤ 1000; ngày trong 2000-01-01..2100-12-31 |
| 2 | Lỗi và ca biên | Giờ kết thúc trước giờ bắt đầu hoặc chỉ nhập một giờ? | Lỗi inline; chỉ giờ bắt đầu là hợp lệ, giờ kết thúc phải có giờ bắt đầu |
| 3 | Bố cục | Sự kiện nhiều ngày hiện thế nào trong danh sách từng ngày? | Hiện ở mọi ngày trong khoảng; dòng phụ ghi "Ngày k/n" (k-th trong n ngày) và giờ phù hợp; không lưu từng ngày, mở rộng khi đọc |
| 3 | Lỗi và ca biên | Giới hạn độ dài Sự kiện nhiều ngày? | Tối đa 366 ngày; ngày kết thúc ≥ ngày bắt đầu |
| 3 | Bố cục | Bố cục EventSheet? | Tiêu đề; công tắc Cả ngày; Bắt đầu (ngày + giờ); Kết thúc (ngày + giờ); chip 6 màu; ghi chú |
| 3 | Trạng thái lỗi, rỗng, tải | Rỗng, lỗi, tải? | Như To-do: rỗng "Chưa có sự kiện" + nút Thêm; skeleton khi tải; lỗi inline; lưu lỗi thì toast |
| 3 | Truy cập | Truy cập? | Chip màu là nút + aria-pressed trong role group có nhãn, có tên màu và dấu tích; hàng ghi tên màu ở dòng phụ, không chỉ dựa vào màu; công tắc role switch; vùng chạm 44px; lỗi nối aria-describedby |
| 3 | Chế độ sáng tối | Sáng và tối? | Theo token card-* (đã có bản sáng/tối), không hex; mockup có bản tối; đo tương phản từ token |
| 3 | Nội dung chữ | Chuỗi chữ? | Qua vi.ts: tiêu đề Lịch, Thêm/Sửa sự kiện, Cả ngày, Bắt đầu, Kết thúc, Màu và 6 tên màu, Ghi chú, "Ngày k/n", Chưa có sự kiện, Thêm sự kiện, toast Đã xóa sự kiện · Hoàn tác, lỗi giờ/ngày |
| 3 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng; icon Lucide có sẵn |
| 3 | Tái sử dụng registry | Tái dùng gì? | Tái dùng Sheet, Chip, ChipRow, EmptyState, Skeleton, notifyError/notifyInfo, DropdownMenu, QuickAddSheet, addDays, toLocalDate, formatLongDate; dùng mục planned tbl:events, mod:calendar, feat:FR-9; tạo mới schema/logic/queries/actions/EventSheet/EventList/EventRowMenu/CalendarDayNav |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Unit: hợp lệ trường (giờ, cả ngày, 366 ngày, độ dài), sắp xếp, dòng phụ nhiều ngày, parse ngày; DB: tạo/sửa/xóa mềm/hoàn tác, nhiều ngày hiện đủ các ngày, cách ly A/B; trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản |
| 3 | Phụ thuộc và rủi ro | Rủi ro? | /calendar đọc searchParams nên bọc Suspense; mở rộng khi đọc theo khoảng ngày dùng chỉ mục (user_id, start_date); Sự kiện lặp (2.7) và lưới tháng/tuần (2.6) tách task sau, thiết kế hiện tại để 2.6/2.7 tái dùng events |
| 4 | Duyệt thiết kế | Mockup Sự kiện đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |

## 4. Phân tích và gợi ý
Phân tích: (1) Bảng `events` (id, user_id, title, start_date, end_date, start_time null, end_time null, all_day, color, note null, deleted_at null, timestamps), chỉ mục (user_id, start_date). `end_date` luôn có (cùng ngày bắt đầu khi một ngày). Không lưu từng ngày: đọc theo ngày D lấy Sự kiện chưa xóa mềm có `start_date <= D <= end_date`. (2) Quy tắc hợp lệ (Zod + hàm thuần): tiêu đề 1..120 (sau trim), ghi chú ≤ 1000; ngày trong 2000-01-01..2100-12-31; `end_date >= start_date` và `end_date <= addDays(start_date, 366)`; `all_day = true` thì không giờ (xóa giờ); không cả ngày: `start_time` tùy chọn, `end_time` chỉ khi có `start_time`; cùng ngày thì `end_time > start_time`; nhiều ngày: giờ độc lập theo từng đầu; `color` thuộc EVENT_COLORS (blue, green, purple, pink, orange, yellow), mặc định green. (3) AD-1: mọi truy vấn/hành động qua requireUser, `ownedBy`/`ownedById` và `deleted_at IS NULL`; xóa mềm và khôi phục như Việc. (4) Hiển thị theo ngày D (hàm thuần `describeEventDay(event, D)`): k = D − start_date + 1, n = tổng số ngày; một ngày: cả ngày → "Cả ngày", có giờ → "HH:mm–HH:mm" hoặc "HH:mm"; nhiều ngày: "Ngày k/n" cộng "Cả ngày", hoặc ngày đầu "từ HH:mm" (nếu có), ngày cuối "đến HH:mm" (nếu có), ngày giữa "Cả ngày"; cuối dòng luôn thêm tên màu (không chỉ dựa vào màu). (5) Thứ tự (`sortEvents(items, D)`): nhóm "cả ngày/không có giờ bắt đầu trong ngày" trước, rồi theo giờ bắt đầu tăng, bằng nhau thì theo `created_at`. (6) /calendar: `parseCalendarDate(searchParams, today)` (Zod, ngày hỏng hoặc ngoài 2000..2100 thì về hôm nay, không lỗi trang); `CalendarDayNav` ‹ Hôm nay › là Link `?date=`; danh sách bằng `EventList`; rỗng "Chưa có sự kiện"; bọc Suspense + skeleton. Lưới tháng/tuần, lọc loại, Mục lịch gộp thuộc Story 2.6. (7) EventSheet dùng cho thêm/sửa và nút + của QuickAddSheet (ngày mặc định = ngày đang xem hoặc hôm nay); chưa đổi được sang Sự kiện lặp (Story 2.7). (8) Ngoài phạm vi: lặp, lưới tháng/tuần, Mục lịch gộp, nhắc nhở, địa điểm, mời người khác. (9) Giao diện nhiều ngày hiển thị "Ngày k/n" với k-th trong n ngày (không phải ngày dương lịch). (10) Dùng tên "Sự kiện" nhất quán trong UI; toast xóa "Đã xóa sự kiện · Hoàn tác" 6 giây.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-9 (planned), tbl:events (planned), mod:calendar (planned), route:/calendar (active, placeholder) | tạo, sửa, xóa Sự kiện, xem theo ngày trên /calendar | giống: đúng mục đã lên kế hoạch; khác: chưa có mã | cao | Mở rộng | hiện thực mục planned; /calendar từ "sắp có" thành danh sách ngày | Danh sách Sự kiện theo ngày trên /calendar |
| cmp:QuickAddSheet (active) | mục Sự kiện mở EventSheet | giống: cùng sheet; khác: thêm nhánh Sự kiện | trung bình | Mở rộng | đổi mục Sự kiện từ toast "sắp có" sang mở sheet | Mở EventSheet tại chỗ như Việc |
| cmp:Sheet, cmp:Chip, cmp:ChipRow, cmp:EmptyState, cmp:Skeleton, cmp:DropdownMenu, fn:notifyError, fn:notifyInfo (active) | khung sheet, chip màu, rỗng, tải, menu, toast | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Như To-do |
| fn:addDays, fn:toLocalDate, fn:formatLongDate (active, src/lib/dates.ts) | duyệt ngày, giới hạn 366 ngày, ngày dài | giống: dùng lại | cao | Tái sử dụng | không đổi API | Tối đa 366 ngày |
| cmp:TodoDateNav, cmp:TodoSheet, cmp:TodoRowMenu, cmp:TodoList (active) | thanh ngày, sheet, menu, danh sách của Sự kiện | giống: mẫu giao diện; khác: gắn /todo và dữ liệu Việc, TodoDateNav còn chế độ lọc | trung bình | Tạo mới | tạo CalendarDayNav, EventSheet, EventRowMenu, EventList theo cùng mẫu; không sửa component To-do | Như To-do |
| mod:calendar-logic (planned, src/features/calendar/logic.ts) | logic thuần của Sự kiện | giống: cùng đường dẫn; khác: mô tả hiện tại là mở rộng lặp (Story 2.7) | trung bình | Mở rộng | đặt logic thuần Story 2.5 vào đúng file này, Story 2.7 thêm hàm lặp; giữ mục planned | Bộ màu cố định từ token |
| Không có: events, createEventAction, EventSheet, EVENT_COLORS, listEventsByDate, parseCalendarDate, sortEvents | const:EVENT_COLORS, fn:listEventsByDate, fn:sortEvents, fn:describeEventDay, fn:parseCalendarDate, type:EventRecord, act:create/update/delete/restoreEventAction, cmp:EventSheet, cmp:EventList, cmp:EventRowMenu, cmp:CalendarDayNav | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Tiêu đề, ngày, giờ, màu, ghi chú |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: tạo, sửa, xóa Sự kiện (một ngày hoặc nhiều ngày) và danh sách theo ngày trên /calendar; có migration (AD-9: chỉ `drizzle-kit generate`). Vị trí theo docs/project-state/locations.md (`src/features/calendar`).
1. `src/db/schema.ts`: bảng `events` như analysis (user_id FK cascade, index (user_id, start_date)); migration bằng `pnpm drizzle-kit generate`.
2. `src/features/calendar/schema.ts`: `EVENT_COLORS`, `type EventColor`, `eventSchema` (Zod, quy tắc trong analysis), `parseCalendarDate(searchParams, today)`.
3. `src/features/calendar/logic.ts` (thuần, AD-6): `type EventRecord`, `sortEvents`, `describeEventDay`; không phụ thuộc múi giờ máy (ngày là chuỗi `yyyy-MM-dd`).
4. `src/features/calendar/queries.ts`: `listEventsByDate(userId, date)` với `ownedBy`, `deleted_at IS NULL`, `start_date <= date <= end_date`, sắp bằng `sortEvents`.
5. `src/features/calendar/actions.ts`: `createEventAction`, `updateEventAction`, `deleteEventAction` (xóa mềm), `restoreEventAction`; `safeAction` + `requireUser` + `ownedById`; `revalidatePath("/calendar")`.
6. Giao diện (`src/features/calendar/components/`): `CalendarDayNav`, `EventList` (hàng có dải màu + dòng phụ, ô menu), `EventRowMenu` (Sửa, Xóa), `EventSheet` (Cả ngày, Bắt đầu, Kết thúc, chip 6 màu, ghi chú, lỗi inline, dirty check, nút Lưu requiresOnline); `src/app/(site)/calendar/page.tsx` thay placeholder (Suspense + skeleton); `QuickAddSheet` mục Sự kiện mở `EventSheet`.
7. `src/lib/i18n/vi.ts`: thêm khóa lịch/sự kiện (tiêu đề, trường, 6 tên màu, "Ngày k/n", rỗng, toast, lỗi); không chuỗi cứng; màu bằng token `card-*` (không hex).
8. Kiểm thử: `tests/unit/calendar.test.ts` (eventSchema biên giờ/cả ngày/366 ngày/độ dài, sortEvents, describeEventDay một ngày/nhiều ngày, parseCalendarDate), `tests/db/calendar.test.ts` (tạo/sửa/xóa mềm/hoàn tác, hiện đủ các ngày trong khoảng và không ngoài khoảng, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản; registry check; validate.
9. Tài liệu: `epics.md` Story 2.5 ghi đã làm và lưới tháng/tuần thuộc Story 2.6; registry.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0023/](design/feat-0023/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0023/ui-ux-pro-max.md](design/feat-0023/ui-ux-pro-max.md)
- Mã duyệt: `a7e4f6c0` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0023/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt a7e4f6c0 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt a7e4f6c0» (2026-11-24 12:43)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho /calendar, khi mở, thì hiện ‹ Hôm nay › (Link 44px, aria-label Ngày trước / Ngày sau), ngày dài và danh sách Sự kiện của ngày đang xem; ?date=yyyy-MM-dd hỏng hoặc ngoài 2000..2100 thì về hôm nay không lỗi trang; ngày không có Sự kiện hiện "Chưa có sự kiện" + nút Thêm sự kiện; khi tải hiện skeleton.
- Cho sheet thêm Sự kiện, khi nhập tiêu đề, ngày giờ bắt đầu/kết thúc hoặc bật Cả ngày, chọn màu, ghi chú rồi Lưu, thì lưu vào `events` và hiện trong danh sách các ngày trong khoảng; Cả ngày ẩn ô giờ và xóa giờ.
- Cho Sự kiện nhiều ngày (tối đa 366 ngày), khi xem từng ngày trong khoảng, thì hiện ở mọi ngày đó với dòng phụ "Ngày k/n" và giờ phù hợp (đầu "từ", cuối "đến"), không hiện ngoài khoảng.
- Cho danh sách ngày, khi hiển thị, thì Sự kiện cả ngày hoặc không có giờ bắt đầu trong ngày xếp trước, rồi theo giờ bắt đầu tăng; mỗi hàng có dải màu và tên màu ở dòng phụ.
- Cho biểu mẫu, khi tiêu đề rỗng hoặc quá 120 ký tự, ghi chú quá 1000, giờ kết thúc không sau giờ bắt đầu cùng ngày, chỉ có giờ kết thúc, ngày kết thúc trước ngày bắt đầu hoặc quá 366 ngày, thì hiện lỗi inline tiếng Việt, không gọi server.
- Cho một Sự kiện, khi sửa từ menu "⋯", thì cập nhật; khi xóa thì xóa mềm và hiện toast "Đã xóa sự kiện · Hoàn tác" 6 giây, Hoàn tác khôi phục.
- Cho QuickAddSheet, khi chọn Sự kiện, thì mở EventSheet tại chỗ (ngày mặc định = ngày đang xem hoặc hôm nay), không rời trang.
- Cho hai người dùng A và B, khi A đọc hoặc sửa, thì không thấy hay đổi được Sự kiện của B hoặc Sự kiện đã xóa mềm (pnpm test:db).
- Cho trợ năng và giao diện, thì chip màu là nút + aria-pressed trong role group có nhãn kèm tên màu và dấu tích, công tắc Cả ngày role switch, vùng chạm 44px, lỗi nối aria-describedby, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex.

## 9. Checklist
- [x] schema.ts: bảng events + migration bằng drizzle-kit generate (AD-9)
- [x] calendar/schema.ts: EVENT_COLORS, eventSchema (giờ, cả ngày, 366 ngày, độ dài), parseCalendarDate; unit test
- [x] calendar/logic.ts: EventRecord, sortEvents, describeEventDay (thuần) + unit test một ngày/nhiều ngày
- [x] calendar/queries.ts: listEventsByDate (ownedBy, chưa xóa mềm, khoảng ngày)
- [x] calendar/actions.ts: create/update/delete (mềm)/restore với safeAction + requireUser + ownedById
- [x] CalendarDayNav, EventList, EventRowMenu, EventSheet (chip màu, Cả ngày, lỗi inline, dirty check)
- [x] /calendar page thay placeholder (Suspense + skeleton, rỗng, toast xóa Hoàn tác 6 giây)
- [x] QuickAddSheet mục Sự kiện mở EventSheet
- [x] Chuỗi vi.ts cho lịch/sự kiện; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy/ownedById; ghi pnpm test:db vào report
- [x] DB test: tạo/sửa/xóa mềm/hoàn tác, nhiều ngày, cách ly A/B
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, bàn phím, chữ 200%
- [x] epics.md Story 2.5: ghi đã làm, lưới tháng/tuần thuộc Story 2.6; registry: tbl:events, mod:calendar, feat:FR-9 planned→active, mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-9 (planned→active)
~ tbl:events (planned→active)
~ mod:calendar (planned→active)
~ route:/calendar
~ cmp:QuickAddSheet
+ const:EVENT_COLORS
+ type:EventRecord
+ fn:parseCalendarDate
+ fn:sortEvents
+ fn:describeEventDay
+ fn:listEventsByDate
+ act:createEventAction
+ act:updateEventAction
+ act:deleteEventAction
+ act:restoreEventAction
+ cmp:CalendarDayNav
+ cmp:EventList
+ cmp:EventRowMenu
+ cmp:EventSheet

## 11. Nhật ký task
- 2026-11-24 12:43 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 12:46 · started · ready → in-progress
- 2026-11-24 14:12 · review · in-progress → review
- 2026-11-24 14:13 · done · Hiện thực Sự kiện (Story 2.5, FR-9): tạo, sửa, xóa mềm kèm Hoàn tác 6 giây cho Sự kiện một hoặc nhiều ngày (tối đa 366 ngày, cả ngày hoặc có giờ, 6 màu token, ghi chú), xem danh sách theo ngày trên /calendar và mở EventSheet từ QuickAddSheet.

## 12. Kết quả và Report
Đã hoàn thành `feat-0023` (Story 2.5 — Sự kiện: tạo, sửa, xóa và xem theo ngày trên Lịch, FR-9):
- **Cơ sở dữ liệu & Migration (AD-9):**
  - Thêm bảng `events` (`id`, `user_id` FK cascade, `title`, `start_date`, `end_date`, `start_time`, `end_time`, `all_day`, `color`, `note`, `deleted_at`, `created_at`, `updated_at`; `INDEX(user_id, start_date)`) trong `src/db/schema.ts`.
  - Sinh và áp dụng migration `src/db/migrations/0005_complex_frightful_four.sql` bằng `drizzle-kit generate` / `migrate`.
- **Hàm thuần & Kiểm hợp lệ (AD-6, AD-3):**
  - Tạo `src/features/calendar/schema.ts`: `EVENT_COLORS` (6 khóa màu cố định: `blue`, `green`, `purple`, `pink`, `orange`, `yellow`), `type EventColor`, `parseCalendarDate(searchParams, today)`, `eventSchema` và `updateEventSchema` (kiểm tiêu đề `1..120`, ghi chú `<= 1000`, ngày trong `2000-01-01..2100-12-31`, `endDate >= startDate`, độ dài tối đa 366 ngày, `allDay` xóa giờ, chỉ nhập giờ kết thúc báo lỗi, cùng ngày thì `endTime > startTime`).
  - Tạo `src/features/calendar/logic.ts`: `type EventRecord`, `sortEvents(items, date)` (nhóm cả ngày / không có giờ bắt đầu trong ngày xếp trước, rồi theo giờ bắt đầu tăng dần, rồi theo `createdAt`) và `describeEventDay(event, date)` (một ngày hoặc nhiều ngày `"Ngày k/n"`, `"từ HH:mm"` / `"đến HH:mm"` / `"Cả ngày"`, kèm tên màu ở cuối dòng phụ).
  - Tạo bộ unit test `tests/unit/calendar.test.ts` (5 nhóm test).
- **Truy vấn, Server Actions & Cách ly người dùng (AD-1):**
  - Tạo `src/features/calendar/queries.ts`: `listEventsByDate(userId, date)` lọc qua `ownedBy(events, userId)`, `deleted_at IS NULL`, `start_date <= date <= end_date`, sắp xếp bằng `sortEvents(items, date)`.
  - Tạo `src/features/calendar/actions.ts`: `createEventAction`, `updateEventAction`, `deleteEventAction` (xóa mềm), `restoreEventAction` dùng `safeAction` + `requireUser` + `ownedById` và `revalidatePath("/calendar")`.
  - Viết và chạy `pnpm test:db` (`tests/db/calendar.test.ts` — 4 nhóm test, tổng 4 files 36 tests pass) kiểm tra tạo/sửa/xóa mềm/Hoàn tác, Sự kiện nhiều ngày hiện đủ các ngày trong khoảng và không hiện ngoài khoảng, cách ly giữa hai người dùng A và B.
- **Giao diện, Trợ năng & Bằng chứng (`design/feat-0023/screens/`):**
  - Tạo `CalendarDayNav.tsx`, `EventRowMenu.tsx`, `EventSheet.tsx` (công tắc `"Cả ngày"` `role="switch"` cao `44px`, 6 chip màu `role="group"` cao `44px` có chấm màu + tên màu + dấu tích và `aria-pressed`, lỗi inline liên kết `aria-describedby`, dirty check, nút Lưu `requiresOnline`), `EventList.tsx`.
  - Cập nhật `src/app/(site)/calendar/page.tsx` (bọc `Suspense` + `CalendarPageSkeleton`) và `src/components/shared/QuickAddSheet.tsx` (mục `"Sự kiện"` mở `EventSheet` ngay tại chỗ với ngày mặc định theo trang đang xem).
  - Bổ sung toàn bộ chuỗi tiếng Việt cho Lịch & Sự kiện vào `src/lib/i18n/vi.ts`.
  - Đã kiểm chứng trên trình duyệt và lưu 15 ảnh chụp thật ở `390px`, `768px`, `1280px` (Light & Dark) vào `design/feat-0023/screens/`.
- **Cập nhật kế hoạch & Registry:**
  - Cập nhật `_bmad-output/planning-artifacts/epics.md` (Story 2.5) và registry (`tbl:events` planned→active, `mod:calendar` planned→active, `feat:FR-9` planned→active, `~ route:/calendar`, `~ cmp:QuickAddSheet`, và 14 mục mới của feature `calendar`).
  - `vitest run` (12 files, 68 tests pass), `test:db` (4 files, 36 tests pass), `eslint`, `tsc --noEmit`, `next build`, `registry.py check`, `validate.py` đều đạt 100%.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát migration 0005, hàm thuần sortEvents/describeEventDay/parseCalendarDate, truy vấn và action cách ly theo user_id (AD-1), trợ năng EventSheet/EventList/CalendarDayNav/QuickAddSheet và 15 ảnh chụp 390/768/1280 sáng/tối; không có lỗi tồn đọng.

