---
id: feat-0022
type: feat
epic: "2"
story: "2.4"
title: "Việc lặp (Routine): hằng ngày, hằng tuần, tick theo ngày"
description: "Việc lặp hằng ngày hoặc hằng tuần có ngày kết thúc tùy chọn, mở rộng khi đọc, tick độc lập từng ngày qua todo_completions."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: efda9826
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-17]
phu: [AR8]
created: 2026-11-24 11:23
closed: 2026-11-24 11:46
closed_by: agent
speckit_dir: specs/017-todo-recurring
---

# feat-0022 — Việc lặp (Routine): hằng ngày, hằng tuần, tick theo ngày

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Việc lặp hằng ngày hoặc hằng tuần có ngày kết thúc tùy chọn, mở rộng khi đọc, tick độc lập từng ngày qua todo_completions.

## 2. Yêu cầu thô
task tiếp theo (Story 2.4 — Việc lặp, FR-17)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Việc lặp hỗ trợ kiểu lặp nào? | Hằng ngày và hằng tuần (đúng FR-17); không có hằng tháng/năm |
| 1 | Phạm vi và loại trừ | Việc lặp kết thúc thế nào? | Có ngày kết thúc tùy chọn ("Đến ngày"); mặc định lặp mãi |
| 1 | Phạm vi và loại trừ | Việc lặp hiện thế nào ở danh sách ngày? | Mở rộng khi đọc theo từng ngày: không lưu từng lần lặp; tick lưu vào todo_completions |
| 1 | Phạm vi và loại trừ | Sửa/xóa một Việc lặp áp dụng thế nào? | Áp dụng cho cả chuỗi; giao diện ghi rõ; không có ngoại lệ "chỉ lần này" |
| 2 | Dữ liệu và cách ly người dùng | Lặp hằng tuần chọn thứ thế nào và ngày bắt đầu lấy từ đâu? | Chọn nhiều thứ (tối thiểu 1); ngày bắt đầu = ngày (due_date) của Việc; trước ngày bắt đầu không hiện |
| 2 | Phạm vi và loại trừ | Bộ lọc Sắp tới / Quá hạn / Đã xong xử lý Việc lặp thế nào? | Sắp tới và Quá hạn chỉ tính Việc thường; Việc lặp hiện ở Hôm nay và ngày cụ thể; Đã xong liệt kê cả các lần lặp đã tick |
| 2 | Lỗi và ca biên | Tick Việc lặp ở ngày quá khứ hoặc tương lai? | Cho tick mọi ngày đang xem (ngày phải thuộc quy tắc lặp); tick tuyệt đối, không trùng bản ghi |
| 2 | Dữ liệu và cách ly người dùng | Khi sửa quy tắc lặp hoặc xóa, lịch sử đã tick xử lý sao? | Giữ nguyên bản ghi tick; xóa mềm Việc rồi Hoàn tác khôi phục đúng lịch sử |
| 3 | Bố cục | Chọn lặp trong TodoSheet đặt thế nào? | Hàng chip Không / Hằng ngày / Hằng tuần; Hằng tuần mở hàng chip T2…CN; có ô "Đến ngày" tùy chọn (bản gốc câu trả lời bị gõ lỗi chính tả ở nhãn nút do tôi viết sai, ý chọn là phương án khuyến nghị) |
| 3 | Bố cục | Hàng Việc lặp phân biệt với Việc thường thế nào? | Icon lặp (aria-hidden) + chữ tóm tắt ở dòng phụ: "Hằng ngày" hoặc "T2, T4, T6" |
| 3 | Nội dung chữ | Báo "áp dụng cho cả chuỗi" bằng cách nào? | Dòng ghi chú trong sheet sửa + toast xóa nêu rõ "Đã xóa toàn bộ chuỗi lặp · Hoàn tác" 6 giây; không thêm hộp thoại |
| 3 | Trạng thái lỗi, rỗng, tải | Xử lý lỗi, rỗng, tải? | Như Story 2.1/2.2/2.3 (tick lạc quan, lỗi hoàn lại + toast, skeleton, rỗng) cộng lỗi inline dưới hàng chip thứ khi chưa chọn thứ |
| 3 | Truy cập | Truy cập? | Chip dùng nút + aria-pressed trong role group có nhãn; vùng chạm 44px; icon lặp aria-hidden và chữ tóm tắt đọc được; lỗi liên kết aria-describedby; không chỉ dựa vào màu |
| 3 | Chế độ sáng tối | Sáng và tối? | Theo token (không hex); mockup có bản tối; tương phản đo từ token đã dùng ở feat-0016/0019 |
| 3 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng; icon Lucide `repeat` có sẵn |
| 3 | Tái sử dụng registry | Tái dùng gì? | Tái dùng TodoSheet, TodoList, TodoCheckbox, TodoProgress, Chip, DropdownMenu, toggleItem/TODO_HANDLERS, taskProgress, addDays; mở rộng create/update/toggle action và listTodosForView; dùng mục planned tbl:todo_completions; tạo mới hàm thuần mở rộng lặp |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Unit hàm lặp (biên đổi tuần, đổi tháng, năm nhuận, trước bắt đầu, sau kết thúc, bao gồm ngày kết thúc); DB: mở rộng theo ngày, tick độc lập từng ngày, idempotent, cách ly A/B, lọc, xóa mềm giữ lịch sử; trình duyệt sáng/tối 375/1280, bàn phím |
| 3 | Phụ thuộc và rủi ro | Rủi ro? | Đúng múi giờ: ngày là chuỗi yyyy-MM-dd (không có giờ UTC) nên quy tắc lặp độc lập múi giờ, "hôm nay" vẫn lấy theo toLocalDate; Việc lặp rất lâu tạo nhiều lần tick trong "Đã xong" nên giới hạn 200 dòng gần nhất; Sự kiện lặp (Story 2.7) tách task sau, tái dùng ý tưởng không dùng chung code |
| 4 | Duyệt thiết kế | Mockup Việc lặp đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |

