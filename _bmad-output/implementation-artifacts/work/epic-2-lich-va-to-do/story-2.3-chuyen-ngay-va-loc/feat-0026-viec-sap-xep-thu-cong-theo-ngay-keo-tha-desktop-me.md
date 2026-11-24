---
id: feat-0026
type: feat
epic: "2"
story: "2.3"
title: "Việc: sắp xếp thủ công theo ngày (kéo thả desktop, menu chuyển lên xuống)"
description: "Sắp xếp thủ công Việc trong danh sách theo ngày: cột sort_order, kéo thả @dnd-kit trên desktop, Chuyển lên/xuống trong menu cho điện thoại và bàn phím, lạc quan rồi hoàn lại."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 1c530949
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-15]
phu: [UX-DR5, UX-DR6, UX-DR11]
created: 2026-11-24 17:56
closed: 2026-11-24 20:10
closed_by: agent
speckit_dir: specs/022-todo-manual-sort
---

# feat-0026 — Việc: sắp xếp thủ công theo ngày (kéo thả desktop, menu chuyển lên xuống)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sắp xếp thủ công Việc trong danh sách theo ngày: cột sort_order, kéo thả @dnd-kit trên desktop, Chuyển lên/xuống trong menu cho điện thoại và bàn phím, lạc quan rồi hoàn lại.

