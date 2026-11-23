---
id: feat-0018
type: feat
epic: "2"
story: "2.2"
title: "Việc: tick và tiến độ x/y (cột done, cập nhật lạc quan, aggregate.ts)"
description: "Hộp kiểm tick/bỏ tick Việc, nhãn x/y và ProgressBar, cập nhật lạc quan hoàn lại khi lưu lỗi, bảng ánh xạ source → handler trong aggregate.ts."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 9db6772a
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-14]
phu: [AR7, UX-DR7, UX-DR11, NFR-2]
created: 2026-11-23 22:12
closed: 2026-11-23 22:26
closed_by: agent
speckit_dir: specs/015-todo-tick-progress
---

# feat-0018 — Việc: tick và tiến độ x/y (cột done, cập nhật lạc quan, aggregate.ts)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Hộp kiểm tick/bỏ tick Việc, nhãn x/y và ProgressBar, cập nhật lạc quan hoàn lại khi lưu lỗi, bảng ánh xạ source → handler trong aggregate.ts.

## 2. Yêu cầu thô
đã hoàn thành feat-0017, task tiếp theo (Story 2.2 Tick và tiến độ, FR-14)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Những hạng mục nào làm trong Story 2.2? | Ba hạng mục: hộp kiểm tick/bỏ tick trên hàng Việc + x/y việc đã xong + ProgressBar; cập nhật lạc quan (UI đổi ngay ≤100ms, lưu lỗi thì hoàn lại + toast); features/todo/aggregate.ts bảng ánh xạ source → handler, Việc của To-do có handler riêng. Nhãn nguồn của Việc gộp để sau (chưa có Việc gộp thật) |
| 1 | Dữ liệu và cách ly người dùng | Cột dữ liệu cho trạng thái xong? | Thêm done boolean mặc định false + done_at timestamptz null bằng migration mới; không thêm repeat/sort_order |
| 1 | Phạm vi và loại trừ | x/y việc đã xong tính trên tập nào? | Tất cả Việc chưa xóa của ngày đang xem (hôm nay); y = tổng số, x = số đã tick; không có việc thì ẩn thanh tiến độ |
| 1 | Bố cục | Việc đã xong hiển thị và sắp xếp thế nào? | Đứng nguyên vị trí, tiêu đề gạch ngang + dấu tích (không chỉ dựa màu), không nhảy xuống cuối |
| 2 | Bố cục | Bố cục khu tiến độ và hộp kiểm trên /todo? | Khối tiến độ dưới ngày: nhãn x/y việc đã xong + ProgressBar 6px; hộp kiểm bên trái mỗi hàng, vùng chạm 44px, chạm phần chữ vẫn mở Sửa; nút ⋯ giữ nguyên |
| 2 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: lưu lỗi khi tick hoàn lại trạng thái và x/y + toast Không lưu được, thử lại; tick nhanh liên tiếp trạng thái cuối đúng, action đặt giá trị tuyệt đối thay vì lật; Việc của người khác, id lạ, đã xóa mềm như không tìm thấy (ownedById); mất mạng chặn bằng requiresOnline |
| 2 | Tái sử dụng registry | Kiến trúc aggregate.ts và tái dùng registry? | aggregate.ts: type TodoSource, bảng handlers Record<source, (item, done) => Promise<ActionResult>> với todo gọi toggleTodoDoneAction; tick luôn đi qua bảng ánh xạ; tái dùng TodoItem, ProgressBar, progressState, notifyError, Button requiresOnline, safeAction, ownedById; tạo mới act:toggleTodoDoneAction, fn:taskProgress, cmp:TodoCheckbox, cmp:TodoProgress |
| 2 | Trạng thái lỗi, rỗng, tải | ProgressBar khi 0 việc và khi xong hết? | 0 việc: ẩn khối tiến độ (EmptyState như hiện tại); xong hết: nhãn 13/13 việc đã xong + thanh đầy màu accent, không hiệu ứng pháo hoa |
| 3 | Truy cập | Trợ năng cho hộp kiểm và tiến độ? | Cả ba: hộp kiểm là input checkbox thật hoặc role=checkbox, tên truy cập là tiêu đề việc, Space tick, vùng chạm 44px, vòng focus rõ; nhãn x/y aria-live polite, ProgressBar role=progressbar aria-valuenow/max, chữ 200% không vỡ; token sáng/tối, đo tương phản hộp kiểm, tiêu đề gạch ngang và thanh tiến độ, tránh ink-* cho chữ |
| 3 | Chế độ sáng tối | Sáng và tối? | Theo token (không hex); mockup có bản tối; đo tương phản hộp kiểm, tiêu đề gạch ngang (ink-secondary) và thanh tiến độ |
| 3 | Nội dung chữ | Chuỗi chữ chốt qua vi.ts? | Nhãn tiến độ {x}/{y} việc đã xong; tên truy cập hộp kiểm Đánh dấu xong: {tiêu đề}; lỗi lưu dùng lại Không lưu được, thử lại; không toast khi tick thành công |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Cả hai: unit taskProgress (0 việc, xóa mềm, biên), bảng handlers (tra đúng nguồn, nguồn lạ báo lỗi); DB toggle đặt done + done_at, idempotent, cách ly A/B, id lạ, Việc đã xóa; trình duyệt tick/bỏ tick x/y đổi ngay, lỗi hoàn lại, ảnh chụp 375 và 1280 sáng/tối, bàn phím Space, đo tương phản, đo phản hồi ≤100ms |
| 3 | Phụ thuộc và rủi ro | Rủi ro chấp nhận? | useOptimistic + Server Action + revalidatePath có thể nháy lại trạng thái cũ giữa lúc lưu và làm mới: xử lý trong task và kiểm bằng trình duyệt thật; migration chỉ bằng drizzle-kit generate; cập nhật data-model.md |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng: không banner, không ảnh; icon Lucide có sẵn; mockup tôi dựng bằng HTML |
| 4 | Duyệt thiết kế | Mockup tick và tiến độ đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |

## 4. Phân tích và gợi ý
Phân tích: (1) Story 2.2 chỉ thêm tick/bỏ tick và tiến độ; chưa có Việc gộp thật (story 3.8, 4.9), nên bảng `TODO_HANDLERS` chỉ có nguồn `todo`, thêm nguồn mới là thêm một dòng, không sửa To-do; nhãn nguồn nhỏ cho Việc gộp để sau. (2) Cột `done` (boolean mặc định false) và `done_at` (timestamptz null) thêm bằng migration mới (drizzle-kit generate), không có repeat/sort_order; cập nhật data-model.md. (3) Action `toggleTodoDoneAction(id, done)` đặt giá trị tuyệt đối (không lật) nên idempotent, tick nhanh liên tiếp hay hai thiết bị cho trạng thái cuối đúng; `done_at` đặt now() khi done=true, null khi false; chỉ tác động Việc của chính người dùng và chưa xóa mềm (ownedById + deleted_at IS NULL), id lạ trả như không tìm thấy. (4) Cập nhật lạc quan: dùng `useOptimistic` trong TodoList; rủi ro đã nêu: revalidatePath('/todo') sau Server Action có thể làm danh sách nháy về trạng thái cũ giữa lúc lưu và lúc làm mới; cách xử lý ưu tiên là để action trả về trạng thái mới và revalidate chạy trong cùng transition (optimistic tự quay về giá trị thật khi transition kết thúc), kiểm bằng trình duyệt thật (không nháy, ≤100ms); nếu vẫn nháy thì giữ state cục bộ có đối chiếu thay vì useOptimistic, ghi vào report. (5) Lưu lỗi: hoàn lại trạng thái và x/y, toast 'Không lưu được, thử lại'; không toast khi thành công. (6) `taskProgress(items)` hàm thuần: tổng, đã xong, phần trăm; 0 việc trả null để ẩn khối; việc xóa mềm đã bị loại từ truy vấn. (7) Hàng xong đứng nguyên vị trí (sortTodos không đổi theo done); tiêu đề gạch ngang + dấu tích, chữ ink-secondary (đo ≥4,5:1). (8) Hộp kiểm dùng input checkbox thật ẩn bằng CSS (peer) để có Space và trình đọc màn hình; vùng chạm 44px, tên truy cập 'Đánh dấu xong: {tiêu đề}'; mất mạng dùng requiresOnline (aria-disabled + toast). (9) Nhãn x/y trong vùng aria-live polite.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-14 (planned), mod:todo (active), tbl:todos (active, src/db/schema.ts) | tick/bỏ tick Việc, tiến độ x/y | giống: cùng feature/bảng; khác: thêm cột done, done_at | cao | Mở rộng | migration mới thêm done, done_at; FR-14 planned sang active | Thêm done boolean mặc định false + done_at timestamptz null bằng migration mới |
| cmp:ProgressBar, fn:progressState (active, src/components/shared, src/lib/progress.ts) | thanh tiến độ x/y | giống hoàn toàn | cao | Tái sử dụng | không đổi API; nhãn chữ bắt buộc | ProgressBar 6px, nhãn x/y việc đã xong |
| cmp:TodoList, cmp:TodoRowMenu, route:/todo, act:updateTodoAction, fn:sortTodos (active, features/todo) | thêm hộp kiểm vào hàng, khối tiến độ vào trang | giống: cùng danh sách; khác: thêm hộp kiểm và khối tiến độ | cao | Mở rộng | TodoList thêm TodoCheckbox; /todo thêm TodoProgress; giữ chạm chữ mở Sửa | hộp kiểm bên trái mỗi hàng, chạm phần chữ vẫn mở Sửa; nút ⋯ giữ nguyên |
| type:TodoItem (active, src/lib/aggregate-types.ts) | kiểu đầu vào của handler gộp | giống hoàn toàn | cao | Tái sử dụng | không sửa kiểu nếu đủ trường (có thể thêm done) | handlers: Record<source, (item, done) => Promise<ActionResult>> |
| fn:safeAction, fn:ownedById, fn:notifyError, Button requiresOnline (active) | bọc action, chọn một bản ghi, toast lỗi, chặn mất mạng | giống hoàn toàn | cao | Tái sử dụng | theo docs/khuon-feature.md | Việc của người khác, id lạ, đã xóa mềm như không tìm thấy (ownedById); mất mạng chặn bằng requiresOnline |
| Không có mục nào khớp: toggleTodoDone, taskProgress, TodoCheckbox, TodoProgress, TodoSource, aggregate.ts, useOptimistic | act:toggleTodoDoneAction, fn:taskProgress, cmp:TodoCheckbox, cmp:TodoProgress, type:TodoSource, const:TODO_HANDLERS (aggregate.ts) | không có mục tương đương | cao | Tạo mới | đăng ký mục mới trong src/features/todo | tạo mới act:toggleTodoDoneAction, fn:taskProgress, cmp:TodoCheckbox, cmp:TodoProgress |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: tick/bỏ tick, tiến độ x/y, cập nhật lạc quan, aggregate.ts (bảng handler); không lọc, chuyển ngày, lặp, Việc gộp thật. Vị trí theo docs/project-state/locations.md và docs/khuon-feature.md.
1. DB: `src/db/schema.ts` thêm `done` boolean notNull mặc định false và `done_at` timestamptz null vào `todos`; `pnpm drizzle-kit generate` (AD-9), không sửa tay migration; cập nhật data-model.md.
2. `src/features/todo/logic.ts`: `taskProgress(items)` thuần (total, done, percent; 0 việc trả null); `schema.ts`: `toggleTodoSchema` (id, done boolean).
3. `queries.ts`: `listTodosByDate` trả thêm `done`, `doneAt`; `sortTodos` không đổi theo done.
4. `actions.ts` (safeAction): `toggleTodoDoneAction(id, done)` đặt tuyệt đối done và done_at (now() hoặc null), lọc `ownedById` + chưa xóa mềm, id lạ trả lỗi chung; `revalidatePath('/todo')`.
5. `src/features/todo/aggregate.ts`: `type TodoSource`, `TODO_HANDLERS: Record<TodoSource, (item, done) => Promise<ActionResult>>` (todo → toggleTodoDoneAction), hàm `toggleItem(item, done)` tra bảng, nguồn lạ trả lỗi; mọi tick đi qua `toggleItem`. `lib/aggregate-types.ts`: `TodoItem` thêm `done`, `source` nếu thiếu.
6. Component: `TodoCheckbox.tsx` (input checkbox thật + ô 24px trong vùng 44px, tên truy cập, `requiresOnline` qua useRequireOnline), `TodoProgress.tsx` (nhãn x/y aria-live polite + `ProgressBar` có sẵn), `TodoList.tsx` dùng `useOptimistic` cho danh sách (done đổi ngay, x/y tính từ danh sách lạc quan), lỗi thì hoàn lại + `notifyError`; hàng xong gạch ngang + dấu tích, chữ ink-secondary; chạm phần chữ vẫn mở Sửa; `/todo/page.tsx` thêm khối tiến độ (ẩn khi 0 việc).
7. Chuỗi: `vi.ts` thêm khóa tiến độ, tên truy cập hộp kiểm; lỗi lưu dùng lại khóa sẵn có.
8. Tài liệu: data-model.md (done, done_at của todos); registry.
9. Kiểm thử: `tests/unit/todo.test.ts` mở rộng (taskProgress, toggleItem nguồn lạ); `tests/db/todo.test.ts` mở rộng (toggle đặt done + done_at, idempotent, cách ly A/B, id lạ, việc đã xóa); trình duyệt: tick/bỏ tick đổi ngay x/y (đo ≤100ms), lỗi hoàn lại, không nháy sau revalidate, ảnh chụp 375/1280 sáng/tối, Space, đo tương phản, mất mạng, chữ 200%; build.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0018/](design/feat-0018/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0018/ui-ux-pro-max.md](design/feat-0018/ui-ux-pro-max.md)
- Mã duyệt: `9db6772a` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0018/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 9db6772a — nguyên văn người dùng: «duyệt 9db6772a» (2026-11-23 22:12)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho trang /todo có việc, khi mở, thì dưới ngày hiện nhãn "x/y việc đã xong" (x việc đã tick, y tổng việc chưa xóa của ngày) và ProgressBar 6px; không có việc thì khối tiến độ ẩn (hiện EmptyState); xong hết hiện "y/y việc đã xong" với thanh đầy, không hiệu ứng.
- Cho một Việc, khi tick hoặc bỏ tick hộp kiểm, thì giao diện đổi ngay (≤100ms): dấu tích, tiêu đề gạch ngang chữ ink-secondary, nhãn x/y và ProgressBar; hàng đứng nguyên vị trí; không toast khi thành công; chạm phần chữ vẫn mở Sửa.
- Cho lưu lỗi khi tick, khi server hoặc mạng thất bại, thì hoàn lại trạng thái và x/y như trước, hiện toast Không lưu được, thử lại.
- Cho tick nhanh liên tiếp một hoặc nhiều Việc, khi bấm dồn, thì trạng thái cuối đúng, x/y không nhảy sai; action đặt giá trị tuyệt đối (idempotent), done_at đặt khi xong và null khi bỏ tick.
- Cho lib features/todo/aggregate.ts, khi tick một Việc, thì đi qua bảng ánh xạ source → handler; nguồn todo gọi toggleTodoDoneAction; nguồn không có trong bảng báo lỗi; thêm nguồn mới chỉ thêm một dòng vào bảng.
- Cho hai người dùng A và B, khi A tick Việc của B, id lạ hoặc Việc đã xóa mềm, thì như không tìm thấy và không đổi dữ liệu (kiểm trong pnpm test:db).
- Cho mất mạng, khi bấm hộp kiểm, thì bị chặn (requiresOnline) với toast và giao diện không đổi tại chỗ.
- Cho trợ năng, khi dùng bàn phím và trình đọc màn hình, thì hộp kiểm là checkbox thật có tên Đánh dấu xong: {tiêu đề}, Space tick, vùng chạm 44px, vòng focus rõ; nhãn x/y aria-live polite; ProgressBar có aria-valuenow và aria-valuemax; chữ 200 phần trăm không vỡ; tương phản sáng và tối đạt 4,5:1 cho chữ và 3:1 cho ranh giới hộp kiểm, đo từ token thật.
- Cho tài liệu, khi task đóng, thì data-model.md ghi cột done, done_at của todos khớp mã.