## 4. Phân tích và gợi ý
Phân tích: (1) Việc lặp là một bản ghi `todos` có `repeat` (null | daily | weekly), `repeat_days` (mảng thứ ISO 1..7, chỉ khi weekly), `repeat_until` (date, tùy chọn). `due_date` là ngày bắt đầu. Không lưu từng lần lặp: đọc theo ngày D thì Việc lặp xuất hiện nếu `due_date <= D`, (`repeat_until` null hoặc `>= D`), và daily hoặc `isoWeekday(D)` thuộc `repeat_days`. (2) Hoàn thành theo ngày: bảng `todo_completions(id, user_id, todo_id → todos ON DELETE CASCADE, date, created_at)`, duy nhất (todo_id, date); tick = chèn (ON CONFLICT DO NOTHING), bỏ tick = xóa dòng ngày đó (tuyệt đối, idempotent, mỗi ngày độc lập). Cột `done/done_at` của Việc lặp không dùng. (3) Mọi truy vấn có `user_id` (AD-1): todo_completions cũng mang user_id và đi qua ownedBy/ownedById; tick kiểm Việc thuộc user và ngày thuộc quy tắc lặp. (4) Quy tắc lặp là hàm thuần `todoOccursOn(rule, date)` dùng chuỗi `yyyy-MM-dd` và `isoWeekday` tính theo lịch (không giờ, không múi giờ máy) nên đúng ở biên đổi tuần, tháng, năm nhuận (AD-3, AD-6). (5) `listTodosForView`: theo ngày hoặc Hôm nay gộp Việc thường của ngày và Việc lặp có xuất hiện (done = có dòng completions của ngày đó); Sắp tới/Quá hạn chỉ Việc thường (`repeat IS NULL`); Đã xong gộp Việc thường đã xong và các lần lặp đã tick (done_at = created_at của completion), giới hạn 200 dòng mới nhất. Mỗi dòng mang `occurrenceDate` để định danh (id + ngày). (6) Tick: `toggleTodoDoneAction({id, done, date?})`: Việc thường như cũ; Việc lặp bắt buộc `date`; ngày không thuộc quy tắc thì lỗi. Lạc quan giữ như Story 2.2. (7) Sửa Việc lặp áp dụng cho cả chuỗi; đổi quy tắc/ngày bắt đầu không xóa completions; xóa mềm Việc giữ completions và Hoàn tác khôi phục. Việc thường có thể đổi thành lặp và ngược lại (đổi lại thành thường: completions cũ giữ nhưng không dùng). (8) Ràng buộc: weekly cần ≥ 1 thứ; `repeat_until >= due_date`; ngày trong 2000-01-01..2100-12-31; daily không có repeat_days. (9) Giao diện: RepeatField trong TodoSheet; TodoList thêm dòng phụ có icon lặp; sheet sửa có ghi chú "áp dụng cho tất cả các ngày lặp"; toast xóa Việc lặp "Đã xóa toàn bộ chuỗi lặp · Hoàn tác". (10) Ngoài phạm vi: lặp hằng tháng/năm, ngoại lệ một lần, Sự kiện lặp (Story 2.7), Lịch hiển thị Việc lặp (Story 2.6), sắp xếp thủ công (task riêng của Story 2.3).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-17 (planned), tbl:todo_completions (planned), mod:todo (active) | Việc lặp hằng ngày/tuần với tick theo ngày | giống: đúng mục đã lên kế hoạch; khác: chưa có mã | cao | Mở rộng | hiện thực mục planned và mở rộng mod:todo | Hằng ngày + hằng tuần; mở rộng khi đọc theo từng ngày |
| tbl:todos, act:createTodoAction, act:updateTodoAction, fn:listTodosForView, act:toggleTodoDoneAction (active) | thêm cột lặp, đọc theo ngày và tick theo ngày | giống: cùng thực thể; khác: thêm quy tắc lặp và completions | cao | Mở rộng | không tạo bảng Việc thứ hai | Áp dụng cho cả chuỗi |
| cmp:TodoSheet, cmp:TodoList, cmp:TodoCheckbox, cmp:TodoProgress, cmp:Chip (active) | chọn lặp, hàng Việc lặp, tick, tiến độ | giống: cùng thành phần; khác: thêm trường lặp và dòng phụ | cao | Mở rộng | chỉ thêm khối RepeatField và dòng phụ | Hàng chip Không / Hằng ngày / Hằng tuần |
| fn:addDays, fn:toLocalDate (active, src/lib/dates.ts) | duyệt ngày trong quy tắc lặp | giống: dùng lại; khác: thêm isoWeekday | cao | Mở rộng | thêm fn:isoWeekday vào dates.ts | Mở rộng khi đọc theo từng ngày |
| fn:toggleItem, const:TODO_HANDLERS, type:TodoItem (active) | tick Việc lặp theo ngày qua bảng ánh xạ | giống: cùng luồng; khác: kèm ngày | cao | Mở rộng | TodoItem đã có `date`; handler `todo` truyền ngày | Cho tick mọi ngày đang xem |
| mod:calendar-logic (planned) | hàm mở rộng lặp | giống: ý tưởng mở rộng khi đọc; khác: Việc khác Sự kiện (Story 2.7) | thấp | Tạo mới | đặt trong features/todo/logic.ts; Story 2.7 tạo hàm riêng | Hằng ngày + hằng tuần (không hằng tháng/năm) |
| Không có: repeat, recurrence, expand, occursOn, isoWeekday, RepeatField | fn:todoOccursOn, fn:isoWeekday, fn:describeRepeat, type:TodoRepeat, cmp:RepeatField | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Chọn nhiều thứ (tối thiểu 1) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: lặp hằng ngày/tuần cho Việc, mở rộng khi đọc, tick theo ngày; có migration (AD-9: chỉ `drizzle-kit generate`). Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: thêm cột vào `todos`: `repeat` text null, `repeat_days` integer[] null, `repeat_until` date null; bảng mới `todo_completions` (id uuid, user_id FK cascade, todo_id FK cascade, date, created_at; unique (todo_id, date); index (user_id, date)). Migration bằng `pnpm drizzle-kit generate` (0004).
2. `src/lib/dates.ts`: `isoWeekday(date)` (1=T2..7=CN, theo lịch) + unit test.
3. `src/features/todo/schema.ts`: `TODO_REPEATS = ["daily","weekly"]`, `type TodoRepeat`, mở rộng `todoInputSchema`/create/update: `repeat`, `repeatDays`, `repeatUntil` (weekly ≥ 1 thứ, daily không có thứ, `repeatUntil >= dueDate`, 2000..2100); schema toggle thêm `date` tùy chọn.
4. `src/features/todo/logic.ts` (thuần, AD-6): `todoOccursOn(rule, date)`, `describeRepeat(rule)` ("Hằng ngày", "T2, T4, T6"); `TodoRecord` thêm `repeat`, `repeatDays`, `repeatUntil`, `occurrenceDate`.
5. `src/features/todo/queries.ts`: mở rộng `listTodosForView` (tiêu chí `todoViewCriteria`): Việc lặp theo ngày/Hôm nay (truy vấn lặp có `due_date <= D` rồi lọc `todoOccursOn`, done từ todo_completions), Sắp tới/Quá hạn thêm `repeat IS NULL`, Đã xong gộp completions (≤ 200 dòng). Mọi truy vấn qua `ownedBy`.
6. `src/features/todo/actions.ts`: `createTodoAction`/`updateTodoAction` nhận trường lặp; `toggleTodoDoneAction` nhận `date`, Việc lặp thì chèn/xóa `todo_completions` theo `ownedById` và kiểm ngày thuộc quy tắc; xóa mềm giữ nguyên.
7. `src/features/todo/aggregate.ts` + `src/lib/aggregate-types.ts`: handler `todo` truyền `date` (TodoItem đã có `date`).
8. Giao diện: `RepeatField.tsx` (chip Không/Hằng ngày/Hằng tuần, hàng chip T2…CN, "Đến ngày", lỗi inline) dùng trong `TodoSheet`; ghi chú chuỗi ở chế độ sửa; `TodoList` dòng phụ có icon `repeat` + `describeRepeat`; toast xóa chuỗi; key hàng = id + occurrenceDate.
9. Chuỗi: `src/lib/i18n/vi.ts` thêm khóa lặp, thứ, ghi chú chuỗi, lỗi, toast; không chuỗi cứng.
10. Kiểm thử: `tests/unit/dates.test.ts` (isoWeekday), `tests/unit/todo.test.ts` (todoOccursOn biên tuần/tháng/năm nhuận/bắt đầu/kết thúc, describeRepeat, schema), `tests/db/todo.test.ts` (mở rộng theo ngày, tick độc lập/idempotent/ngày sai, lọc, xóa mềm giữ lịch sử, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản; build; registry check; validate.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0022/](design/feat-0022/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0022/ui-ux-pro-max.md](design/feat-0022/ui-ux-pro-max.md)
- Mã duyệt: `efda9826` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0022/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt efda9826 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt efda9826» (2026-11-24 11:23)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho sheet thêm Việc, khi chọn Hằng ngày hoặc Hằng tuần (kèm thứ) và ngày kết thúc tùy chọn rồi Lưu, thì Việc lưu có quy tắc lặp và hiện ở mọi ngày thuộc quy tắc kể từ ngày bắt đầu đến ngày kết thúc (gồm ngày kết thúc), không hiện trước ngày bắt đầu hoặc ở thứ không chọn.
- Cho Việc lặp, khi tick một ngày, thì chỉ ngày đó hoàn thành (todo_completions, mỗi ngày độc lập); tick/bỏ tick ngày quá khứ hoặc tương lai đang xem đều được; ngày không thuộc quy tắc bị từ chối; thao tác lặp lại không tạo trùng; x/y và thanh tiến độ đếm Việc lặp theo ngày đang xem.
- Cho hàng Việc lặp, khi hiển thị, thì dòng phụ có icon lặp (aria-hidden) và chữ "Hằng ngày" hoặc các thứ (ví dụ "T2, T4, T6").
- Cho bộ lọc, khi chọn Sắp tới hoặc Quá hạn, thì chỉ Việc thường; Hôm nay và ngày cụ thể gồm Việc lặp của ngày đó; Đã xong gồm cả các lần lặp đã tick (mới nhất trước, tối đa 200).
- Cho sửa Việc lặp, khi lưu, thì áp dụng cho cả chuỗi, sheet ghi chú "áp dụng cho tất cả các ngày lặp", các tick đã có giữ nguyên; xóa hiện toast "Đã xóa toàn bộ chuỗi lặp · Hoàn tác" 6 giây và Hoàn tác khôi phục cả lịch sử tick.
- Cho biểu mẫu, khi chọn Hằng tuần mà chưa chọn thứ, hoặc ngày kết thúc trước ngày bắt đầu, thì hiện lỗi inline tiếng Việt, không gọi server.
- Cho hàm todoOccursOn, khi chạy Vitest, thì đúng ở biên đổi tuần, đổi tháng, năm nhuận, ngày bắt đầu và kết thúc, độc lập múi giờ máy.
- Cho hai người dùng A và B, khi A đọc hoặc tick, thì không thấy hay đổi được Việc lặp hoặc tick của B (pnpm test:db).
- Cho trợ năng và giao diện, thì chip là nút + aria-pressed trong role group có nhãn, vùng chạm 44px, lỗi liên kết aria-describedby, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex.