## 2. Yêu cầu thô
task tiếp theo (phần còn lại Story 2.3 Sắp xếp thủ công)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Thứ tự thủ công áp dụng cho danh sách nào của /todo? | Chỉ danh sách theo ngày; các lọc Sắp tới, Quá hạn, Đã xong giữ thứ tự theo ngày và thời điểm, không kéo thả |
| 1 | Phạm vi và loại trừ | Quan hệ với thứ tự hiện tại (giờ tăng dần, không giờ ở cuối)? | Thứ tự thủ công đè lên giờ: Việc đã sắp xếp (có sort_order) xếp theo sort_order; Việc chưa sắp xếp xếp sau theo thứ tự hiện tại |
| 1 | Tái sử dụng registry | Kéo thả trên desktop dùng cách nào? | Thêm thư viện @dnd-kit (người dùng đồng ý thêm dependency vào package.json) |
| 1 | Bố cục | Cách thay thế không kéo thả trên điện thoại? | Trong menu ⋯: "Chuyển lên", "Chuyển xuống" (vô hiệu ở đầu/cuối danh sách) |
| 2 | Dữ liệu và cách ly người dùng | Thứ tự lưu thế nào khi Việc lặp hiện ở nhiều ngày? | Một cột `sort_order` trên `todos`, dùng chung mọi ngày (đúng epics, 1 migration) |
| 2 | Phạm vi và loại trừ | Việc mới tạo sau khi đã sắp xếp đặt ở đâu? | Cuối danh sách (chưa có sort_order thì xếp sau các Việc đã xếp) |
| 2 | Phạm vi và loại trừ | Có nút đặt lại thứ tự về theo giờ không? | Không, ngoài phạm vi |
| 2 | Bố cục | Điểm bắt kéo trên desktop? | Tay cầm ⋮⋮ riêng ở đầu hàng, chỉ hiện từ 768px |
| 3 | Trạng thái lỗi, rỗng, tải | Lưu thứ tự thất bại hoặc offline? | Lạc quan rồi hoàn lại và toast; offline thì vô hiệu hóa kéo và menu chuyển, báo offline như nút requiresOnline khác |
| 3 | Truy cập | Trợ năng khi chuyển thứ tự? | Thông báo tiếng Việt qua aria-live ("Đã chuyển … lên vị trí 2/5"); kéo bàn phím có announcements tiếng Việt; focus giữ trên hàng vừa chuyển |
| 3 | Phạm vi và loại trừ | Việc gộp từ Thu chi/Thói quen (không nằm trong todos)? | Không sắp xếp được, xếp cuối danh sách; chỉ Việc của To-do (source todo) có tay cầm và menu chuyển |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng TodoList, TodoRowMenu, DropdownMenu, notifyError/notifyOffline, OnlineProvider, sortTodos (giữ nguyên cho các lọc), todo actions; tạo mới sortTodosManual, reorderIds, moveTodoIds, describeTodoMove, reorderTodosAction, TodoSortableList, TodoRow |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và ghi? | Mặc định đề xuất: `reorderTodosAction(ids)` đặt tuyệt đối sort_order = vị trí (1..n) cho các Việc của chính người dùng chưa xóa mềm trong một lệnh; id không thuộc người dùng thì từ chối cả lệnh; tối đa 200 id không trùng; đặt lại cùng danh sách cho cùng kết quả |
| 4 | Lỗi và ca biên | Ca biên? | Mặc định đề xuất: danh sách 0 hoặc 1 Việc không có tay cầm/menu chuyển; Việc đã xong vẫn nằm trong cùng danh sách; Việc lặp dùng chung sort_order (đã nêu ở vòng 2); hai tab ghi đè lẫn nhau theo lần lưu sau cùng |
| 4 | Chế độ sáng tối | Sáng và tối? | Mặc định đề xuất: token ink-*, accent, card-green, hairline, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: qua `vi.ts` (tên tay cầm, Chuyển lên, Chuyển xuống, thông báo vị trí, announcements của dnd-kit, toast lỗi lưu thứ tự) |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide (GripVertical, ChevronUp, ChevronDown) |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (sortTodosManual với trộn có/chưa có sort_order, reorderIds, moveTodoIds ở đầu/cuối, describeTodoMove, schema ids); DB (đặt tuyệt đối, từ chối id lạ hoặc xóa mềm, cách ly A/B, đọc thấy thứ tự mới, Việc mới xếp cuối); trình duyệt sáng/tối 375/1280, kéo chuột, kéo bàn phím, menu chuyển, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: thêm 3 gói @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities (phải kiểm tương thích React 19; nếu không tương thích thì dừng và hỏi người dùng); có migration thêm cột sort_order (`drizzle-kit generate`, AD-9); kéo thả chỉ từ 768px nên cảm ứng dùng menu; Việc lặp dùng chung sort_order có thể đổi thứ tự ở ngày khác |
| 5 | Duyệt thiết kế | Mockup Sắp xếp thủ công Việc đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: thêm `sort_order` integer null vào `todos` bằng 1 migration `drizzle-kit generate` (AD-9). Rỗng nghĩa là chưa từng sắp xếp thủ công. (2) Thứ tự ở danh sách theo ngày (filter rỗng): `sortTodosManual(items)` (thuần, AD-6): Việc có `sortOrder` xếp trước theo `sortOrder` tăng dần (bằng nhau thì theo thời điểm tạo), sau đó Việc chưa có `sortOrder` xếp theo thứ tự cũ của `sortTodos` (giờ tăng dần, không giờ ở cuối, rồi thời điểm tạo). Các lọc Sắp tới, Quá hạn, Đã xong không đổi (vẫn `sortTodos`/ngày). Việc mới có `sort_order` rỗng nên tự xếp cuối nhóm chưa sắp xếp, tức sau mọi Việc đã sắp xếp. (3) Ghi thứ tự: `reorderTodosAction(ids)` (Server Action, `safeAction` + `requireUser`): Zod kiểm `ids` là mảng id hợp lệ, 1..200 phần tử, không trùng; một lệnh cập nhật `sort_order = vị trí (1..n)` cho các Việc có `ownedBy` người dùng và chưa xóa mềm; nếu số hàng cập nhật khác số id (id lạ, của người khác hoặc đã xóa mềm) thì hoàn tác lệnh và trả lỗi không tồn tại; làm mới `/todo`. Đặt tuyệt đối nên gọi lại cùng danh sách cho cùng kết quả. Việc lặp dùng chung `sort_order` mọi ngày, nên sắp xếp ở ngày A gán lại số cho các Việc của ngày đó và có thể đổi thứ tự ở ngày khác khi lẫn với Việc khác (đã chấp nhận). (4) Hàm thuần: `reorderIds(ids, fromIndex, toIndex)` (di chuyển một phần tử, kiểm biên), `moveTodoIds(ids, id, "up" hoặc "down")` (đổi chỗ với hàng liền kề; trả nguyên danh sách ở đầu/cuối), `describeTodoMove(title, position, total)` ("Đã chuyển “…” lên vị trí 2/5"). Kéo thả và menu cùng dùng chúng. (5) Giao diện (`src/features/todo/components/`): `TodoSortableList` (client; `DndContext` + `SortableContext` với `PointerSensor` có ngưỡng kéo và `KeyboardSensor`, chiến lược dọc, announcements tiếng Việt, vùng `aria-live`); `TodoRow` (hàng dùng `useSortable`, có tay cầm ⋮⋮ 44px chỉ hiện từ 768px, `aria-label` "Kéo để sắp xếp {tên}"); `TodoRowMenu` thêm "Chuyển lên", "Chuyển xuống" (vô hiệu ở đầu/cuối; dùng cả trên desktop như cách thay thế không kéo thả, WCAG 2.5.7); chỉ bật khi không có lọc, có ≥ 2 Việc thuộc To-do; Việc gộp từ nguồn khác (nếu có sau này) không có tay cầm và xếp cuối. (6) Phản hồi: thứ tự đổi ngay (`useOptimistic`, ≤ 100ms); lưu lỗi thì trở về thứ tự cũ và toast "Không lưu được thứ tự. Đã hoàn lại."; offline thì vô hiệu hóa tay cầm và menu chuyển và báo offline như nút `requiresOnline`; sau khi chuyển bằng menu hoặc bàn phím giữ focus trên hàng vừa chuyển; thông báo vị trí qua `aria-live="polite"`. (7) Phụ thuộc: thêm `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` vào `package.json` (người dùng đã đồng ý); phải kiểm tương thích React 19 và Next 16 trước khi dùng, không tương thích thì dừng và hỏi người dùng. (8) Ngoài phạm vi: đặt lại thứ tự theo giờ, sắp xếp ở các lọc nhiều ngày, sắp xếp Việc gộp từ khu vực khác, thứ tự riêng theo từng ngày cho Việc lặp, kéo thả trên cảm ứng.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-15 (active), tbl:todos (active) | sắp xếp thủ công cho danh sách Việc theo ngày | giống: cùng chức năng Chuyển ngày và lọc; khác: todos chưa có thứ tự thủ công | cao | Mở rộng | phần còn lại của Story 2.3; thêm cột sort_order vào todos bằng 1 migration | Cột sort_order trên todos, dùng chung mọi ngày |
| fn:sortTodos, fn:listTodosForView (active, src/features/todo) | thứ tự thủ công đè lên giờ ở danh sách theo ngày | giống: cùng nơi sắp xếp; khác: sortTodos còn dùng cho các lọc nhiều ngày | cao | Mở rộng | giữ nguyên sortTodos cho các lọc; thêm sortTodosManual dùng ở danh sách theo ngày; listTodosForView gọi nó khi filter là null | Thứ tự thủ công đè lên giờ |
| cmp:TodoList, cmp:TodoRowMenu (active), type:TodoRecord (active) | tay cầm kéo, menu Chuyển lên/Chuyển xuống, trường sortOrder | giống: cùng component; khác: thêm hành vi sắp xếp | cao | Mở rộng | tách hàng thành TodoRow trong ngữ cảnh sắp xếp; TodoRowMenu thêm hai mục; TodoRecord thêm sortOrder | Trong menu ⋯: Chuyển lên, Chuyển xuống |
| act:createTodoAction, act:updateTodoAction, act:deleteTodoAction, act:restoreTodoAction (active) | Việc mới xếp cuối | giống hoàn toàn | cao | Tái sử dụng | không đổi API; Việc mới có sort_order rỗng nên tự xếp sau | Cuối danh sách |
| cmp:DropdownMenu, cmp:OnlineProvider, fn:notifyError, fn:notifyOffline, cmp:Chip (active) | menu, kiểm offline, toast | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Lạc quan rồi hoàn lại và báo toast |
| Không có: reorderTodosAction, sortTodosManual, reorderIds, moveTodoIds, describeTodoMove, TodoSortableList, TodoRow, @dnd-kit | hàm thuần, hành động và component kéo thả | không có mục tương đương | cao | Tạo mới | đăng ký mục mới; thêm 3 gói @dnd-kit đã được người dùng đồng ý | Thêm thư viện @dnd-kit |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: sắp xếp thủ công Việc ở danh sách theo ngày trên /todo (phần còn lại của Story 2.3, FR-15); có migration và thêm dependency @dnd-kit đã được người dùng đồng ý. Vị trí theo docs/project-state/locations.md.
1. `package.json`: thêm `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`; kiểm tương thích React 19 và Next 16, không tương thích thì dừng và hỏi người dùng.
2. `src/db/schema.ts`: `todos` thêm `sortOrder` integer null (`sort_order`); migration `0007` bằng `pnpm drizzle-kit generate`.
3. `src/features/todo/logic.ts` (thuần, AD-6): `TodoRecord` thêm `sortOrder: number | null`; `sortTodosManual(items)`, `reorderIds(ids, fromIndex, toIndex)`, `moveTodoIds(ids, id, direction)`, `describeTodoMove(title, position, total)`; giữ nguyên `sortTodos`.
4. `src/features/todo/schema.ts`: `reorderTodosSchema` (Zod: `ids` 1..200 id hợp lệ không trùng).
5. `src/features/todo/queries.ts`: chọn thêm `sort_order`; `listTodosForView` dùng `sortTodosManual` khi `filter` rỗng (không đổi với các lọc).
6. `src/features/todo/actions.ts`: `reorderTodosAction(ids)` (`safeAction` + `requireUser` + `ownedBy`/xóa mềm, đặt tuyệt đối vị trí 1..n trong một lệnh, id lạ thì hoàn tác lệnh và `fail`), `revalidatePath("/todo")`.
7. Giao diện `src/features/todo/components/`: `TodoSortableList` (DndContext, SortableContext, sensors, announcements tiếng Việt, `aria-live`), `TodoRow` (`useSortable`, tay cầm ⋮⋮ 44px từ 768px), sửa `TodoList` (dùng `TodoSortableList`/`TodoRow` ở danh sách theo ngày, lạc quan bằng `useOptimistic`, hoàn lại + toast khi lỗi, vô hiệu khi offline), sửa `TodoRowMenu` (thêm "Chuyển lên", "Chuyển xuống").
8. `src/lib/i18n/vi.ts`: khóa tên tay cầm, Chuyển lên, Chuyển xuống, thông báo vị trí, announcements dnd-kit, toast lỗi; không chuỗi cứng; màu bằng token.
9. Kiểm thử: `tests/unit/todo.test.ts` (sortTodosManual trộn có và chưa có sort_order, bằng nhau, reorderIds, moveTodoIds ở đầu/cuối, describeTodoMove, schema); `tests/db/todo.test.ts` (đặt tuyệt đối, từ chối id lạ hoặc xóa mềm, cách ly A/B, đọc thấy thứ tự mới, Việc mới xếp cuối); trình duyệt sáng/tối 375/1280, kéo chuột, kéo bàn phím, menu chuyển, đo tương phản, chữ 200%; registry check; validate.
10. Tài liệu: `epics.md` Story 2.3 ghi đã làm phần sắp xếp thủ công và đóng Story; registry; ghi rõ dependency mới trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0026/](design/feat-0026/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0026/ui-ux-pro-max.md](design/feat-0026/ui-ux-pro-max.md)
- Mã duyệt: `1c530949` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0026/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 1c530949 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 1c530949» (2026-11-24 17:55)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho /todo xem theo một ngày (không có lọc) có ít nhất 2 Việc của To-do, khi dùng desktop (≥ 768px), thì mỗi hàng có tay cầm ⋮⋮ 44px (`aria-label` "Kéo để sắp xếp {tên}") và kéo thả bằng chuột đổi thứ tự ngay; thả xong thứ tự được lưu và giữ sau khi tải lại.
- Cho tay cầm, khi dùng bàn phím (Tab đến tay cầm, Space nhấc, mũi tên chuyển, Space thả, Esc hủy), thì đổi thứ tự như kéo chuột và có thông báo tiếng Việt qua aria-live ("Đã nhấc …", "Đã chuyển … lên vị trí 2/5", "Đã thả …"); focus giữ trên hàng vừa chuyển.
- Cho điện thoại (< 768px), khi mở menu ⋯ của một Việc, thì có "Chuyển lên" và "Chuyển xuống" (không kéo thả); mục bị vô hiệu ở đầu và cuối danh sách; chuyển xong có thông báo vị trí qua aria-live; menu này cũng dùng được trên desktop.
- Cho thứ tự thủ công, khi đã sắp xếp, thì Việc đã xếp hiện theo sort_order đè lên giờ; Việc chưa xếp (kể cả Việc mới tạo) hiện sau cùng theo thứ tự cũ (giờ tăng dần, không giờ ở cuối, rồi thời điểm tạo).
- Cho các lọc Sắp tới, Quá hạn, Đã xong, thì không có tay cầm và không có "Chuyển lên/xuống", thứ tự vẫn theo ngày và thời điểm như trước.
- Cho danh sách có 0 hoặc 1 Việc, thì không có tay cầm và menu không có mục chuyển.
- Cho lưu thứ tự, khi thất bại, thì danh sách trở về thứ tự cũ và toast "Không lưu được thứ tự. Đã hoàn lại."; khi offline thì tay cầm và mục chuyển bị vô hiệu và báo offline; thấy thứ tự mới trong ≤ 100ms khi thành công.
- Cho hai người dùng A và B, khi A gọi reorderTodosAction với id của B hoặc id đã xóa mềm hoặc id không tồn tại, thì cả lệnh bị từ chối và không đổi thứ tự của ai (pnpm test:db); danh sách A không thấy Việc của B.
- Cho Việc lặp, khi xếp ở một ngày, thì sort_order lưu chung mọi ngày (hành vi đã chấp nhận), tick theo ngày và các chức năng Story 2.4 không đổi.
- Cho trợ năng và giao diện, thì tay cầm và mục menu cao ≥ 44px, hàng đang kéo có viền accent, thông tin không chỉ dựa vào màu, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex, kéo chỉ từ 768px (cảm ứng dùng menu).

