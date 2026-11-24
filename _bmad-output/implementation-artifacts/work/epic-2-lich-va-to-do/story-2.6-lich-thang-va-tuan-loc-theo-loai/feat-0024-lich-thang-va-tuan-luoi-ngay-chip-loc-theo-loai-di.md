---
id: feat-0024
type: feat
epic: "2"
story: "2.6"
title: "Lịch tháng và tuần: lưới ngày, chip lọc theo loại, điều hướng bàn phím"
description: "Lưới lịch tháng (mặc định) và tuần trên /calendar, nút Hôm nay, chuyển kỳ, chip lọc theo loại Mục lịch giữ trên URL, chấm màu trên điện thoại, nhãn trên desktop, điều hướng bàn phím."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 012b807c
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-8, FR-12]
phu: [UX-DR5, UX-DR11, UX-DR12, UX-DR13, NFR-4]
created: 2026-11-24 16:26
closed: 2026-11-24 16:42
closed_by: agent
speckit_dir: specs/020-calendar-month-week
---

# feat-0024 — Lịch tháng và tuần: lưới ngày, chip lọc theo loại, điều hướng bàn phím

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Lưới lịch tháng (mặc định) và tuần trên /calendar, nút Hôm nay, chuyển kỳ, chip lọc theo loại Mục lịch giữ trên URL, chấm màu trên điện thoại, nhãn trên desktop, điều hướng bàn phím.