## 9. Checklist
- [x] schema.ts: cột repeat/repeat_days/repeat_until và bảng todo_completions; migration bằng drizzle-kit generate (AD-9)
- [x] lib/dates.ts: isoWeekday + unit test
- [x] todo/schema.ts: TODO_REPEATS, TodoRepeat, kiểm hợp lệ lặp (thứ, ngày kết thúc), schema toggle có date; unit test
- [x] todo/logic.ts: todoOccursOn, describeRepeat (thuần) + unit test biên tuần/tháng/năm nhuận/bắt đầu/kết thúc
- [x] queries.ts: listTodosForView gộp Việc lặp, lọc Sắp tới/Quá hạn chỉ Việc thường, Đã xong gộp completions (≤ 200)
- [x] actions.ts: create/update nhận lặp; toggle theo ngày (chèn/xóa completions, kiểm quy tắc, idempotent); xóa mềm giữ lịch sử
- [x] aggregate.ts và aggregate-types: handler todo truyền date
- [x] RepeatField trong TodoSheet (chip, thứ, Đến ngày, lỗi inline) + ghi chú chuỗi khi sửa
- [x] TodoList: dòng phụ icon repeat + chữ tóm tắt; key id + ngày; toast xóa chuỗi
- [x] Chuỗi vi.ts cho lặp, thứ, ghi chú, lỗi, toast; không chuỗi cứng
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy/ownedById cho todos và todo_completions; ghi pnpm test:db vào report
- [x] DB test: mở rộng theo ngày, tick độc lập, idempotent, ngày sai, lọc, xóa mềm giữ lịch sử, cách ly A/B
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, bàn phím, chữ 200%
- [x] epics.md Story 2.4: ghi đã làm; registry: tbl:todo_completions planned→active, feat:FR-17 planned→active, mục mới
- [x] Kiểm: pnpm test, pnpm test:db, lint, tsc, build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-17 (planned→active)
~ tbl:todo_completions (planned→active)
~ tbl:todos
~ act:createTodoAction
~ act:updateTodoAction
~ act:toggleTodoDoneAction
~ fn:listTodosForView
~ const:TODO_HANDLERS
~ cmp:TodoSheet
~ cmp:TodoList
+ fn:isoWeekday
+ fn:todoOccursOn
+ fn:describeRepeat
+ type:TodoRepeat
+ cmp:RepeatField