## 9. Checklist
- [x] package.json: thêm @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities (kiểm React 19 và Next 16; không tương thích thì dừng và hỏi)
- [x] schema.ts: todos thêm sort_order + migration bằng drizzle-kit generate (AD-9)
- [x] todo/logic.ts: sortOrder trong TodoRecord, sortTodosManual, reorderIds, moveTodoIds, describeTodoMove (thuần) + unit test biên
- [x] todo/schema.ts: reorderTodosSchema (ids 1..200, không trùng) + unit test
- [x] todo/queries.ts: chọn sort_order, listTodosForView dùng sortTodosManual khi không lọc
- [x] todo/actions.ts: reorderTodosAction (safeAction + requireUser + ownedBy, đặt tuyệt đối, từ chối id lạ)
- [x] TodoSortableList, TodoRow (tay cầm 44px từ 768px, bàn phím, announcements tiếng Việt, aria-live)
- [x] TodoList (lạc quan, hoàn lại + toast, offline) và TodoRowMenu (Chuyển lên, Chuyển xuống)
- [x] Chuỗi vi.ts cho sắp xếp; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: đặt tuyệt đối, từ chối id lạ hoặc xóa mềm, cách ly A/B, Việc mới xếp cuối
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, kéo chuột, kéo bàn phím, menu chuyển, chữ 200%
- [x] epics.md Story 2.3: ghi đã làm sắp xếp thủ công và đóng Story; registry: mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:todos
+ type:TodoRecord
~ fn:listTodosForView
~ cmp:TodoList
~ cmp:TodoRowMenu
+ fn:sortTodosManual
+ fn:reorderIds
+ fn:moveTodoIds
+ fn:describeTodoMove
+ act:reorderTodosAction
+ cmp:TodoSortableList
+ cmp:TodoRow