## 2. Yêu cầu thô
task tiếp theo (chọn Story 2.6 Lịch tháng và tuần)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Lưới tháng/tuần hiển thị những mục nào lúc này? | Chỉ Sự kiện; Hóa đơn, Bài tập, Đi chợ cắm vào sau qua `listCalendarItems` khi các Epic 3, 4, 6 xong |
| 1 | Dữ liệu và cách ly người dùng | Chip lọc theo loại và việc giữ lựa chọn khi chuyển tháng để ở đâu? | Tham số URL `?types=` (giống `/todo` giữ `?filter=`), không thêm bảng DB, không migration |
| 1 | Phạm vi và loại trừ | Chế độ tháng/tuần, ngày đang chọn và ngày bắt đầu tuần? | `?view=month|week&date=`; mặc định tháng; tuần bắt đầu Thứ Hai |
| 1 | Bố cục | Danh sách Sự kiện của ngày đang chọn xử lý ra sao? | Giữ dưới lưới (tái dùng EventList); desktop cũng đặt dưới lưới |
| 2 | Bố cục | Hàng chip lọc khi chỉ có loại Sự kiện? | Chỉ một chip "Sự kiện"; thêm chip khi có nguồn mới |
| 2 | Bố cục | Ô ngày của lưới tháng khi có nhiều Sự kiện? | Điện thoại: tối đa 3 chấm màu + "+n"; desktop: tối đa 3 nhãn có viền màu + "+n nữa"; chạm ô chọn ngày |
| 2 | Bố cục | Chế độ tuần hiển thị thế nào? | Điện thoại: dải 7 ô ngày (chấm màu) + danh sách ngày chọn bên dưới; desktop: 7 cột hiện đủ nhãn |
| 2 | Bố cục | Sự kiện nhiều ngày trong lưới tháng? | Lặp nhãn/chấm ở mỗi ngày trong khoảng (nhất quán "Ngày k/n" của danh sách) |
| 3 | Lỗi và ca biên | Ô ngày của tháng trước/sau lấp cho đủ 6 hàng? | Hiện mờ, vẫn hiện Sự kiện của ngày đó, chạm để chọn ngày và chuyển sang tháng của ngày đó |
| 3 | Truy cập | Mẫu bàn phím cho lưới? | `role="grid"`, mũi tên ±1 ngày/±7 ngày, Home/End đầu/cuối tuần, PageUp/PageDown đổi tháng (tuần ở chế độ tuần), Enter chọn ngày, roving tabindex |
| 3 | Lỗi và ca biên | ‹ › ở biên 2000-01-01 và 2100-12-31? | Vô hiệu hóa nút (aria-disabled), không vào tháng ngoài biên; ô ngoài biên của lưới không chạm được |
| 3 | Bố cục | Chạm một ô ngày xử lý thế nào? | Mỗi ô là Link `?date=` (không cuộn lên đầu trang); trang server render lại danh sách ngày; URL chia sẻ được |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng Chip, ChipRow, EmptyState, Skeleton, EventList (mở rộng), EventSheet, EventRowMenu, sortEvents, describeEventDay, EVENT_COLORS, parseCalendarDate, addDays, startOfWeek, startOfMonth, isoWeekday, QuickAddSheet; mục planned feat:FR-8, feat:FR-12; tạo mới thanh công cụ, chip loại, lưới, logic lưới, truy vấn theo khoảng; gỡ CalendarDayNav và listEventsByDate (không còn dùng) |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và truy vấn? | Mặc định đề xuất: một truy vấn `listEventsInRange(userId, from, to)` cho cả lưới (≤ 42 ngày) với `ownedBy`, chưa xóa mềm, chồng khoảng `start_date <= to AND end_date >= from`; không đổi schema DB |
| 4 | Trạng thái lỗi, rỗng, tải | Rỗng, tải, lỗi? | Mặc định đề xuất: skeleton cùng kích thước lưới (không nhảy bố cục); ngày không có Sự kiện hiện "Chưa có sự kiện" + nút Thêm; tắt hết chip thì lưới trống kèm câu nhắc bật chip; `?view=`/`?types=`/`?date=` hỏng thì về mặc định, không lỗi trang |
| 4 | Chế độ sáng tối | Sáng và tối? | Mặc định đề xuất: token card-* và ink-*, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: qua `vi.ts` (Tháng, Tuần, Tháng trước/sau, Tuần trước/sau, Loại mục lịch, Sự kiện, T2..CN, "+n nữa", "n sự kiện", câu nhắc bật chip) |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng; icon Lucide có sẵn |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (parse URL, lưới tháng đầu/cuối năm, năm nhuận, biên 2000/2100, tháng bắt đầu Chủ nhật hoặc Thứ Hai, nhóm theo ngày, dịch ngày); DB (khoảng chồng, ngoài khoảng, xóa mềm, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: `/calendar` đọc searchParams nên bọc Suspense; `addDays` kẹp biên nên lưới dùng số học riêng không kẹp và đánh dấu ô ngoài biên; Sự kiện lặp (Story 2.7) và Mục lịch nguồn khác chưa có; số Sự kiện rất lớn trong một tháng chưa phân trang (chỉ mục (user_id, start_date) hỗ trợ) |
| 5 | Duyệt thiết kế | Mockup Lịch tháng và tuần đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) Không đổi schema DB, không migration: dùng bảng `events` của feat-0023; chỉ thêm truy vấn theo khoảng. (2) URL là trạng thái duy nhất: `?view=month|week` (mặc định month), `?date=yyyy-MM-dd` (ngày đang chọn, mặc định hôm nay, kẹp 2000-01-01..2100-12-31 như `parseCalendarDate`), `?types=` (vắng = bật mọi loại; `none` = tắt hết; danh sách khóa cách nhau dấu phẩy; khóa lạ bị bỏ qua; giá trị hỏng về mặc định). Hàm thuần `parseCalendarView(searchParams, today)` trả `{ view, date, types }`; không lỗi trang. (3) Phạm vi hiển thị suy từ `date` và `view`: tháng = 6 hàng × 7 cột bắt đầu từ Thứ Hai của tuần chứa ngày 1 (đủ 42 ô); tuần = 7 ô từ Thứ Hai của tuần chứa `date`. `addDays` kẹp biên nên lưới dùng số học UTC riêng không kẹp và đánh dấu `inRange=false` cho ô ngoài 2000-01-01..2100-12-31 (ô đó không chạm được, không truy vấn). (4) Truy vấn `listEventsInRange(userId, from, to)`: `ownedBy`, `deleted_at IS NULL`, chồng khoảng `start_date <= to AND end_date >= from` (có chỉ mục (user_id, start_date)); một truy vấn cho cả lưới. `groupEventsByDate(events, from, to)` (hàm thuần) chia từng Sự kiện vào mọi ngày trong giao của khoảng Sự kiện và khoảng lưới, mỗi ngày sắp bằng `sortEvents(items, ngày)`; danh sách ngày đang chọn lấy từ nhóm này nên không truy vấn lần hai. (5) Chuyển kỳ: `shiftCalendarDate(date, view, dir)` — tháng: cộng/trừ 1 tháng, giữ số ngày nhưng kẹp về ngày cuối tháng (31/1 → 28 hoặc 29/2); tuần: ±7 ngày; trả `null` nếu ra ngoài 2000-01-01..2100-12-31 (nút ‹ › vô hiệu hóa, `aria-disabled`). "Hôm nay" bỏ `date` khỏi URL, giữ `view` và `types`. (6) Chip lọc: khóa lấy từ `CalendarItemSource`; hiện chỉ có `calendar` (nhãn "Sự kiện"); `CALENDAR_TYPE_CHIPS` là bảng khóa + nhãn i18n để nguồn mới thêm một dòng. Tắt loại `calendar` thì bỏ truy vấn Sự kiện (không đọc DB) và lưới trống kèm câu nhắc bật chip. Lựa chọn lọc đi theo URL khi chuyển tháng/tuần/ngày. (7) Giao diện: điện thoại ô ngày hiện tối đa 3 chấm màu + "+n"; desktop (≥ 768px) hiện tối đa 3 nhãn có viền màu + "+n nữa"; chế độ tuần desktop 7 cột hiện đủ nhãn; điện thoại dải 7 ô chấm màu rồi danh sách ngày chọn. Cả hai bản nằm cùng DOM, đổi bằng lớp responsive; nhãn và chấm `aria-hidden`, tên ô là `aria-label` "Thứ Ba, 24 tháng 11, 2026, 2 sự kiện". Hôm nay: vòng tròn accent + `aria-current="date"`; ngày chọn: viền accent + `aria-selected`; ô ngoài tháng mờ. Không nhảy bố cục: luôn 6 hàng, skeleton cùng kích thước, thanh công cụ chiều cao cố định. (8) Bàn phím: `role="grid"`, một ô tabbable (roving tabindex); mũi tên ±1/±7 ngày; Home/End đầu/cuối tuần; PageUp/PageDown dịch tháng (tuần ở chế độ tuần); ra ngoài khoảng đang hiện thì điều hướng URL tới ngày đó rồi giữ focus; Enter kích hoạt Link của ô (chọn ngày). (9) Ngoài phạm vi: Sự kiện lặp (Story 2.7), Mục lịch của Tài chính/Học tập/Thực đơn (FR-11, các Epic sau), kéo thả sửa Sự kiện, xem ngày/năm, đồng bộ lịch ngoài.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-8 (planned), feat:FR-12 (planned), route:/calendar (active) | lưới lịch tháng/tuần, nút Hôm nay, chip lọc theo loại giữ trên URL | giống: đúng mục đã lên kế hoạch; khác: /calendar mới có danh sách ngày | cao | Mở rộng | hiện thực mục planned trên nền Story 2.5 | Chỉ Sự kiện (Recommended) |
| cmp:CalendarDayNav (active, src/features/calendar/components/CalendarDayNav.tsx) | thanh ‹ Hôm nay › của lưới | giống: ‹ Hôm nay ›, biên 2000..2100; khác: đổi tháng/tuần thay vì ngày, thêm Tháng/Tuần | cao | Tạo mới | tạo CalendarToolbar thay thế; gỡ CalendarDayNav vì không còn nơi dùng | ?view=month hoặc week và date=, tuần từ Thứ Hai |
| cmp:EventList (active) | danh sách Sự kiện của ngày đang chọn dưới lưới | giống: danh sách, rỗng, sheet; khác: bỏ tiêu đề trang và thanh ngày | cao | Mở rộng | giữ hàng, menu, trạng thái rỗng; tiêu đề và thanh công cụ chuyển sang trang/CalendarToolbar | Giữ dưới lưới (Recommended) |
| fn:listEventsByDate (active) | đọc Sự kiện cho cả lưới | giống: cùng quy tắc ownedBy/xóa mềm; khác: một ngày so với một khoảng | cao | Mở rộng | thay bằng listEventsInRange(userId, from, to); ngày chọn lấy từ nhóm theo ngày; gỡ listEventsByDate, chuyển test sang hàm mới | Lưới tháng/tuần |
| const:EVENT_COLORS, fn:sortEvents, fn:describeEventDay, fn:parseCalendarDate, cmp:EventSheet, cmp:EventRowMenu, cmp:QuickAddSheet (active) | màu, thứ tự, dòng phụ, parse ngày, sheet, menu, thêm nhanh | giống hoàn toàn | cao | Tái sử dụng | không đổi API; QuickAddSheet vẫn lấy ngày mặc định từ ?date= qua parseCalendarDate | Giữ dưới lưới (Recommended) |
| cmp:Chip, cmp:ChipRow, cmp:EmptyState, cmp:Skeleton (active), cmp:TodoFilterChips (active) | chip loại, rỗng, tải | giống: mẫu chip đẩy URL; khác: TodoFilterChips gắn /todo và bộ lọc Việc | trung bình | Tái sử dụng | tái dùng Chip, ChipRow, EmptyState, Skeleton không đổi API; không sửa TodoFilterChips; CalendarTypeChips (mới) theo cùng mẫu | Tham số URL ?types= (Recommended) |
| fn:addDays, fn:startOfWeek, fn:startOfMonth, fn:isoWeekday, fn:formatLongDate (active, src/lib/dates.ts) | tính lưới và tiêu đề | giống: dùng lại; khác: cần cộng tháng và định dạng tháng/tuần | cao | Mở rộng | dùng lại các hàm đã có, thêm addMonths, formatMonthYear, formatWeekRange vào dates.ts đúng vị trí chuẩn AD-4 | tuần từ Thứ Hai |
| type:CalendarItem, type:CalendarItemSource (active, src/lib/aggregate-types.ts), fn:listCalendarItems@* (planned) | khóa loại Mục lịch cho chip, chỗ cắm nguồn khác | giống: nguồn `calendar` là Sự kiện; khác: Story này chưa gọi nguồn khác | trung bình | Tái sử dụng | khóa chip lấy từ CalendarItemSource; không gọi listCalendarItems khi các feature nguồn chưa có | Chỉ Sự kiện (Recommended) |
| Không có: lưới tháng/tuần, CalendarGrid, parseCalendarView, buildMonthGrid, buildWeekDays, groupEventsByDate, shiftCalendarDate, listEventsInRange, CalendarToolbar, CalendarTypeChips | const/fn/type/cmp mới của lưới | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Lưới tháng/tuần |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: lưới lịch tháng/tuần trên `/calendar` (FR-8, FR-12); không đổi schema DB, không migration. Vị trí theo docs/project-state/locations.md.
1. `src/lib/dates.ts` (AD-4): thêm `addMonths(date, n)` (kẹp ngày cuối tháng, trả chuỗi `yyyy-MM-dd`, không kẹp biên), `formatMonthYear(date)` ("Tháng 11, 2026"), `formatWeekRange(date)` ("23 – 29 tháng 11, 2026" và dạng qua tháng/năm), có Vitest.
2. `src/features/calendar/schema.ts`: `type CalendarView = "month" | "week"`, `CALENDAR_TYPE_CHIPS` (bảng khóa `CalendarItemSource` + khóa i18n; hiện chỉ `calendar`), `parseCalendarView(searchParams, today)` bằng Zod (view/date/types như analysis; không ném lỗi). Giữ nguyên `parseCalendarDate`.
3. `src/features/calendar/logic.ts` (thuần, AD-6): `buildMonthGrid(date)` (42 ô `{ date, inMonth, inRange }`, số học UTC không kẹp), `buildWeekDays(date)` (7 ô), `groupEventsByDate(events, from, to)` (Record ngày → mảng đã `sortEvents`), `shiftCalendarDate(date, view, dir)` (hoặc `null` ngoài biên).
4. `src/features/calendar/queries.ts`: thay `listEventsByDate` bằng `listEventsInRange(userId, from, to)` (`ownedBy`, `deleted_at IS NULL`, `start_date <= to AND end_date >= from`, chuẩn hóa như hiện có); cập nhật `tests/db/calendar.test.ts` sang hàm mới.
5. Giao diện (`src/features/calendar/components/`): `CalendarToolbar` (‹ Hôm nay › là Link 44px, chip Tháng/Tuần là Link; vô hiệu ở biên), `CalendarTypeChips` (Chip trong ChipRow `role="group"` có nhãn, đẩy `?types=` bằng router như TodoFilterChips), `CalendarGrid` (client; `role="grid"`, ô là `Link ?date=` không cuộn; roving tabindex và phím như analysis (8); chấm màu/nhãn theo breakpoint); sửa `EventList` (bỏ tiêu đề trang và `CalendarDayNav`, giữ danh sách, trạng thái rỗng, sheet, nhận tiêu đề ngày chọn); gỡ `CalendarDayNav.tsx`.
6. `src/app/(site)/calendar/page.tsx`: đọc `searchParams` bằng `parseCalendarView` (Suspense + skeleton cùng kích thước lưới); ghép tiêu đề + `CalendarToolbar` + `CalendarTypeChips` + `CalendarGrid` + `EventList` của ngày chọn; một truy vấn `listEventsInRange` (bỏ qua nếu tắt loại `calendar`). `QuickAddSheet` không đổi (vẫn lấy ngày mặc định qua `parseCalendarDate` từ `?date=`).
7. `src/lib/i18n/vi.ts`: khóa Tháng/Tuần, Tháng/Tuần trước–sau, nhãn nhóm chip, tên loại "Sự kiện", T2…CN, "+n nữa", "n sự kiện", câu nhắc bật chip, ghi chú trợ năng của lưới; không chuỗi cứng; màu bằng token `card-*`.
8. Kiểm thử: `tests/unit/calendar.test.ts` (parseCalendarView, buildMonthGrid đầu/cuối năm, năm nhuận, tháng bắt đầu Thứ Hai/Chủ nhật, ô ngoài 2000/2100, buildWeekDays, groupEventsByDate nhiều ngày và thứ tự, shiftCalendarDate cuối tháng và biên), `tests/unit/dates.test.ts` (addMonths, formatMonthYear, formatWeekRange), `tests/db/calendar.test.ts` (khoảng chồng đầu/cuối/ngoài, xóa mềm, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 2.6 ghi đã làm và phần Mục lịch nguồn khác chờ Epic sau; registry.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0024/](design/feat-0024/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0024/ui-ux-pro-max.md](design/feat-0024/ui-ux-pro-max.md)
- Mã duyệt: `012b807c` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0024/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 012b807c — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 012b807c» (2026-11-24 16:26)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho /calendar, khi mở không tham số, thì hiện lưới tháng của tháng hiện tại (6 hàng × 7 cột, tuần từ Thứ Hai), tiêu đề "Tháng 11, 2026", ngày hôm nay có vòng tròn accent và `aria-current="date"`, ngày đang chọn (mặc định hôm nay) có viền accent, và danh sách Sự kiện của ngày chọn dưới lưới; khi tải hiện skeleton cùng kích thước, không nhảy bố cục.
- Cho thanh công cụ, khi bấm ‹ / › thì chuyển tháng (hoặc tuần ở chế độ tuần) bằng Link, tháng có ngày thiếu thì kẹp ngày cuối tháng (31/1 sang 28 hoặc 29/2); khi bấm Hôm nay thì về hôm nay giữ chế độ và chip lọc; ở biên 2000-01-01 và 2100-12-31 thì nút tương ứng vô hiệu hóa (`aria-disabled`).
- Cho chip Tháng/Tuần, khi chọn Tuần thì hiện 7 ngày của tuần chứa ngày chọn (Thứ Hai đến Chủ nhật), tiêu đề dạng "23 – 29 tháng 11, 2026"; URL là `?view=week&date=`, tải lại vẫn giữ.
- Cho điện thoại, khi nhìn một ô ngày có Sự kiện thì hiện tối đa 3 chấm màu + "+n", chạm ô thì chọn ngày (Link `?date=`, không cuộn lên đầu) và danh sách ngày đó hiện bên dưới; cho desktop (≥ 768px) thì ô tháng hiện tối đa 3 nhãn có viền màu + "+n nữa", chế độ tuần 7 cột hiện đủ nhãn.
- Cho ô ngày của tháng trước/sau lấp lưới, thì hiện mờ, vẫn hiện Sự kiện của ngày đó, chạm thì chọn ngày và chuyển sang tháng của ngày đó; ô ngoài 2000-01-01..2100-12-31 không chạm được và không có dữ liệu.
- Cho Sự kiện nhiều ngày, khi xem lưới, thì xuất hiện ở mọi ô trong khoảng (nhãn/chấm riêng mỗi ô) và danh sách ngày chọn hiện "Ngày k/n" như feat-0023.
- Cho chip lọc "Sự kiện" (`role="group"`, nút + `aria-pressed`), khi bật/tắt hoặc chuyển tháng/tuần/ngày, thì lưới và danh sách hiển thị đúng và lựa chọn nằm trên URL `?types=` (vắng = bật hết; `none` = tắt hết); tắt hết thì lưới không còn dấu Sự kiện, không đọc DB Sự kiện, hiện câu nhắc bật lại; khóa lạ hoặc giá trị hỏng về mặc định, không lỗi trang.
- Cho lưới, khi dùng bàn phím, thì có đúng một ô tabbable (roving tabindex), mũi tên di chuyển ±1 ngày hoặc ±7 ngày, Home/End về đầu/cuối tuần, PageUp/PageDown đổi tháng (tuần ở chế độ tuần), Enter chọn ngày, khung focus rõ 2px; ra ngoài khoảng đang hiện thì điều hướng tới ngày đó và giữ focus.
- Cho QuickAddSheet và nút Thêm sự kiện, khi mở từ /calendar, thì ngày mặc định là ngày đang chọn (`?date=`); lưu xong lưới và danh sách làm mới; sửa/xóa/Hoàn tác của feat-0023 vẫn hoạt động.
- Cho hai người dùng A và B, khi A xem lưới, thì không thấy Sự kiện của B hoặc Sự kiện đã xóa mềm (pnpm test:db); Sự kiện bắt đầu trước hoặc kết thúc sau khoảng lưới vẫn hiện ở các ngày trong khoảng.
- Cho trợ năng và giao diện, thì mỗi ô có `aria-label` "Thứ …, ngày tháng năm, n sự kiện", chấm/nhãn `aria-hidden`, vùng chạm 44px (nút, chip, ô điện thoại), thông tin không chỉ dựa vào màu (tên màu ở danh sách ngày), tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex.