## 11. Nhật ký task
- 2026-11-24 11:23 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 11:25 · started · ready → in-progress
- 2026-11-24 11:45 · review · in-progress → review
- 2026-11-24 11:46 · done · Hiện thực Việc lặp (Story 2.4, FR-17): lặp hằng ngày/tuần có ngày kết thúc tùy chọn, mở rộng khi đọc bằng todoOccursOn, tick độc lập từng ngày qua todo_completions, sửa/xóa cả chuỗi kèm Hoàn tác.

## 12. Kết quả và Report
Đã hoàn thành `feat-0022` (Story 2.4 — Việc lặp / Routine, FR-17):
- **Cơ sở dữ liệu & Migration (AD-9):**
  - Thêm các cột `repeat` (`text`), `repeat_days` (`integer[]`), `repeat_until` (`date`) vào bảng `todos` và tạo bảng mới `todo_completions` (`id`, `user_id` FK cascade, `todo_id` FK cascade, `date`, `created_at`; `UNIQUE(todo_id, date)`, `INDEX(user_id, date)`) trong `src/db/schema.ts`.
  - Sinh và áp dụng migration `src/db/migrations/0004_outstanding_cobalt_man.sql` bằng `drizzle-kit generate` / `migrate`.
- **Hàm thuần & Kiểm hợp lệ (AD-6, AD-3):**
  - Thêm `isoWeekday(date: string): number` (`1=T2..7=CN`, tính theo lịch dương độc lập múi giờ máy) trong `src/lib/dates.ts` kèm unit test trong `tests/unit/dates.test.ts`.
  - Mở rộng `src/features/todo/schema.ts`: `TODO_REPEATS = ["daily", "weekly"]`, `type TodoRepeat`, kiểm hợp lệ lặp hằng ngày/tuần (weekly bắt buộc `>= 1` thứ trong `1..7`, daily không có thứ, `repeatUntil >= dueDate`, ngày trong `2000-01-01..2100-12-31`), và mở rộng `toggleTodoSchema` nhận `date` tùy chọn.
  - Thêm `todoOccursOn(rule, date)` và `describeRepeat(rule)` (`"Hằng ngày"`, `"T2, T4, T6"`) trong `src/features/todo/logic.ts` kèm unit test cho biên đổi tuần, đổi tháng, năm nhuận, trước ngày bắt đầu, ngày bắt đầu và ngày kết thúc trong `tests/unit/todo.test.ts`.
