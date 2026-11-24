---
id: feat-0025
type: feat
epic: "2"
story: "2.7"
title: "Sự kiện lặp: hằng ngày, tuần, tháng, năm, đến ngày, sửa và xóa cả chuỗi"
description: "Lặp Sự kiện hằng ngày, tuần, tháng, năm (kẹp cuối tháng), ngày kết thúc tùy chọn, mở rộng khi đọc trên lưới và danh sách; sửa và xóa áp dụng cả chuỗi."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 6f381b6c
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-10]
phu: [AR8]
created: 2026-11-24 16:55
closed: 2026-11-24 17:16
closed_by: agent
speckit_dir: specs/021-event-recurring
---

# feat-0025 — Sự kiện lặp: hằng ngày, tuần, tháng, năm, đến ngày, sửa và xóa cả chuỗi

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Lặp Sự kiện hằng ngày, tuần, tháng, năm (kẹp cuối tháng), ngày kết thúc tùy chọn, mở rộng khi đọc trên lưới và danh sách; sửa và xóa áp dụng cả chuỗi.

## 2. Yêu cầu thô
task tiếp theo (chọn Story 2.7 Sự kiện lặp)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Sự kiện nhiều ngày (đã hỗ trợ ở Story 2.5) có được lặp không? | Có, mỗi lần lặp giữ nguyên độ dài |
| 1 | Phạm vi và loại trừ | Lặp hằng tuần chọn ngày thế nào? | Chọn các thứ như Việc lặp (7 chip T2…CN, nhiều lựa chọn) |
| 1 | Lỗi và ca biên | Lặp hằng tháng ngày 29, 30, 31 và hằng năm ngày 29/2? | Kẹp về ngày cuối tháng (31/1 → 28 hoặc 29/2 → 31/3; 29/2 → 28/2 năm thường, 29/2 năm nhuận) |
| 1 | Phạm vi và loại trừ | Sửa hoặc xóa một Sự kiện lặp áp dụng ra sao? | Cả chuỗi, ghi rõ trên sheet và toast; không sửa/xóa riêng một lần |
| 2 | Dữ liệu và cách ly người dùng | Quy tắc lặp lưu ở đâu? | Thêm 3 cột vào `events`: `repeat`, `repeat_days`, `repeat_until` (giống `todos`), 1 migration; mở rộng khi đọc, không lưu từng lần |
| 2 | Tái sử dụng registry | Khối chọn lặp trong EventSheet? | Mở rộng RepeatField dùng chung (thêm Hằng tháng, Hằng năm qua prop; To-do vẫn Không/Ngày/Tuần) |
| 2 | Bố cục | Dấu hiệu nhận biết Sự kiện lặp? | Icon lặp + mô tả ở danh sách ngày; lưới tháng/tuần hiển thị như Sự kiện thường |
| 2 | Lỗi và ca biên | Sửa từ một lần lặp bất kỳ, ô Ngày bắt đầu? | Hiện ngày bắt đầu của chuỗi, đổi thì dời cả chuỗi |
| 3 | Lỗi và ca biên | Lặp tuần mà ngày bắt đầu không trùng thứ đã chọn? | Lần đầu là thứ đã chọn kế tiếp, không tính ngày bắt đầu (mặc định bật sẵn chip thứ của ngày bắt đầu) |
| 3 | Lỗi và ca biên | Đổi giữa lặp và không lặp, "Đến ngày"? | Áp dụng cả chuỗi; Không lặp thì xóa repeat, repeat_days, repeat_until; "Đến ngày" tùy chọn, ≥ ngày bắt đầu, tối đa 2100-12-31, tính cả ngày đó |
| 3 | Bố cục | "Ngày k/n" của Sự kiện nhiều ngày lặp? | Theo lần lặp đang xem (k tính từ ngày bắt đầu của lần lặp chứa ngày đang xem, n cố định) |
| 4 | Lỗi và ca biên | Độ dài Sự kiện nhiều ngày so với chu kỳ? | Mặc định đề xuất: các lần lặp không chồng nhau; độ dài ≤ khoảng cách nhỏ nhất giữa hai lần liên tiếp (hằng ngày 1; hằng tuần theo khoảng cách nhỏ nhất giữa các thứ đã chọn, một thứ là 7; hằng tháng 28; hằng năm 365); vượt thì lỗi inline tiếng Việt, không gọi server |
| 4 | Trạng thái lỗi, rỗng, tải | Rỗng, tải, lỗi? | Mặc định đề xuất: như feat-0023/0024; lỗi lặp inline dưới trường (thứ trống khi hằng tuần, "Đến ngày" trước ngày bắt đầu, độ dài vượt chu kỳ); lưu lỗi thì toast |
| 4 | Truy cập | Truy cập? | Mặc định đề xuất: chip Lặp lại là nút + aria-pressed trong role group có nhãn; chip thứ như RepeatField; ghi chú "Áp dụng cho cả chuỗi" là văn bản (không chỉ icon); icon lặp trên hàng danh sách `aria-hidden` kèm mô tả bằng chữ; vùng chạm 44px; lỗi nối aria-describedby |
| 4 | Chế độ sáng tối | Sáng và tối? | Mặc định đề xuất: token ink-*, card-*, danger, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: qua `vi.ts` (Lặp lại, Không, Hằng ngày/tuần/tháng/năm, Các thứ trong tuần, Đến ngày, mô tả "Hằng tuần · T2, T4", "Hằng tháng · ngày 23", ghi chú chuỗi, "Sửa cả chuỗi", "Xóa cả chuỗi", toast "Đã xóa cả chuỗi sự kiện lặp · Hoàn tác", lỗi) |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Repeat của Lucide đã dùng ở To-do |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (mở rộng lặp ngày/tuần/tháng/năm, kẹp cuối tháng và năm nhuận, đổi tuần/tháng/năm, đến ngày, Sự kiện nhiều ngày lặp, khoảng cách nhỏ nhất, kiểm độ dài, mô tả lặp, schema); DB (tạo/sửa quy tắc lặp, đọc theo khoảng gồm chuỗi bắt đầu trước khoảng, đến ngày trước khoảng thì bỏ, xóa mềm và hoàn tác chuỗi, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: cần migration thêm 3 cột (`drizzle-kit generate`, AD-9) nên task đổi DB; đọc theo khoảng phải lấy cả chuỗi bắt đầu trước khoảng (lọc `repeat_until` rộng 366 ngày rồi lọc đúng khi mở rộng); chuỗi vô hạn chỉ mở rộng trong khoảng lưới (≤ 42 ngày); sửa từ lần lặp không phải lần đầu nên sheet phải đọc bản gốc của chuỗi; Mục lịch nguồn khác ngoài phạm vi |
| 5 | Duyệt thiết kế | Mockup Sự kiện lặp đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: thêm 3 cột vào `events` bằng 1 migration `drizzle-kit generate` (AD-9): `repeat` text null (`daily`, `weekly`, `monthly`, `yearly`), `repeat_days` integer[] null (thứ ISO 1..7, chỉ khi `weekly`), `repeat_until` date null. Không lưu từng lần lặp; mở rộng khi đọc. Sự kiện không lặp giữ nguyên hành vi (cả 3 cột null). (2) Quy tắc lần lặp: độ dài L = (end_date − start_date + 1) ngày, cố định cho mọi lần. Lần lặp bắt đầu tại ngày s nếu s ≥ start_date, (`repeat_until` null hoặc s ≤ `repeat_until`, tính cả ngày đó), s ≤ 2100-12-31, và: `daily` — mọi ngày; `weekly` — thứ ISO của s thuộc `repeat_days` (lần đầu là thứ đã chọn kế tiếp, không tính ngày bắt đầu nếu nó không thuộc `repeat_days`); `monthly` — cùng ngày trong tháng với start_date, kẹp về ngày cuối tháng nếu tháng ngắn hơn (31/1 → 28 hoặc 29/2 → 31/3 → 30/4); `yearly` — cùng tháng và ngày, 29/2 kẹp về 28/2 năm thường. Lần lặp là khoảng [s, s + L − 1]. (3) Hàm thuần `expandEventOccurrences(event, from, to)` trả các lần lặp có khoảng giao với [from, to], mỗi lần có `occurrenceStart`, `occurrenceEnd`; Sự kiện không lặp trả đúng một lần (khoảng của chính nó). `groupEventsByDate(events, from, to)` dùng nó nên mỗi chuỗi hiện ở mọi ngày của mọi lần lặp trong khoảng, mỗi ngày vẫn sắp bằng `sortEvents`; `describeEventDay` tính "Ngày k/n" và giờ "từ/đến" theo khoảng của lần lặp (k từ `occurrenceStart`, n = L). (4) Chống chồng lần lặp: L phải ≤ khoảng cách nhỏ nhất giữa hai lần bắt đầu liên tiếp — `minRepeatGapDays(repeat, repeatDays)`: daily 1; weekly = khoảng cách nhỏ nhất giữa các thứ đã chọn (vòng tròn 7 ngày; một thứ là 7); monthly 28; yearly 365. `validateEventRepeat` (thuần) trả khóa lỗi inline hoặc null; EventSheet gọi trước khi gửi (không gọi server) và Server Action gọi lại sau Zod. (5) Zod (`eventSchema`): `repeat` ∈ bốn giá trị hoặc null; `repeat_days` bắt buộc khi weekly (≥ 1 thứ trong 1..7, không trùng) và cấm khi khác weekly; `repeat_until` chỉ khi có `repeat`, ≥ `start_date`, ≤ 2100-12-31; chọn Không lặp thì lưu cả 3 cột null. (6) Đọc: `listEventsInRange(userId, from, to)` lấy thêm chuỗi lặp: `ownedBy`, `deleted_at IS NULL`, `repeat IS NOT NULL`, `start_date <= to`, và (`repeat_until IS NULL` hoặc `repeat_until >= from − 366 ngày`) rồi lọc đúng khi mở rộng; Sự kiện không lặp giữ điều kiện chồng khoảng như feat-0024. Một truy vấn cho cả lưới; chỉ mục (user_id, start_date) dùng được. (7) Sửa/xóa: theo hàng gốc của chuỗi (cả chuỗi), kể cả khi bấm từ một lần lặp không phải lần đầu: danh sách trả lần lặp kèm trường gốc nên EventSheet mở bằng dữ liệu của chuỗi (ngày bắt đầu và kết thúc của chuỗi, quy tắc lặp); đổi ngày bắt đầu dời cả chuỗi; xóa mềm cả chuỗi và Hoàn tác khôi phục cả chuỗi (đã đúng theo hành động hiện có). (8) Giao diện: EventSheet thêm RepeatField (Không, Hằng ngày, Hằng tuần, Hằng tháng, Hằng năm; Hằng tuần có chip T2…CN và mặc định bật chip thứ của ngày bắt đầu; ô Đến ngày tùy chọn); khi sửa chuỗi hiện ghi chú "Áp dụng cho cả chuỗi, bắt đầu từ dd/mm/yyyy"; danh sách ngày hiện icon lặp (`aria-hidden`) và mô tả bằng chữ trong dòng phụ ("Hằng tuần · T2, T4", "Hằng tháng · ngày 23", "Hằng năm", "Hằng ngày"); menu ⋯ của chuỗi ghi "Sửa cả chuỗi" và "Xóa cả chuỗi", toast "Đã xóa cả chuỗi sự kiện lặp · Hoàn tác" 6 giây; lưới tháng/tuần không đánh dấu thêm. (9) Ngoài phạm vi: sửa/xóa riêng một lần, chu kỳ "mỗi n", lặp theo thứ trong tháng (thứ Hai đầu tiên), nhắc nhở, Mục lịch nguồn khác, đổi RepeatField của To-do.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-10 (planned), tbl:events (active) | Sự kiện lặp không/hằng ngày/tuần/tháng/năm, ngày kết thúc lặp tùy chọn | giống: đúng mục đã lên kế hoạch; khác: events chưa có cột lặp | cao | Mở rộng | hiện thực FR-10; thêm 3 cột repeat, repeat_days, repeat_until vào events bằng 1 migration | Thêm 3 cột vào events (Recommended) |
| cmp:RepeatField (active, src/features/todo/components/RepeatField.tsx), fn:todoOccursOn, fn:describeRepeat (active, src/features/todo/logic.ts) | khối chọn lặp và mở rộng lặp cho Sự kiện | giống: chip lặp, chip thứ, ô Đến ngày, kiểm ngày; khác: Sự kiện thêm Hằng tháng, Hằng năm và độ dài nhiều ngày | cao | Mở rộng | RepeatField nhận danh sách lựa chọn qua prop và dùng chung (To-do giữ Không/Ngày/Tuần); logic lặp sự kiện viết mới trong calendar/logic.ts, không import chéo từ To-do | Mở rộng RepeatField dùng chung (Recommended) |
| cmp:EventSheet, cmp:EventList, cmp:EventRowMenu (active) | thêm khối lặp, icon và mô tả lặp, Sửa/Xóa cả chuỗi | giống: cùng component; khác: thêm trạng thái chuỗi | cao | Mở rộng | không tạo component mới; giữ API cũ, thêm trường lặp | Cả chuỗi, ghi rõ trên sheet và toast (Recommended) |
| fn:groupEventsByDate, fn:describeEventDay, type:EventRecord, fn:listEventsInRange (active) | mở rộng lần lặp trong khoảng, "Ngày k/n" theo lần lặp, đọc chuỗi bắt đầu trước khoảng | giống: cùng chức năng gom theo ngày; khác: thêm lần lặp | cao | Mở rộng | groupEventsByDate mở rộng mỗi chuỗi thành các lần lặp trong khoảng; describeEventDay nhận khoảng của lần lặp; listEventsInRange lấy thêm chuỗi lặp | Theo lần lặp đang xem (Recommended) |
| act:createEventAction, act:updateEventAction, act:deleteEventAction, act:restoreEventAction (active) | ghi quy tắc lặp; xóa và hoàn tác cả chuỗi | giống: cùng hành động; khác: thêm trường lặp và kiểm độ dài so với chu kỳ | cao | Mở rộng | không thêm hành động mới; xóa mềm cả chuỗi vì chuỗi là một hàng | Cả chuỗi, ghi rõ trên sheet và toast (Recommended) |
| fn:addMonths, fn:addDays, fn:isoWeekday (active, src/lib/dates.ts), const:EVENT_COLORS, cmp:Chip, cmp:ChipRow (active) | cộng tháng/năm có kẹp cuối tháng, thứ trong tuần, chip | giống hoàn toàn | cao | Tái sử dụng | không đổi API; năm nhuận dùng kẹp của addMonths (12 tháng) | Kẹp về ngày cuối tháng (Recommended) |
| Không có: expandEventOccurrences, EventRepeat, EventOccurrence, minRepeatGapDays, validateEventRepeat, describeEventRepeat | hàm thuần và kiểu của lặp Sự kiện | không có mục tương đương trong Lịch | cao | Tạo mới | đăng ký mục mới trong calendar/logic.ts và schema.ts | Sự kiện lặp |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Sự kiện lặp (FR-10) trên nền Story 2.5 và 2.6; có migration (AD-9: chỉ `drizzle-kit generate`). Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `events` thêm `repeat` text null, `repeatDays` integer[] null, `repeatUntil` date null (giống `todos`); migration `0006` bằng `pnpm drizzle-kit generate`.
2. `src/features/calendar/schema.ts`: `type EventRepeat = "daily" | "weekly" | "monthly" | "yearly"`; mở rộng `eventSchema` (và schema cập nhật) với `repeat`, `repeatDays`, `repeatUntil` theo analysis (5); không lặp thì cả ba null.
3. `src/features/calendar/logic.ts` (thuần, AD-6): `EventRecord` thêm `repeat`, `repeatDays`, `repeatUntil`; `type EventOccurrence` (EventRecord kèm `occurrenceStart`, `occurrenceEnd`); `expandEventOccurrences(event, from, to)`; `minRepeatGapDays(repeat, repeatDays)`; `validateEventRepeat(input)`; `describeEventRepeat(rule)` ("Hằng ngày", "Hằng tuần · T2, T4", "Hằng tháng · ngày 23", "Hằng năm"); `groupEventsByDate` dùng `expandEventOccurrences`; `describeEventDay` tính theo khoảng của lần lặp. Không import chéo từ `features/todo`. Tránh vòng import với `schema.ts` (logic chỉ import kiểu và hằng cần).
4. `src/features/calendar/queries.ts`: `listEventsInRange` lấy thêm chuỗi lặp (điều kiện ở analysis (6)); chuẩn hóa cột lặp.
5. `src/features/calendar/actions.ts`: `createEventAction`, `updateEventAction` nhận và lưu quy tắc lặp, gọi `validateEventRepeat` sau Zod (lỗi thì `fail` với khóa chữ); xóa mềm và khôi phục không đổi (cả chuỗi).
6. `src/features/todo/components/RepeatField.tsx`: nhận `options` (danh sách giá trị và khóa chữ) và giá trị kiểu chuỗi; mặc định giữ Không/Hằng ngày/Hằng tuần cho To-do; TodoSheet không đổi hành vi.
7. Giao diện Lịch: `EventSheet` thêm `RepeatField` (Không, Hằng ngày, Hằng tuần, Hằng tháng, Hằng năm), mặc định chip thứ của ngày bắt đầu khi chọn Hằng tuần, ghi chú "Áp dụng cho cả chuỗi, bắt đầu từ dd/mm/yyyy" khi sửa chuỗi, lỗi inline nối `aria-describedby`; `EventList` hàng có icon lặp (`aria-hidden`) + mô tả; `EventRowMenu` ghi "Sửa cả chuỗi", "Xóa cả chuỗi" và toast "Đã xóa cả chuỗi sự kiện lặp · Hoàn tác" 6 giây cho Sự kiện lặp; lưới tháng/tuần không đổi giao diện.
8. `src/lib/i18n/vi.ts`: khóa Hằng tháng, Hằng năm, mô tả lặp, ghi chú chuỗi, "Sửa cả chuỗi", "Xóa cả chuỗi", toast, lỗi (thứ trống, đến ngày, độ dài vượt chu kỳ); không chuỗi cứng; màu bằng token.
9. Kiểm thử: `tests/unit/calendar.test.ts` (mở rộng daily/weekly/monthly/yearly, kẹp cuối tháng và 29/2, lần đầu của weekly, đến ngày bao gồm, Sự kiện nhiều ngày lặp, khoảng cách nhỏ nhất, kiểm độ dài, mô tả lặp, schema lặp, "Ngày k/n" theo lần lặp); `tests/db/calendar.test.ts` (ghi quy tắc, đọc theo khoảng gồm chuỗi bắt đầu trước khoảng, `repeat_until` trước khoảng thì bỏ, xóa mềm và hoàn tác chuỗi, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản, chữ 200%; registry check; validate.
10. Tài liệu: `epics.md` Story 2.7 ghi đã làm; registry (FR-10 planned→active, mục mới).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0025/](design/feat-0025/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0025/ui-ux-pro-max.md](design/feat-0025/ui-ux-pro-max.md)
- Mã duyệt: `6f381b6c` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0025/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 6f381b6c — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 6f381b6c» (2026-11-24 16:55)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho EventSheet, khi chọn Lặp lại Hằng ngày, Hằng tuần, Hằng tháng hoặc Hằng năm thì hiện ô "Đến ngày (tùy chọn)", Hằng tuần hiện thêm 7 chip T2…CN (chọn nhiều, mặc định bật chip thứ của ngày bắt đầu); chọn Không thì ẩn các ô lặp và lưu repeat, repeat_days, repeat_until đều rỗng.
- Cho Sự kiện lặp đã lưu, khi xem lưới tháng/tuần hoặc danh sách ngày, thì các lần lặp hiện đúng ở mọi ngày hợp lệ trong khoảng đang xem (mở rộng khi đọc, không lưu từng lần), không hiện trước ngày bắt đầu hoặc sau "Đến ngày" (tính cả ngày đó) hoặc sau 2100-12-31.
- Cho lặp hằng tháng, khi ngày bắt đầu là 29, 30 hoặc 31 thì lần lặp rơi vào ngày cuối tháng nếu tháng ngắn hơn (31/1 → 28 hoặc 29/2 → 31/3 → 30/4); cho lặp hằng năm, 29/2 lặp vào 28/2 ở năm thường và 29/2 ở năm nhuận.
- Cho lặp hằng tuần mà ngày bắt đầu không thuộc các thứ đã chọn, thì lần đầu là thứ đã chọn kế tiếp, ngày bắt đầu không hiện.
- Cho Sự kiện nhiều ngày có lặp, khi xem từng ngày, thì mỗi lần lặp giữ nguyên độ dài, hiện ở mọi ngày của lần lặp với "Ngày k/n" tính theo lần lặp đang xem và giờ "từ/đến" ở ngày đầu/cuối của từng lần.
- Cho biểu mẫu, khi độ dài Sự kiện vượt chu kỳ (hằng ngày > 1 ngày; hằng tuần > khoảng cách nhỏ nhất giữa các thứ đã chọn; hằng tháng > 28; hằng năm > 365), hoặc Hằng tuần không chọn thứ, hoặc "Đến ngày" trước ngày bắt đầu hoặc sau 2100-12-31, thì hiện lỗi inline tiếng Việt nối `aria-describedby`, không gọi server.
- Cho danh sách ngày, khi hiển thị Sự kiện lặp, thì hàng có icon lặp (`aria-hidden`) và dòng phụ ghi mô tả bằng chữ ("Hằng tuần · T2, T4", "Hằng tháng · ngày 23", "Hằng năm", "Hằng ngày"); lưới tháng/tuần hiển thị như Sự kiện thường.
- Cho một Sự kiện lặp, khi sửa từ menu "⋯" (của bất kỳ lần lặp nào), thì sheet mở với dữ liệu của chuỗi (ngày bắt đầu và kết thúc của chuỗi), ghi rõ "Áp dụng cho cả chuỗi, bắt đầu từ dd/mm/yyyy"; lưu thì cập nhật cả chuỗi, đổi ngày bắt đầu thì dời cả chuỗi.
- Cho xóa Sự kiện lặp, khi chọn "Xóa cả chuỗi", thì xóa mềm cả chuỗi, toast "Đã xóa cả chuỗi sự kiện lặp · Hoàn tác" 6 giây, Hoàn tác khôi phục cả chuỗi.
- Cho hai người dùng A và B, khi A đọc hoặc sửa, thì không thấy hay đổi được chuỗi của B hoặc chuỗi đã xóa mềm (pnpm test:db); chuỗi bắt đầu trước khoảng đang xem vẫn hiện; chuỗi có "Đến ngày" trước khoảng không hiện.
- Cho trợ năng và giao diện, thì chip Lặp lại là nút + aria-pressed trong role group có nhãn, chip thứ như RepeatField, ghi chú chuỗi là chữ, vùng chạm 44px, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex; To-do vẫn chỉ có Không/Hằng ngày/Hằng tuần và không đổi hành vi.

## 9. Checklist
- [x] schema.ts: events thêm repeat, repeat_days, repeat_until + migration bằng drizzle-kit generate (AD-9)
- [x] calendar/schema.ts: EventRepeat, eventSchema (repeat, repeatDays, repeatUntil) + unit test
- [x] calendar/logic.ts: EventOccurrence, expandEventOccurrences, minRepeatGapDays, validateEventRepeat, describeEventRepeat; groupEventsByDate và describeEventDay theo lần lặp + unit test biên (cuối tháng, 29/2, đến ngày, nhiều ngày)
- [x] calendar/queries.ts: listEventsInRange lấy chuỗi lặp bắt đầu trước khoảng, bỏ chuỗi hết hạn
- [x] calendar/actions.ts: create/update lưu quy tắc lặp, kiểm validateEventRepeat; xóa mềm/hoàn tác cả chuỗi
- [x] RepeatField nhận options (To-do giữ Không/Ngày/Tuần, không đổi hành vi)
- [x] EventSheet (khối Lặp lại, ghi chú chuỗi, lỗi inline), EventList (icon + mô tả), EventRowMenu (Sửa/Xóa cả chuỗi, toast)
- [x] Chuỗi vi.ts cho lặp Sự kiện; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy/ownedById; ghi pnpm test:db vào report
- [x] DB test: ghi quy tắc, đọc theo khoảng, hết hạn, xóa mềm và hoàn tác chuỗi, cách ly A/B
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, bàn phím, chữ 200%
- [x] epics.md Story 2.7: ghi đã làm; registry: FR-10 planned→active, mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-10 (planned→active)
~ tbl:events
~ cmp:RepeatField
~ cmp:EventSheet
~ cmp:EventList
~ cmp:EventRowMenu
~ type:EventRecord
~ fn:groupEventsByDate
~ fn:describeEventDay
~ fn:listEventsInRange
~ act:createEventAction
~ act:updateEventAction
+ type:EventRepeat
+ type:EventOccurrence
+ fn:expandEventOccurrences
+ fn:minRepeatGapDays
+ fn:validateEventRepeat
+ fn:describeEventRepeat

## 11. Nhật ký task
- 2026-11-24 16:55 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 16:58 · started · ready → in-progress
- 2026-11-24 17:14 · review · in-progress → review
- 2026-11-24 17:16 · done · Hoàn thành Story 2.7 (FR-10): bổ sung cột repeat, repeat_days, repeat_until cho bảng events (migration 0006); mở rộng eventSchema và các hàm thuần expandEventOccurrences, minRepeatGapDays, validateEventRepeat, describeEventRepeat; cập nhật listEventsInRange, createEventAction, updateEventAction; mở rộng RepeatField dùng chung 5 mức cho EventSheet, hiển thị biểu tượng và tóm tắt lặp trên EventList, sửa/xóa cả chuỗi kèm Hoàn tác 6 giây trên EventRowMenu.

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0025` (Story 2.7: Sự kiện lặp)

- **Task:** `feat-0025` — Sự kiện lặp (hằng ngày, hằng tuần, hằng tháng, hằng năm, đến ngày tùy chọn, mở rộng khi đọc trên lưới và danh sách ngày, sửa và xóa áp dụng cả chuỗi)
- **Story / Epic:** `epic-2-lich-va-to-do` / `story-2.7-su-kien-lap`
- **FR:** `FR-10`
- **Người rà soát:** `bmad-code-review`
- **Kết luận:** **PASS** (`open_findings = 0`)

## 1. Đối chiếu Constitution & Ràng buộc kiến trúc (AD-1…AD-9)
- **AD-1 (Cách ly theo `user_id` & truy cập DB):** `listEventsInRange`, `createEventAction`, `updateEventAction`, `deleteEventAction`, `restoreEventAction` đều lọc qua `ownedBy` / `ownedById` và `isNull(events.deletedAt)`. Không có import `db` ngoài `queries.ts`/`actions.ts` (`tests/unit/eslint-db-rule.test.ts` PASS).
- **AD-2 (Khuôn `ActionResult<T>`):** `createEventAction` và `updateEventAction` kiểm tra `eventSchema` + `validateEventRepeat` và trả `{ ok, data | error }` với thông điệp tiếng Việt từ `vi.ts`.
- **AD-4 (UTC & ngày dương lịch):** Mọi phép tính ngày lặp (`expandEventOccurrences`, `minRepeatGapDays`, `addMonths`, `isoWeekday`) chạy thuần trên chuỗi `YYYY-MM-DD`, độc lập múi giờ máy; kẹp ngày 29–31 hằng tháng và 29/02 hằng năm qua năm thường/năm nhuận hoạt động chính xác.
- **AD-6 (Logic thuần ở `logic.ts`):** `minRepeatGapDays`, `validateEventRepeat`, `describeEventRepeat`, `expandEventOccurrences`, `groupEventsByDate`, `describeEventDay` là hàm thuần không phụ thuộc React hay DB, có đầy đủ unit test Vitest.
- **AD-7 & AD-8 (Token màu & chuỗi tiếng Việt `vi.ts`):** Không có mã màu hex hard-code trong component; toàn bộ nhãn, ghi chú sửa cả chuỗi, menu `"Sửa cả chuỗi"` / `"Xóa cả chuỗi"`, toast `"Đã xóa cả chuỗi sự kiện lặp"` và thông báo lỗi đều đặt trong `src/lib/i18n/vi.ts`.
- **AD-9 (Migration Drizzle):** Đã sinh và áp dụng migration `src/db/migrations/0006_clean_medusa.sql` bổ sung 3 cột `repeat`, `repeat_days`, `repeat_until` vào bảng `events`.

## 2. Kết quả kiểm thử & Cổng chất lượng
- **Unit tests (`vitest run`):** 12 file, 80/80 test PASS.
- **DB integration tests (`vitest run -c vitest.db.config.mts`):** 4 file, 38/38 test PASS (gồm tạo/sửa/xóa mềm/khôi phục chuỗi lặp, truy vấn `listEventsInRange` qua các tháng/năm, kẹp 31 → 28/02, chặn sự kiện dài hơn chu kỳ lặp, cách ly dữ liệu giữa người dùng A và B).
- **Lint & Typecheck (`eslint .`, `tsc --noEmit`):** PASS, 0 lỗi.
- **Registry & Task validation (`registry.py check`, `validate.py`):** PASS, 100% khớp mã nguồn.
- **Kiểm tra giao diện trình duyệt & Accessibility:** Đã xác minh trên `http://localhost:3000/calendar` và chụp đủ 6 ảnh (`390x844`, `768x800`, `1280x800` × Sáng/Tối) tại `design/feat-0025/screens/`.

## 3. Phát hiện còn mở (Open Findings)
- Không có (`0`).

### Kết quả code-review
Xanh (0 phát hiện mở). Đạt toàn bộ tiêu chí Story 2.7 (FR-10), AD-1..AD-9, 80 unit tests + 38 DB tests + kiểm tra trình duyệt 3 kích thước × Sáng/Tối.