## 9. Checklist
- [x] dates.ts: addMonths, formatMonthYear, formatWeekRange (AD-4) + Vitest
- [x] calendar/schema.ts: CalendarView, CALENDAR_TYPE_CHIPS, parseCalendarView (Zod, không ném lỗi) + unit test
- [x] calendar/logic.ts: buildMonthGrid, buildWeekDays, groupEventsByDate, shiftCalendarDate (thuần, AD-6) + unit test biên
- [x] calendar/queries.ts: listEventsInRange (ownedBy, chưa xóa mềm, khoảng chồng); gỡ listEventsByDate, chuyển test
- [x] CalendarToolbar, CalendarTypeChips, CalendarGrid (role=grid, roving tabindex, phím), sửa EventList, gỡ CalendarDayNav
- [x] /calendar page: Suspense + skeleton cùng kích thước, ghép lưới và danh sách ngày, bỏ truy vấn khi tắt loại
- [x] Chuỗi vi.ts cho lưới/chip/phím; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: khoảng chồng đầu/cuối/ngoài, xóa mềm, cách ly A/B
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, bàn phím, chữ 200%, không nhảy bố cục khi đổi tháng/tuần
- [x] epics.md Story 2.6: ghi đã làm; registry: FR-8, FR-12 planned→active, gỡ CalendarDayNav và listEventsByDate, mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-8 (planned→active)
~ feat:FR-12 (planned→active)
~ route:/calendar
~ cmp:EventList
- cmp:CalendarDayNav
- fn:listEventsByDate
+ type:CalendarView
+ const:CALENDAR_TYPE_CHIPS
+ fn:parseCalendarView
+ fn:buildMonthGrid
+ fn:buildWeekDays
+ fn:groupEventsByDate
+ fn:shiftCalendarDate
+ fn:listEventsInRange
+ fn:addMonths
+ fn:formatMonthYear
+ fn:formatWeekRange
+ cmp:CalendarToolbar
+ cmp:CalendarTypeChips
+ cmp:CalendarGrid