- **Truy vấn, Server Actions & Cách ly người dùng (AD-1, AD-5):**
  - Mở rộng `listTodosForView` (`src/features/todo/queries.ts`): xem theo ngày cụ thể / Hôm nay gộp Việc thường và Việc lặp xuất hiện ở ngày đó (`todoOccursOn`, trạng thái `done` từ `todo_completions`); bộ lọc `upcoming` và `overdue` chỉ lấy Việc thường (`repeat IS NULL`); bộ lọc `done` gộp Việc thường đã xong và các lần lặp đã tick trong `todo_completions` (mới nhất trước, tối đa 200 dòng).
  - Mở rộng `createTodoAction`, `updateTodoAction`, `toggleTodoDoneAction` (`src/features/todo/actions.ts`): tick Việc lặp chèn (`ON CONFLICT DO NOTHING`) hoặc xóa dòng `todo_completions` của đúng ngày `date` sau khi kiểm `ownedById` và `todoOccursOn`; xóa mềm giữ nguyên lịch sử `todo_completions` để Hoàn tác khôi phục đầy đủ.
  - Cập nhật handler `todo` trong `src/features/todo/aggregate.ts` truyền `date` khi tick.
  - Viết và chạy `pnpm test:db` (`tests/db/todo.test.ts` — 12 tests, tổng 3 files 32 tests pass) kiểm tra mở rộng theo ngày, tick độc lập từng ngày, idempotent, từ chối ngày không thuộc quy tắc, bộ lọc, xóa mềm + Hoàn tác giữ lịch sử và cách ly người dùng A/B.