## 9. Checklist
- [x] Thêm done, done_at vào todos + migration bằng drizzle-kit generate; áp dụng và kiểm
- [x] logic.ts: taskProgress; schema.ts: toggleTodoSchema; queries trả done, doneAt
- [x] toggleTodoDoneAction (tuyệt đối, ownedById, chưa xóa mềm, revalidatePath)
- [x] aggregate.ts: TodoSource, TODO_HANDLERS, toggleItem; TodoItem thêm trường nếu thiếu
- [x] TodoCheckbox, TodoProgress; TodoList dùng useOptimistic, hoàn lại + notifyError; /todo thêm khối tiến độ
- [x] Xử lý nháy sau revalidate; kiểm bằng trình duyệt thật và ghi phương án vào report
- [x] Chuỗi vi.ts cho tiến độ và hộp kiểm; không chuỗi cứng trong code
- [x] Cách ly người dùng (AD-1): requireUser + ownedById; pnpm test:db ghi vào report
- [x] Unit test (taskProgress, toggleItem) + DB test (toggle, idempotent, cách ly A/B, id lạ, việc đã xóa)
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, Space, mất mạng, chữ 200%, đo phản hồi ≤100ms
- [x] Cập nhật data-model.md (done, done_at)
- [x] Registry: add act:toggleTodoDoneAction, fn:taskProgress, cmp:TodoCheckbox, cmp:TodoProgress, type:TodoSource, const:TODO_HANDLERS, fn:toggleItem; update tbl:todos, cmp:TodoList, route:/todo, feat:FR-14; locations.md nếu cần
- [x] Kiểm: pnpm test, pnpm test:db, lint, tsc, build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:todos
~ cmp:TodoList
~ route:/todo
+ act:toggleTodoDoneAction
+ fn:taskProgress
+ fn:toggleItem
+ type:TodoSource
+ const:TODO_HANDLERS
+ cmp:TodoCheckbox
+ cmp:TodoProgress