## 11. Nhật ký task
- 2026-11-24 16:26 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 16:28 · started · ready → in-progress
- 2026-11-24 16:41 · review · in-progress → review
- 2026-11-24 16:42 · done · Hiện thực Lịch tháng và tuần (Story 2.6, FR-8, FR-12): lưới tháng 6×7 và tuần 7 ngày trên /calendar, thanh công cụ ‹ Hôm nay › + Tháng/Tuần, chip lọc theo loại Mục lịch giữ trên URL (?view=&date=&types=), chấm màu trên điện thoại, nhãn trên desktop và điều hướng bàn phím.

## 12. Kết quả và Report
Đã hoàn thành `feat-0024` (Story 2.6 — Lịch tháng và tuần: lưới ngày, chip lọc theo loại, điều hướng bàn phím, FR-8, FR-12):
- **Hàm thuần ngày tháng & Lưới lịch (AD-4, AD-6):**
  - Thêm `addMonths(date, n)` (tự kẹp về ngày cuối tháng khi tháng đích ngắn hơn, ví dụ `31/01 → 28/02` hoặc `29/02`), `formatMonthYear(date)` (`"Tháng 11, 2026"`), `formatWeekRange(date)` (`"23 – 29 tháng 11, 2026"` và dạng qua tháng/năm) trong `src/lib/dates.ts` kèm unit test trong `tests/unit/dates.test.ts`.
  - Mở rộng `src/features/calendar/schema.ts`: `type CalendarView = "month" | "week"`, `CALENDAR_TYPE_CHIPS` (bảng khóa `CalendarItemSource` + nhãn i18n, hiện có `calendar`), và `parseCalendarView(searchParams, today)` chuẩn hóa `?view=&date=&types=` bằng Zod (mặc định `month`, `types=none` tắt hết, khóa lạ/giá trị hỏng rơi về mặc định không lỗi trang).
  - Mở rộng `src/features/calendar/logic.ts`: `buildMonthGrid(date)` (luôn 42 ô `6×7` bắt đầu từ Thứ Hai đầu tuần chứa ngày 1, số học UTC không kẹp biên và đánh dấu `inRange`), `buildWeekDays(date)` (7 ô Thứ Hai → Chủ nhật), `groupEventsByDate(events, from, to)` (phân bổ Sự kiện một hoặc nhiều ngày vào từng ngày trong khoảng và sắp bằng `sortEvents`), `shiftCalendarDate(date, view, dir)` (dịch ±1 tháng hoặc ±7 ngày, trả `null` ngoài `2000..2100`).
  - Viết unit test đầy đủ trong `tests/unit/calendar.test.ts` (10 nhóm test).