- **Giao diện, Trợ năng & Bằng chứng (`design/feat-0022/screens/`):**
  - Tạo `src/features/todo/components/RepeatField.tsx` (hàng chip Không / Hằng ngày / Hằng tuần cao `44px`, 7 chip thứ `T2…CN` cao `44px` với `role="group"` và `aria-pressed`, ô `"Đến ngày (tùy chọn)"`, lỗi inline liên kết `aria-describedby`) tích hợp vào `TodoSheet.tsx` kèm dòng ghi chú `"Thay đổi áp dụng cho tất cả các ngày lặp. Lịch sử đã tick được giữ nguyên."` khi sửa chuỗi.
  - Cập nhật `TodoList.tsx` và `TodoRowMenu.tsx`: hiển thị dòng phụ có icon `Repeat` (`aria-hidden`) + `describeRepeat`, định danh hàng theo `id:occurrenceDate`, và hiện toast `"Đã xóa toàn bộ chuỗi lặp"` kèm nút `"Hoàn tác"` 6 giây khi xóa Việc lặp.
  - Bổ sung toàn bộ chuỗi tiếng Việt vào `src/lib/i18n/vi.ts`.
  - Đã kiểm chứng trên trình duyệt và lưu 13 ảnh chụp thật ở `390px`, `768px`, `1280px` (Light & Dark) vào `design/feat-0022/screens/`.
- **Cập nhật kế hoạch & Registry:**
  - Cập nhật `_bmad-output/planning-artifacts/epics.md` (Story 2.4) và registry (`tbl:todo_completions` planned→active, `feat:FR-17` planned→active, `+ fn:isoWeekday`, `+ fn:todoOccursOn`, `+ fn:describeRepeat`, `+ type:TodoRepeat`, `+ cmp:RepeatField`, và cập nhật các mục liên quan).
  - `vitest run` (11 files, 63 tests pass), `test:db` (3 files, 32 tests pass), `eslint`, `tsc --noEmit`, `next build`, `registry.py check`, `validate.py` đều đạt 100%.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát migration 0004, hàm thuần todoOccursOn/isoWeekday/describeRepeat, truy vấn và action cách ly theo user_id (AD-1), trợ năng RepeatField/TodoSheet/TodoList và 13 ảnh chụp 390/768/1280 sáng/tối; không có lỗi tồn đọng.