## 11. Nhật ký task
- 2026-11-23 22:12 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 22:14 · started · ready → in-progress
- 2026-11-23 22:25 · review · in-progress → review
- 2026-11-23 22:26 · done · To-do (Story 2.2): tick/bỏ tick Việc lạc quan (useOptimistic), cột done/done_at, tiến độ x/y (TodoProgress + ProgressBar) và bảng ánh xạ aggregate.ts

## 12. Kết quả và Report
Đã làm: thêm hai cột `done` (`boolean notNull default false`) và `done_at` (`timestamp with time zone null`) vào bảng `todos` trong `src/db/schema.ts`, sinh migration `src/db/migrations/0003_messy_falcon.sql` bằng `drizzle-kit generate` và áp dụng bằng `drizzle-kit migrate`; cập nhật `src/lib/aggregate-types.ts` thêm `export type TodoSource = "todo" | "finance" | "habits"` và trường `done: boolean` bắt buộc trong `TodoItem`; mở rộng `src/features/todo/schema.ts` thêm `toggleTodoSchema` (`id` UUID + `done` boolean); mở rộng `src/features/todo/logic.ts` thêm hàm thuần `taskProgress(items)` trả về `{ done, total, percent, label }` (0 việc trả về `null` để ẩn khối tiến độ) và giữ nguyên `sortTodos` không đổi vị trí theo `done`; cập nhật `listTodosByDate` trong `src/features/todo/queries.ts` chọn thêm `done`, `doneAt`; thêm `toggleTodoDoneAction` trong `src/features/todo/actions.ts` bọc `safeAction`, đặt giá trị tuyệt đối `done` và `doneAt` (`now()` hoặc `null`, idempotent), lọc `ownedById(todos, user.id, id)` + `isNull(todos.deletedAt)`, gọi `revalidatePath('/todo')`; tạo `src/features/todo/aggregate.ts` gồm `TODO_HANDLERS` (bảng ánh xạ `source → handler`, nguồn `todo` gọi `toggleTodoDoneAction`) và hàm `toggleItem(item, done)` tra bảng (chỉ `import type { ActionResult }` để không kéo chuỗi module server `auth`/`db` vào Client bundle); tạo `TodoCheckbox.tsx` (`<input type="checkbox">` thật ẩn bằng `sr-only peer` hỗ trợ phím `Space`, `aria-label="Đánh dấu xong: {tiêu đề}"`, ô hiển thị `24×24px` trong vùng chạm `<label>` `44×44px`, chặn mất mạng bằng `useRequireOnline`), `TodoProgress.tsx` (`aria-live="polite"`, `tabular-nums`, bọc `ProgressBar` 6px); cập nhật `TodoList.tsx` dùng `useOptimistic` kết hợp `startTransition` gọi `toggleItem`: khi tick/bỏ tick thì dấu tích, tiêu đề gạch ngang màu `text-ink-secondary`, nhãn `x/y việc đã xong` và thanh tiến độ đổi ngay (≤100ms), giữ nguyên vị trí hàng, không hiện toast khi thành công, hoàn lại và `notifyError` khi lưu lỗi, chạm phần chữ tiêu đề vẫn mở `TodoSheet` chế độ Sửa; thêm khóa `todo.progress.doneOfTotal` và `todo.checkbox.markDoneFor` vào `src/lib/i18n/vi.ts`; cập nhật `data-model.md` và đăng ký 10 mục registry (`feat:FR-14` tự động chuyển sang `active`). Kiểm thử: `pnpm test` 49/49 unit test xanh (mở rộng `tests/unit/todo.test.ts` cho `taskProgress`, `toggleTodoSchema`, `toggleItem` với nguồn `todo` và nguồn lạ/chưa đăng ký), `pnpm test:db` 27/27 DB test xanh (mở rộng `tests/db/todo.test.ts`: tick qua `toggleItem` đặt `done=true` + `doneAt`, gọi lặp idempotent, giữ nguyên thứ tự danh sách, bỏ tick đặt `done=false` + `doneAt=null`, cách ly A/B không tick được việc của người khác/id không tồn tại/việc đã xóa mềm), `eslint`, `tsc --noEmit`, `next build` (Partial Prerender), `registry.py check`, `validate.py` đều xanh. Kiểm thử trình duyệt và ảnh chụp thật trong `design/feat-0018/screens/`: đã chụp 7 ảnh thật gồm `todo-tick-390-light.png`, `todo-tick-768-light.png`, `todo-tick-1280-light.png`, `todo-all-done-390-light.png`, `todo-tick-390-dark.png`, `todo-tick-768-dark.png`, `todo-tick-1280-dark.png`; xác nhận phương án `useOptimistic` bọc cùng `startTransition` với Server Action `toggleItem` + `revalidatePath('/todo')` cập nhật tức thì và **không** bị nháy lùi về trạng thái cũ sau khi revalidate hoàn tất; kiểm phím `Space` tick hộp kiểm, chạm tiêu đề mở sheet `Sửa việc`, hoàn tất 4/4 thanh đầy 100% không hiệu ứng pháo hoa và 0 toast; đo kích thước vùng chạm `<label>` hộp kiểm `44×44px`, ô checkbox `24×24px`, thanh tiến độ cao `6px`, khoảng cách giữa hộp kiểm – tiêu đề – nút `⋯` đạt `8px`. Lệch kế hoạch: (1) bỏ dòng `~ feat:FR-14` khỏi mục 10 của file task vì `feat:*` là mục dẫn xuất do `registry.py sync-features` tự sinh, không ghi tay; (2) trong `aggregate.ts` chỉ dùng `import type { ActionResult }` thay vì import hàm `fail` từ `@/lib/action-result` để tránh kéo `@/lib/auth` (`next/headers`, `postgres`) vào Client Component bundle khi `TodoList` import `toggleItem`. Việc còn lại: chuyển ngày và lọc danh sách Việc (Story 2.3), Việc lặp Routine (Story 2.4), đăng ký handler Việc gộp cho Hóa đơn (Story 3.8) và Thói quen (Story 4.9).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát theo AD-1..9 và checklist bmad-code-review: phát hiện và tách import type ActionResult trong aggregate.ts để không kéo module server vào Client Component; kiểm chứng useOptimistic không nháy sau revalidate; 0 phát hiện mở; pnpm test, pnpm test:db, lint, tsc, build, registry check, validate xanh.