- **Truy vấn theo khoảng & Cách ly người dùng (AD-1):**
  - Thay `listEventsByDate` bằng `listEventsInRange(userId, from, to)` trong `src/features/calendar/queries.ts` (`ownedBy(events, userId)`, `deleted_at IS NULL`, `start_date <= to AND end_date >= from`): một truy vấn duy nhất cho cả lưới tháng/tuần và danh sách ngày đang chọn; khi tắt loại `calendar` (`?types=none`) thì bỏ truy vấn DB.
  - Cập nhật và chạy `pnpm test:db` (`tests/db/calendar.test.ts` — 4 nhóm test, tổng 4 files 36 tests pass) kiểm tra khoảng chồng đầu/cuối/ngoài, xóa mềm + Hoàn tác và cách ly giữa hai người dùng A và B.
- **Giao diện, Điều hướng bàn phím & Bằng chứng (`design/feat-0024/screens/`):**
  - Tạo `CalendarToolbar.tsx` (cụm `‹ Hôm nay ›` chuyển tháng/tuần và cặp chip `Tháng` / `Tuần` bằng `Link` cao `44px`, vô hiệu hóa ở biên `2000..2100`), `CalendarTypeChips.tsx` (`Chip` trong `ChipRow` `role="group"`, `aria-pressed`, đẩy `?types=` lên URL), `CalendarGrid.tsx` (`role="grid"`, roving tabindex đúng 1 ô `tabIndex={0}`, phím `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`/`PageUp`/`PageDown`/`Enter`, trên điện thoại hiện tối đa 3 chấm màu + `"+n"`, trên desktop hiện nhãn chữ có viền màu + `"+n nữa"`, chế độ tuần desktop 7 cột cao hiện đủ nhãn).
  - Cập nhật `EventList.tsx` (đặt dưới lưới, hiển thị danh sách ngày đang chọn hoặc câu nhắc `"Đang ẩn mọi loại mục. Bật chip Sự kiện để xem."` khi tắt hết chip), gỡ `CalendarDayNav.tsx`, cập nhật `src/app/(site)/calendar/page.tsx` (bọc `Suspense` + `CalendarPageSkeleton` 42 ô cùng kích thước) và `src/lib/i18n/vi.ts`.
  - Đã kiểm chứng trên trình duyệt và lưu 12 ảnh chụp thật ở `390px`, `768px`, `1280px` (Light & Dark) vào `design/feat-0024/screens/`.
- **Cập nhật kế hoạch & Registry:**
  - Cập nhật `_bmad-output/planning-artifacts/epics.md` (Story 2.6) và registry (`feat:FR-8`, `feat:FR-12` planned→active, `- cmp:CalendarDayNav`, `- fn:listEventsByDate`, `~ route:/calendar`, `~ cmp:EventList`, và 14 mục mới).
  - `vitest run` (12 files, 75 tests pass), `test:db` (4 files, 36 tests pass), `eslint`, `tsc --noEmit`, `next build`, `registry.py check`, `validate.py` đều đạt 100%.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát hàm thuần buildMonthGrid/buildWeekDays/groupEventsByDate/shiftCalendarDate/parseCalendarView, truy vấn listEventsInRange cách ly theo user_id (AD-1), trợ năng role=grid + roving tabindex + phím mũi tên/Home/End/PageUp/PageDown và 12 ảnh chụp 390/768/1280 sáng/tối; không có lỗi tồn đọng.

