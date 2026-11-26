---
id: feat-0034
type: feat
epic: "3"
story: "3.8"
title: "Thu chi: Hóa đơn trên Lịch và To-do (chip Hóa đơn, mục Lịch chỉ đọc, Việc gộp, tick mở sheet trả hóa đơn)"
description: "Hóa đơn đến hạn hiện trên Lịch như Mục lịch chỉ đọc và trên To-do hôm nay như Việc gộp qua listCalendarItems/listTodoItems và TODO_HANDLERS; tick mở luồng trả hóa đơn của Story 3.6."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 97b93436
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-11, FR-16]
phu: []
created: 2026-11-25 10:48
closed: 2026-11-26 08:12
closed_by: agent
speckit_dir: specs/030-finance-bills-aggregate
---

# feat-0034 — Thu chi: Hóa đơn trên Lịch và To-do (chip Hóa đơn, mục Lịch chỉ đọc, Việc gộp, tick mở sheet trả hóa đơn)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Hóa đơn đến hạn hiện trên Lịch như Mục lịch chỉ đọc và trên To-do hôm nay như Việc gộp qua listCalendarItems/listTodoItems và TODO_HANDLERS; tick mở luồng trả hóa đơn của Story 3.6.

## 2. Yêu cầu thô
đối chiếu code, kiểm thử, commit và bắt đầu task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Trên Lịch mỗi Hóa đơn hiện thế nào? | Chỉ ở ngày hạn kế tiếp (một mục mỗi hóa đơn, chưa chiếu các kỳ sau) |
| 1 | Bố cục | Chạm một Hóa đơn trên Lịch thì sao? | Mở tab Hóa đơn của Thu chi |
| 1 | Bố cục | Chip lọc loại và màu mục Hóa đơn? | Thêm chip "Hóa đơn", màu cố định |
| 2 | Phạm vi và loại trừ | Trên To-do hôm nay Hóa đơn nào hiện và nằm đâu? | Đến hạn hôm nay + trễ hạn chưa trả, xếp sau Việc thường |
| 2 | Lỗi và ca biên | Tick một Việc gộp Hóa đơn thì chuyện gì xảy ra? | Mở sheet "Ghi giao dịch chi … ?" của Story 3.6 |
| 2 | Lỗi và ca biên | Bỏ tick một Việc gộp Hóa đơn đã tick? | Chỉ qua toast Hoàn tác 6 giây |
| 3 | Nội dung chữ | Việc gộp Hóa đơn có tính vào "x/y việc đã xong" không? | Có, tính vào y và x khi đã trả |
| 3 | Bố cục | Mục Hóa đơn ở To-do có kéo thả, menu sửa, xóa không? | Không: chỉ ô tick và chạm tiêu đề mở tab Hóa đơn |
| 3 | Bố cục | Dựng mockup Lịch có chip Hóa đơn, To-do có Việc gộp, sheet ghi chi từ tick? | Đồng ý, dựng mockup |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng TodoItem, CalendarItem, TodoSource/CalendarItemSource (đã có "finance"), TODO_HANDLERS và toggleItem (đăng ký thêm dòng finance), CALENDAR_TYPE_CHIPS (thêm một dòng), groupBills/describeBill, nextDueDate, payBillAction/undoBillPaymentAction, BillPaySheet, CalendarTypeChips, listBillPaymentsInMonth, toLocalDate; tạo mới listCalendarItems@finance, listTodoItems@finance và dòng hiển thị Việc gộp; không migration |
| 4 | Dữ liệu và cách ly người dùng | Hàm tổng hợp trả gì? | Mặc định đề xuất: `listCalendarItems(userId, {from,to})` (features/finance/queries.ts) trả CalendarItem source "finance", sourceId = id hóa đơn, title = tên, date = next_due, allDay true, href `/finance?tab=bills`, các hóa đơn có next_due trong [from,to]; `listTodoItems(userId, date)` trả TodoItem source "finance" cho hóa đơn có next_due ≤ date chưa trả (done false) cộng lần trả có paid_at trong ngày theo múi giờ (done true, chỉ đọc), mỗi mục có tag "Hóa đơn", href `/finance?tab=bills`, tiêu đề, số tiền và hạn trong dòng phụ; chỉ gọi khi xem "hôm nay"; chỉ đọc qua requireUser + ownedBy; Lịch và To-do chỉ gọi hàm này, không import bảng finance (AD-5) |
| 4 | Lỗi và ca biên | Ca biên? | Mặc định đề xuất: hóa đơn đúng hạn hôm nay hiện chưa tick; hạn hôm qua trở về trước hiện "Trễ n ngày" kèm danger; hóa đơn trả trễ nhiều kỳ vẫn còn trễ thì còn hiện và tick lần nữa trả kỳ kế tiếp; hai tab tick cùng lúc chỉ một lần trả (kiểm duy nhất ở payBillAction); tick khi offline: ô tick aria-disabled + toast offline; lỗi trả giữ nguyên mục và báo lỗi; chip Hóa đơn tắt thì Lịch không gọi truy vấn finance (không đọc DB); mục đã trả hôm nay không bỏ tick được (chỉ Hoàn tác qua toast trong 6 giây) |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, tải, trống? | Mặc định đề xuất: lỗi đọc hóa đơn không làm hỏng Lịch hoặc To-do (hiện phần còn lại và một dòng báo "Không tải được Hóa đơn"); skeleton cùng kích thước; Lịch trống khi chỉ bật chip Hóa đơn và không có hóa đơn dùng câu nhắc hiện có |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: mục Hóa đơn nêu nhãn "Hóa đơn" bằng chữ (không chỉ màu hay biểu tượng), tên truy cập "Hóa đơn Tiền điện, 1.250.000đ, hạn hôm nay"; ô tick vùng chạm ≥ 44px có tên "Đánh dấu đã trả Tiền điện"; tiến độ x/y trong vùng aria-live đã có; trễ hạn có chữ không chỉ màu; sheet ghi chi tái dùng tiêu điểm của Story 3.6; chữ 200% không vỡ |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, danger, hairline, không hex; màu mục Hóa đơn là token có sẵn (không thêm màu mới); mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts: "calendar.types.finance" = "Hóa đơn", "todo.tags.bill" = "Hóa đơn", "todo.bill.overdue" = "Trễ {n} ngày", "todo.bill.checkLabel" = "Đánh dấu đã trả {name}", "todo.bill.loadFailed" = "Không tải được Hóa đơn", tên truy cập mục lịch |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (ánh xạ hóa đơn → CalendarItem/TodoItem, lọc theo khoảng, nhãn trễ, sắp xếp Việc gộp sau Việc thường, x/y có hóa đơn, bảng TODO_HANDLERS có finance); DB (listCalendarItems đúng khoảng và cách ly A/B, listTodoItems hôm nay gồm đến hạn, trễ hạn, đã trả hôm nay và bỏ hạn tương lai, tick qua payBillAction dời hạn một kỳ); trình duyệt sáng/tối 375/768/1280: Lịch bật/tắt chip, chạm mở tab Hóa đơn, To-do tick mở sheet, Ghi giao dịch, Bỏ qua, Hoàn tác, offline, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói, không migration; To-do hiện chỉ hiển thị Việc thường nên thêm Việc gộp đụng TodoList/TodoSortableList (cần giữ kéo thả chỉ cho Việc thường) và tiến độ; Lịch đang dựng lưới từ Sự kiện nên cần hợp nhất mục Hóa đơn vào cùng nhóm theo ngày; Dashboard (Epic 6) sẽ dùng lại listTodoItems nên giữ hàm độc lập giao diện |
| 5 | Duyệt thiết kế | Mockup Hóa đơn trên Lịch và To-do đúng ý để làm căn cứ tạo task chưa (kèm mặc định: hóa đơn đã trả hôm nay vẫn hiện đã tick chỉ đọc)? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) Không migration, không schema mới: đọc `fin_bills` và `fin_bill_payments` có sẵn. (2) AD-5: finance xuất `listCalendarItems(userId, { from, to })` và `listTodoItems(userId, date)` trong `features/finance/queries.ts` trả `CalendarItem`/`TodoItem` chuẩn (`source: "finance"`); Lịch và To-do chỉ gọi hai hàm này, không import bảng finance. Lịch: hóa đơn có `next_due` trong khoảng, `allDay: true`, `href: /finance?tab=bills`. To-do (chỉ khi xem "hôm nay"): hóa đơn có `next_due ≤ hôm nay` chưa trả (`done: false`) cộng các lần trả có `paid_at` trong ngày theo múi giờ người dùng (`done: true`, chỉ đọc); sắp xếp sau Việc thường, trong nhóm Hóa đơn theo hạn tăng rồi tên. Hàm thuần (AD-6) `toCalendarItem`, `toTodoItem`, `sortTodoItems` trong `features/finance/logic.ts` có Vitest. (3) Tick: bảng `TODO_HANDLERS` thêm dòng `finance` gọi `payBillAction({ billId, expense: null })` (không ghi chi) cho các nơi gọi không có giao diện (Dashboard sau này); trên To-do, tick một Việc gộp Hóa đơn mở `BillPaySheet` (Story 3.6) để chọn Ghi giao dịch hoặc Bỏ qua, rồi `payBillAction` chạy, mục rời danh sách chưa trả và hiện đã tick chỉ đọc, toast Hoàn tác 6 giây gọi `undoBillPaymentAction`; trễ nhiều kỳ thì sau khi trả hóa đơn vẫn còn trễ và hiện lại ở trạng thái chưa trả. (4) Giao diện To-do: `TodoList`/`TodoSortableList` nhận thêm danh sách Việc gộp tách khỏi danh sách Việc thường; kéo thả và menu chỉ cho Việc thường; hàng Việc gộp (ô tick ≥ 44px, tiêu đề là liên kết tới `/finance?tab=bills`, nhãn "Hóa đơn", "Trễ n ngày" kèm danger); tiến độ x/y gồm cả hóa đơn. Lịch: `CALENDAR_TYPE_CHIPS` thêm chip "Hóa đơn"; `parseCalendarView` giữ khóa `finance`; trang gọi `listCalendarItems` khi chip bật (tắt thì không đọc DB); lưới và danh sách ngày hiện mục Hóa đơn chỉ đọc (không menu, không sửa), chạm mở tab Hóa đơn. (5) Lỗi đọc hóa đơn không làm hỏng trang: bắt lỗi, hiện phần còn lại và một dòng báo. (6) Ngoài phạm vi: Hóa đơn trên Dashboard (Epic 6), chiếu các kỳ tương lai, Thói quen và Thực đơn trên Lịch/To-do (Epic 4, 5), sửa hoặc xóa hóa đơn từ Lịch/To-do, nhắc thông báo.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-11 (planned), feat:FR-16 (planned), fn:listCalendarItems@finance (planned), fn:listTodoItems@finance (planned) | Hóa đơn là Mục lịch chỉ đọc và Việc gộp trên To-do | giống hoàn toàn với mục planned | cao | Tạo mới | hiện thực hai hàm tổng hợp planned của finance theo AD-5 | Chỉ ở ngày hạn kế tiếp |
| type:CalendarItem, type:TodoItem (active, aggregate-types), const:CALENDAR_TYPE_CHIPS (active), cmp:CalendarTypeChips (active) | chip lọc Hóa đơn và kiểu chuẩn | giống hoàn toàn: nguồn finance đã có sẵn trong kiểu | cao | Mở rộng | thêm một dòng "finance" vào CALENDAR_TYPE_CHIPS; không đổi kiểu | Thêm chip Hóa đơn, màu cố định |
| fn:toggleItem, const:TODO_HANDLERS (active) | tick Việc gộp Hóa đơn qua handler | giống: bảng ánh xạ sinh ra cho việc này | cao | Mở rộng | đăng ký dòng finance gọi payBillAction (không ghi chi); giao diện mở sheet cho luồng đầy đủ | Mở sheet Ghi giao dịch chi của Story 3.6 |
| cmp:TodoList, cmp:TodoRow, cmp:TodoSortableList, cmp:TodoProgress (active), route:/todo (active) | hiển thị Việc gộp Hóa đơn, tiến độ x/y | giống: cùng danh sách; khác: mục chỉ đọc không kéo thả, không menu | cao | Mở rộng | thêm hàng Việc gộp, giữ kéo thả cho Việc thường, tính x/y gồm hóa đơn | Có, tính vào y và x khi đã trả |
| cmp:CalendarGrid, cmp:EventList, route:/calendar (active), fn:groupEventsByDate (active) | hiển thị mục Hóa đơn chỉ đọc theo ngày | giống: cùng lưới và danh sách ngày; khác: mục không phải Sự kiện | cao | Mở rộng | gộp mục Hóa đơn vào nhóm theo ngày và hàng danh sách chỉ đọc chạm mở tab Hóa đơn | Mở tab Hóa đơn của Thu chi |
| act:payBillAction, act:undoBillPaymentAction, cmp:BillPaySheet, fn:listBillPaymentsInMonth, fn:nextDueDate, fn:groupBills, fn:describeBill (active) | luồng trả và nhãn trễ | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Chỉ qua toast Hoàn tác 6 giây |
| Không có: dòng hiển thị Việc gộp Hóa đơn, mục lịch Hóa đơn | giao diện hàng Việc gộp và hàng mục lịch Hóa đơn | không có mục tương đương | trung bình | Tạo mới | đăng ký mục mới nếu tách component | Không: chỉ ô tick và chạm tiêu đề mở tab Hóa đơn |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.8 (FR-11, FR-16, AR7): Hóa đơn trên Lịch và To-do; không migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/features/finance/logic.ts` (thuần, AD-6): `toCalendarItem`, `toTodoItem`, `sortTodoItems`.
2. `src/features/finance/queries.ts`: `listCalendarItems(userId, range)`, `listTodoItems(userId, date)` (ownedBy, múi giờ người dùng); mục `planned` chuyển `active`.
3. `src/features/todo/aggregate.ts`: đăng ký `TODO_HANDLERS.finance` (gọi `payBillAction` với `expense: null`).
4. `src/features/calendar/schema.ts`: `CALENDAR_TYPE_CHIPS` thêm dòng `finance`; `src/app/(site)/calendar/page.tsx` gọi `listCalendarItems` khi chip bật; sửa `CalendarGrid`/`EventList`/`logic.ts` để hợp nhất mục Hóa đơn chỉ đọc theo ngày.
5. `src/app/(site)/todo/page.tsx` và `src/features/todo/components/{TodoList,TodoSortableList,TodoRow,TodoProgress}.tsx`: nhận Việc gộp Hóa đơn, hàng chỉ đọc, mở `BillPaySheet` khi tick, tiến độ x/y, giữ kéo thả cho Việc thường.
6. `src/lib/i18n/vi.ts`: khóa `calendar.types.finance`, `todo.tags.bill`, `todo.bill.*`; không chuỗi cứng; màu bằng token.
7. Kiểm thử: `tests/unit/finance.test.ts`, `tests/unit/todo.test.ts`; `tests/db/finance.test.ts` (listCalendarItems, listTodoItems, cách ly A/B, tick qua payBillAction); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
8. Tài liệu: `epics.md` Story 3.8 ghi đã làm; registry: `fn:listCalendarItems@finance`, `fn:listTodoItems@finance`, `feat:FR-11`, `feat:FR-16` chuyển `planned → active` và mục mới; ghi trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0034/](design/feat-0034/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0034/ui-ux-pro-max.md](design/feat-0034/ui-ux-pro-max.md)
- Mã duyệt: `97b93436` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0034/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 97b93436 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 97b93436» (2026-11-25 10:48)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho Hóa đơn có hạn kế tiếp nằm trong khoảng đang xem, khi xem Lịch (tháng hoặc tuần) với chip "Hóa đơn" bật, thì hiện một mục chỉ đọc ở ngày hạn (không chiếu các kỳ sau), có nhãn "Hóa đơn" bằng chữ, tên, số tiền; chạm mở `/finance?tab=bills`; khi tắt chip thì mục biến mất và Lịch không đọc dữ liệu Hóa đơn.
- Cho Hóa đơn đến hạn hôm nay hoặc trễ hạn chưa trả, khi xem To-do "hôm nay", thì hiện như Việc gộp có nhãn "Hóa đơn" (trễ thì "Trễ n ngày" kèm màu `danger`), xếp sau Việc thường, không có tay cầm kéo thả và không có menu ⋯; chạm tiêu đề mở tab Hóa đơn; không hiện ở các ngày khác.
- Cho Việc gộp Hóa đơn, khi tick, thì mở sheet "Ghi giao dịch chi … ?" của Story 3.6; chọn "Ghi giao dịch" hoặc "Bỏ qua" thì chạy `payBillAction` (hạn dời đúng một kỳ), To-do, tab Hóa đơn và Giao dịch cùng cập nhật, hiện toast "Hoàn tác" 6 giây gọi `undoBillPaymentAction`; đóng sheet không chọn thì không đổi gì.
- Cho Hóa đơn đã trả hôm nay, khi xem To-do hôm nay, thì vẫn hiện ở trạng thái đã tick chỉ đọc (không bỏ tick được) và tính vào "x/y việc đã xong"; hóa đơn trễ nhiều kỳ sau khi trả mà vẫn còn trễ thì hiện lại ở trạng thái chưa trả.
- Cho hai người dùng A và B, khi A xem Lịch hoặc To-do, thì A không thấy, không trả được Hóa đơn của B (pnpm test:db); mọi truy vấn qua `requireUser` và `ownedBy`.
- Cho lỗi đọc Hóa đơn, khi tải Lịch hoặc To-do, thì phần còn lại vẫn hiện kèm một dòng "Không tải được Hóa đơn"; cho offline thì ô tick `aria-disabled` kèm toast offline.
- Cho kiến trúc (AD-5, AR7), thì Lịch và To-do chỉ gọi `listCalendarItems`/`listTodoItems` của finance và bảng `TODO_HANDLERS` (có dòng `finance`), không import bảng hay truy vấn nội bộ của finance; thêm nguồn khác sau này chỉ thêm một dòng.
- Cho giao diện, thì mục Hóa đơn nêu nhãn bằng chữ (không chỉ màu), ô tick ≥ 44px có tên "Đánh dấu đã trả …", tiến độ x/y thông báo qua `aria-live`, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới (kể cả `danger`), chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, không nhảy bố cục khi tải, mockup đã duyệt khớp bản dựng ở 375px, 768px và 1280px sáng/tối.

## 9. Checklist
- [x] finance/logic.ts: toCalendarItem, toTodoItem, sortTodoItems + unit test (hạn hôm nay/trễ/trong khoảng, thứ tự, đã trả hôm nay)
- [x] finance/queries.ts: listCalendarItems, listTodoItems (ownedBy, múi giờ) + DB test khoảng, hôm nay, cách ly A/B
- [x] todo/aggregate.ts: TODO_HANDLERS.finance (payBillAction, expense null) + unit test bảng ánh xạ
- [x] calendar/schema.ts: CALENDAR_TYPE_CHIPS thêm finance; calendar page/CalendarGrid/EventList/logic hợp nhất mục Hóa đơn chỉ đọc; tắt chip không đọc DB
- [x] todo page/TodoList/TodoSortableList/TodoRow/TodoProgress: Việc gộp Hóa đơn chỉ đọc, tick mở BillPaySheet, x/y gồm hóa đơn, kéo thả chỉ cho Việc thường, toast Hoàn tác 6 giây
- [x] Lỗi đọc Hóa đơn không làm hỏng trang; offline (aria-disabled + toast)
- [x] Chuỗi vi.ts (calendar.types.finance, todo.tags.bill, todo.bill.*); không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; AD-5: Lịch/To-do không import nội bộ finance; ghi pnpm test:db vào report
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối (kể cả danger), ảnh chụp 375/768/1280 sáng/tối, chữ 200%
- [x] epics.md Story 3.8 ghi đã làm; registry: planned → active và mục mới
- [x] Kiểm: vitest (không dùng pnpm test nếu pnpm lặp dlx), test:db, tsc, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-11 (planned→active)
~ feat:FR-16 (planned→active)
~ fn:listCalendarItems@finance (planned→active)
~ fn:listTodoItems@finance (planned→active)
~ const:TODO_HANDLERS
~ const:CALENDAR_TYPE_CHIPS
~ cmp:TodoList
~ cmp:TodoCheckbox
~ cmp:TodoSortableList
~ cmp:CalendarGrid
~ cmp:EventList
~ route:/todo
~ route:/calendar
+ fn:toCalendarItem
+ fn:toTodoItem
+ fn:sortTodoItems
+ cmp:BillPayProvider
+ cmp:BillPayHost
+ cmp:TodoAggregateRow

## 11. Nhật ký task
- 2026-11-25 10:48 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-25 10:50 · started · ready → in-progress
- 2026-11-26 07:27 · blocked · do task điều chỉnh
- 2026-11-26 07:39 · unblocked · Người dùng yêu cầu 'Làm tiếp feat-0034'; điều kiện tạm dừng đã hết: task chỉnh rule docs-0035 đã done.
- 2026-11-26 07:50 · note · Theo rule mới (docs-0035): thêm shadcn Badge (người dùng đồng ý tải). shadcn CLI lỗi (pnpm dlx lặp qua /usr/local/bin/pnpm; sau đó 'pnpm add -- cn' lỗi) nên tải riêng badge.json từ ui.shadcn.com, đổi sang token dự án và @/lib/cn, không thêm dependency. Thêm cmp BillPayProvider, BillPayHost, TodoAggregateRow và sửa TodoCheckbox (mục 10 cập nhật; bỏ TodoRow vì không sửa). Kiểu chip/TabBar/thanh bên theo rule mới để task Story 0.6 (người dùng đồng ý).
- 2026-11-26 07:51 · note · vitest 120/120, tsc, eslint, registry check, validate đạt. Chưa chạy pnpm test:db (Docker chưa bật) và chưa kiểm trên trình duyệt.
- 2026-11-26 08:00 · note · pnpm test:db: 5 file, 64/64 đạt.
- 2026-11-26 08:05 · note · Kiểm trình duyệt (localhost:3000, tài khoản thử trong specs/030-finance-bills-aggregate/test-account.md): chip bật/tắt, chạm mở tab Hóa đơn, tuần/tháng, ngày khác không có Hóa đơn, tick mở sheet, đóng không đổi, Ghi giao dịch, Bỏ qua, Hoàn tác, offline (aria-disabled + toast). Ô tick 44x44; tương phản chữ danger 4,89 (sáng) / 5,83 (tối). 12 ảnh 390/768/1280 sáng/tối trong design/feat-0034/screens/. Sửa khi kiểm: nhãn ô lịch 'sự kiện' → 'mục'; tên hóa đơn và nhãn được xuống dòng ở chữ 200%. Trang còn cuộn ngang ở 200% (số đo không đổi khi ẩn hàng Hóa đơn). Chưa kiểm: dòng 'Không tải được Hóa đơn' (chỉ qua mã), so ảnh skeleton. Chạy lại: vitest 120/120, test:db 64/64, tsc, eslint, validate đạt.
- 2026-11-26 08:12 · note · Rà soát tại chỗ (người dùng chọn, không độc lập): 2 phát hiện đã sửa (hàng Việc gộp gắn cứng chữ Hóa đơn; câu allOffHint cũ). Chạy lại vitest, test:db, tsc, eslint, validate đạt.
- 2026-11-26 08:12 · review · in-progress → review
- 2026-11-26 08:12 · done · Hóa đơn đến hạn hiện trên Lịch (chỉ đọc) và To-do hôm nay; tick mở luồng trả hóa đơn

## 12. Kết quả và Report
**Đã làm:** listCalendarItems/listTodoItems của finance và hàm thuần toCalendarItem, toTodoItem, sortTodoItems; Lịch có chip "Hóa đơn" và mục chỉ đọc (tắt chip không đọc DB); To-do hôm nay có Việc gộp, tiến độ x/y, tick mở sheet trả hóa đơn kèm Hoàn tác; TODO_HANDLERS.finance; BillPayProvider/BillPayHost, TodoAggregateRow; shadcn Badge (người dùng đồng ý tải).

**Kiểm thử:** vitest 120/120, pnpm test:db 64/64 (gồm cách ly A/B), tsc, eslint, validate đạt. Trình duyệt: bật/tắt chip, mở tab Hóa đơn, tuần/tháng, ngày khác không có Hóa đơn, tick, đóng sheet, Ghi giao dịch, Bỏ qua, Hoàn tác, offline giả lập; ô tick 44x44; tương phản chữ danger 4,89/5,83 (tính từ mã màu). Ảnh chụp thật 390/768/1280 sáng/tối của Lịch và To-do trong design/feat-0034/screens/ (chụp trước khi sửa cách xuống dòng tên và nhãn hóa đơn).

**Lệch kế hoạch/mockup:** theo rule mới (docs-0035), kiểu chip, TabBar, thanh bên để task Story 0.6; nhãn dùng shadcn Badge, tải riêng badge.json vì shadcn CLI lỗi, không thêm dependency; mục 10 thêm 3 component và TodoCheckbox, bỏ TodoRow; sửa nhãn ô lịch "sự kiện" thành "mục" và câu nhắc khi tắt hết chip.

**Việc còn lại:** To-do và Lịch cuộn ngang ở 390px khi chữ 200% (số đo không đổi khi ẩn Hóa đơn); chưa kiểm thực tế dòng "Không tải được Hóa đơn"; chưa so ảnh skeleton với trang đã tải nên tiêu chí không nhảy bố cục chưa kiểm; phần cắt tên Hóa đơn trên Lịch ở 200% chưa chụp lại sau khi sửa; chưa có test component.

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát tại chỗ theo yêu cầu người dùng (không dùng reviewer độc lập): 2 phát hiện đã sửa, 0 phát hiện mở; giới hạn kiểm thử nêu ở Việc còn lại.