## 11. Nhật ký task
- 2026-11-24 17:56 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 17:57 · started · ready → in-progress
- 2026-11-24 20:10 · review · in-progress → review
- 2026-11-24 20:10 · done · Hoàn thành phần còn lại của Story 2.3 (FR-15): thêm cột sort_order cho bảng todos (migration 0007) và thư viện @dnd-kit; bổ sung sortTodosManual, reorderIds, moveTodoIds, describeTodoMove, reorderTodosSchema và reorderTodosAction; dựng TodoSortableList, TodoRow (tay cầm ⋮⋮ 44px từ 768px) và mở rộng TodoList, TodoRowMenu (Chuyển lên/Chuyển xuống, phản hồi lạc quan, thông báo aria-live).

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0026` (Story 2.3 phần còn lại: Sắp xếp thủ công Việc theo ngày)

- **Task:** `feat-0026` — Việc: sắp xếp thủ công theo ngày (kéo thả desktop, menu chuyển lên xuống)
- **Story / Epic:** `epic-2-lich-va-to-do` / `story-2.3-chuyen-ngay-va-loc`
- **FR:** `FR-15`
- **Người rà soát:** `bmad-code-review`
- **Kết luận:** **PASS** (`open_findings = 0`)

## 1. Đã làm gì & Phụ thuộc mới
1. **Dependencies mới (người dùng đã duyệt):** Thêm `@dnd-kit/core` (`^6.3.1`), `@dnd-kit/sortable` (`^10.0.0`), `@dnd-kit/utilities` (`^3.2.2`) vào `package.json`, tương thích tốt với React 19.3.0 và Next.js 16.4.6.
2. **Database & Migration (AD-9):** Bổ sung cột `sortOrder: integer("sort_order")` nullable vào bảng `todos` trong `src/db/schema.ts`; sinh và áp dụng migration `src/db/migrations/0007_brainy_star_brand.sql`.
3. **Schema & Logic thuần (AD-6):**
   - Bổ sung `reorderTodosSchema` (Zod kiểm mảng 1..200 UUID hợp lệ không trùng) trong `src/features/todo/schema.ts`.
   - Bổ sung `sortOrder?: number | null` vào `TodoRecord` và các hàm thuần `sortTodosManual`, `reorderIds`, `moveTodoIds`, `describeTodoMove` trong `src/features/todo/logic.ts`.
4. **Truy vấn & Server Action (AD-1, AD-2):**
   - Cập nhật `src/features/todo/queries.ts` chọn `sort_order` và dùng `sortTodosManual` khi xem theo ngày cụ thể (`view.filter === null`), giữ nguyên `sortTodos` cho các bộ lọc.
   - Bổ sung `reorderTodosAction` trong `src/features/todo/actions.ts` cập nhật tuyệt đối `sort_order = 1..n` trong một giao dịch (`db.transaction`) với `ownedBy(todos, user.id)` và `isNull(todos.deletedAt)`, hoàn tác toàn bộ (`tx.rollback()`) nếu có bất kỳ id lạ, thuộc người dùng khác hoặc đã xóa mềm.
5. **Giao diện & Trợ năng (AD-7, AD-8, WCAG 2.5.7):**
   - Dựng `TodoSortableList.tsx` (`DndContext` + `SortableContext`, `PointerSensor` ngưỡng 6px + `KeyboardSensor`, `announcements` tiếng Việt và vùng `aria-live="polite"`) và `TodoRow.tsx` (`useSortable`, tay cầm `⋮⋮` cao 44px chỉ hiện từ `768px` trở lên với `aria-label="Kéo để sắp xếp {title}"`).
   - Cập nhật `TodoRowMenu.tsx` thêm `"Chuyển lên"` và `"Chuyển xuống"` (vô hiệu ở đầu/cuối danh sách và khi offline) và `TodoList.tsx` (cập nhật lạc quan qua `useOptimistic`, hoàn lại + toast `"Không lưu được thứ tự. Đã hoàn lại."` khi lỗi).
   - Toàn bộ chuỗi tiếng Việt đặt trong `src/lib/i18n/vi.ts`; dùng thuần token màu của dự án (không mã hex cứng).

## 2. Kết quả kiểm thử & Ảnh chụp màn hình (`screens/`)
- **Unit tests (`pnpm test` / `vitest run`):** 12 file, 83/83 test PASS (gồm `sortTodosManual`, `reorderIds`, `moveTodoIds`, `describeTodoMove`, `reorderTodosSchema`).
- **DB integration tests (`pnpm test:db` / `vitest run -c vitest.db.config.mts`):** 4 file, 40/40 test PASS (gồm đặt tuyệt đối `sort_order`, idempotent, Việc mới tạo xếp cuối, từ chối và rollback khi có id của người dùng khác / id đã xóa mềm / id không tồn tại).
- **Lint & Typecheck (`eslint .`, `tsc --noEmit`):** PASS, 0 lỗi.
- **Registry & Task validation (`registry.py check`, `validate.py`):** PASS, 100% khớp mã nguồn.
- **Kiểm tra trình duyệt & Ảnh chụp (`design/feat-0026/screens/`):** Đã xác minh kéo thả bàn phím, tay cầm 44px trên desktop, menu `"Chuyển lên"` / `"Chuyển xuống"` trên điện thoại, ẩn tay cầm ở bộ lọc và lưu đủ 6 ảnh chụp màn hình (`390x844`, `768x800`, `1280x800` × `light`/`dark`) trong `design/feat-0026/screens/`.

## 3. Lệch kế hoạch & Việc còn lại
- **Lệch kế hoạch:** Không có.
- **Việc còn lại:** Không có (Story 2.3 đã đóng hoàn toàn).
- **Phát hiện còn mở (Open Findings):** `0`.

### Kết quả code-review
Xanh (0 phát hiện mở). Đạt toàn bộ tiêu chí Story 2.3 (FR-15), AD-1..AD-9, WCAG 2.5.7, 83 unit tests + 40 DB tests + kiểm tra trình duyệt 3 kích thước × Sáng/Tối.

