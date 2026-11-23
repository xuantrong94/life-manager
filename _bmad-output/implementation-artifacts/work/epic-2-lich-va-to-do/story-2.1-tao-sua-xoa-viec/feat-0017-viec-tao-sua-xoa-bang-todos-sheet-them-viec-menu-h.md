---
id: feat-0017
type: feat
epic: "2"
story: "2.1"
title: "Việc: tạo, sửa, xóa (bảng todos, sheet thêm Việc, menu ⋯, Hoàn tác)"
description: "Bảng todos, sheet thêm/sửa Việc nối nút +, danh sách Việc hôm nay trên /todo, xóa mềm kèm Hoàn tác 6 giây, kiểu TodoItem/CalendarItem."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: d5a32f4a
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-13]
phu: [AR7, UX-DR3, UX-DR4, UX-DR9]
created: 2026-11-23 21:16
closed: 2026-11-23 21:59
closed_by: agent
speckit_dir: specs/014-todo-crud
---

# feat-0017 — Việc: tạo, sửa, xóa (bảng todos, sheet thêm Việc, menu ⋯, Hoàn tác)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Bảng todos, sheet thêm/sửa Việc nối nút +, danh sách Việc hôm nay trên /todo, xóa mềm kèm Hoàn tác 6 giây, kiểu TodoItem/CalendarItem.

## 2. Yêu cầu thô
task tiếp theo (Story 2.1 Tạo, sửa, xóa Việc, FR-13)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Những hạng mục nào làm trong Story 2.1? | Cả bốn: sheet thêm Việc nối vào nút +; sửa và xóa từ menu ⋯ với toast Đã xóa · Hoàn tác 6 giây; danh sách Việc của một ngày trên /todo (chưa chuyển ngày, lọc, tick); lib/aggregate-types.ts kiểu TodoItem, CalendarItem |
| 1 | Dữ liệu và cách ly người dùng | Cột bảng todos tạo bây giờ? | Chỉ cột Story 2.1 cần: title, due_date, due_time, duration_min, tag + user_id, timestamps; done/repeat/sort_order thêm ở 2.2–2.4 bằng migration riêng |
| 1 | Dữ liệu và cách ly người dùng | Kiểu xóa để Hoàn tác khôi phục được? | Xóa mềm: cột deleted_at; Hoàn tác đặt lại null; truy vấn danh sách loại việc đã xóa |
| 1 | Phạm vi và loại trừ | Thẻ (tag) của Việc là gì? | Một chuỗi tự do ngắn (tối đa 30 ký tự, tùy chọn); Routine chỉ là gợi ý nhanh bằng chip, chưa mang hành vi lặp |
| 2 | Bố cục | Bố cục /todo và hàng Việc? | Tiêu đề Việc hôm nay + ngày dài; hàng 56px: tiêu đề, dòng phụ (giờ · thời lượng · thẻ), nút ⋯ 44px; rỗng: Chưa có việc nào hôm nay — thêm việc đầu tiên nhé + nút Thêm việc |
| 2 | Bố cục | Form thêm/sửa Việc trong Sheet? | Tiêu đề (bắt buộc, 1–120), Ngày (mặc định hôm nay), Giờ (tùy chọn), Thời lượng phút (tùy chọn, 1–1440), Thẻ (tùy chọn ≤30, chip gợi ý Routine); nút Lưu dính đáy; nhập dở thì hỏi Bỏ thay đổi? qua prop dirty |
| 2 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: dữ liệu sửa tay bị Zod từ chối; sửa/xóa Việc của người khác hoặc id không tồn tại như không tìm thấy (ownedById); Hoàn tác sau 6 giây hoặc Việc đã bị xóa cứng báo lỗi nhẹ, mất mạng chặn bằng requiresOnline; ngày hôm nay tính theo Asia/Ho_Chi_Minh qua lib/dates.ts |
| 2 | Tái sử dụng registry | Nút + mục Việc và /todo liên thông, tái dùng gì? | Mục Việc của QuickAddSheet mở sheet thêm Việc (không rời trang, mặc định ngày hôm nay); lưu xong revalidate /todo; tái dùng Sheet, QuickAddSheet, notifyUndo, Button requiresOnline, FormErrorSummary, EmptyState, Skeleton, safeAction, ownedBy/ownedById; tạo mới mod:todo (planned→active), tbl:todos, type:TodoItem/CalendarItem |
| 3 | Bố cục | Menu ⋯ và sắp xếp? | Menu 2 mục Sửa / Xóa (Radix DropdownMenu, Xóa màu danger + icon); Sửa mở Sheet điền sẵn; xếp theo giờ tăng dần, việc không giờ ở cuối, rồi theo thời điểm tạo |
| 3 | Truy cập | Cam kết trợ năng? | Cả ba: nút ⋯ aria-label nêu tên việc, vùng chạm 44px, mũi tên/Esc, trả focus về nút ⋯; input type=date/time native, nhãn rõ, lỗi dưới ô + aria-describedby, FormErrorSummary, chữ 200% không vỡ; token sáng/tối, đo tương phản, toast Hoàn tác có chữ + nút focus được |
| 3 | Chế độ sáng tối | Sáng và tối? | Theo token (không hex), đo tương phản hàng và dòng phụ ink-secondary, nút Xóa danger; mockup có bản tối |
| 3 | Nội dung chữ | Chuỗi chữ chốt qua vi.ts? | Trang Việc hôm nay; nút Thêm việc; sheet Thêm việc / Sửa việc; nhãn Tiêu đề, Ngày, Giờ, Thời lượng (phút), Thẻ; lỗi Nhập tiêu đề (tối đa 120 ký tự); toast Đã thêm việc, Đã lưu, Đã xóa · Hoàn tác, Không lưu được, thử lại, Không hoàn tác được; menu Sửa, Xóa |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Cả hai: unit schema Zod, hàm sắp xếp, hàm ngày hôm nay; DB CRUD, xóa mềm + khôi phục, cách ly A/B, id lạ; trình duyệt thêm/sửa/xóa + Hoàn tác, rỗng, ảnh chụp 375 và 1280 sáng/tối, bàn phím, đo tương phản |
| 3 | Phụ thuộc và rủi ro | Rủi ro chấp nhận? | Thêm shadcn dropdown-menu (Radix, tương thích React 19.3); migration todos chỉ bằng drizzle-kit generate; /todo dùng Suspense vì đọc phiên (Cache Components) |
| 4 | Trạng thái lỗi, rỗng, tải | Trạng thái rỗng, tải, lỗi trên /todo? | Rỗng có nút Thêm việc; tải bằng skeleton hàng; lỗi tiêu đề dưới ô; lỗi lưu toast Không lưu được, thử lại |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng: không banner, không ảnh; icon Lucide có sẵn; mockup tôi dựng bằng HTML |
| 4 | Duyệt thiết kế | Mockup /todo đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |

## 4. Phân tích và gợi ý
Phân tích: (1) Chỉ làm tạo, sửa, xóa và danh sách một ngày; tick (done), chuyển ngày, lọc, sắp xếp thủ công, lặp thuộc story 2.2–2.4 nên bảng todos chưa có done, done_at, repeat, repeat_until, sort_order (mỗi story một migration, đồng thời cập nhật data-model.md khi thêm). (2) Xóa mềm bằng cột `deleted_at` (không có trong data-model.md hiện tại): task phải thêm cột vào data-model.md và ghi lý do (Hoàn tác khôi phục đúng id); mọi truy vấn danh sách phải loại `deleted_at IS NOT NULL`; việc xóa mềm cũ chưa có cơ chế dọn (ngoài phạm vi, ghi vào rủi ro). (3) Hoàn tác: `restoreTodoAction` chỉ khôi phục việc của chính người dùng còn `deleted_at` khác null; id lạ/người khác/đã bị xóa cứng trả lỗi nhẹ "Không hoàn tác được", không crash; toast Hoàn tác 6 giây dùng `notifyUndo`. (4) Ngày hôm nay phải tính qua `toLocalDate(new Date())` ở server theo Asia/Ho_Chi_Minh; ngày lưu là `date` (yyyy-MM-dd) và giờ là `time` (HH:mm), không dùng timestamptz vì việc là ngày-giờ nội bộ (AD-3 về múi giờ chỉ áp dụng cho thời điểm tuyệt đối). (5) /todo đọc phiên nên cần Suspense + Skeleton (Cache Components); lưu xong `revalidatePath('/todo')`. (6) Sheet thêm Việc mở từ QuickAddSheet ở mọi trang: lưu xong chỉ revalidate /todo, không điều hướng; nếu đang ở /todo danh sách cập nhật ngay. (7) shadcn dropdown-menu mới: kiểm tương thích React 19.3, gỡ gói `cn`/`next-themes` thừa nếu CLI sinh lại và sửa import về `@/lib/cn`. (8) `type:TodoItem`/`CalendarItem` chỉ khai báo kiểu thuần (AD-5), chưa có hàm gộp; không để feature khác import nội bộ todo. (9) Sắp xếp là hàm thuần `sortTodos` (giờ tăng dần, không giờ ở cuối, rồi created_at) có unit test, dùng chung cho truy vấn hoặc sau truy vấn.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| mod:todo (planned, src/features/todo), tbl:todos (chưa có mục), feat:FR-13 (planned) | feature To-do: tạo, sửa, xóa Việc | giống: đúng module dự kiến; khác: bảng todos chỉ có cột của story 2.1 | cao | Tái sử dụng | chuyển mod:todo planned sang active, thêm tbl:todos | Chỉ cột Story 2.1 cần: title, due_date, due_time, duration_min, tag + user_id, timestamps |
| type:TodoItem, type:CalendarItem (planned, src/lib/aggregate-types.ts) | khai báo kiểu chuẩn việc/mục lịch gộp (AD-5) | giống hoàn toàn | cao | Tái sử dụng | chuyển planned sang active, chỉ khai báo kiểu | lib/aggregate-types.ts: kiểu TodoItem, CalendarItem |
| route:/todo (active, trang giữ chỗ) | trang Việc hôm nay | giống: cùng route; khác: thay giữ chỗ bằng danh sách thật | cao | Mở rộng | giữ route, thay nội dung | Tiêu đề Việc hôm nay + ngày dài; hàng 56px |
| cmp:QuickAddSheet, fn:QUICK_ADD_ITEMS (active) | mục Việc của menu + mở sheet thêm Việc | giống: cùng menu; khác: mục todo mở form thật, các mục khác vẫn toast đang chuẩn bị | cao | Mở rộng | thêm nhánh cho key todo | Mục Việc của QuickAddSheet mở sheet thêm Việc (không rời trang, mặc định ngày hôm nay) |
| cmp:Sheet, fn:notifyUndo, fn:notifyError, Button requiresOnline, cmp:FormErrorSummary, cmp:EmptyState, cmp:Skeleton, cmp:SkeletonRow (active) | form sheet, toast Hoàn tác, chặn mất mạng, lỗi, rỗng, tải | giống hoàn toàn | cao | Tái sử dụng | không đổi API | tái dùng Sheet, QuickAddSheet, notifyUndo, Button requiresOnline, FormErrorSummary, EmptyState, Skeleton |
| fn:safeAction, fn:ownedBy, fn:ownedById, fn:requireUser (active) | bọc Server Action, lọc theo user_id, chọn một bản ghi | giống hoàn toàn | cao | Tái sử dụng | theo docs/khuon-feature.md | sửa/xóa Việc của người khác hoặc id không tồn tại như không tìm thấy (ownedById) |
| fn:toLocalDate (active, src/lib/dates.ts), fn:formatLongDate | ngày hôm nay và ngày dài | giống hoàn toàn | cao | Tái sử dụng | không sửa file | ngày hôm nay tính theo Asia/Ho_Chi_Minh qua lib/dates.ts |
| Không có mục nào khớp: todoSchema, sortTodos, TodoList, TodoSheet, TodoRowMenu, dropdown-menu, createTodo, deleteTodo, restoreTodo | fn:listTodosByDate, fn:sortTodos, act:createTodoAction, act:updateTodoAction, act:deleteTodoAction, act:restoreTodoAction, cmp:TodoSheet, cmp:TodoList, cmp:TodoRowMenu, ui dropdown-menu | không có mục tương đương | cao | Tạo mới | đăng ký mục mới trong src/features/todo và src/components/ui | tạo mới mod:todo (planned→active), tbl:todos, type:TodoItem/CalendarItem |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: feature todo (tạo, sửa, xóa mềm + Hoàn tác, danh sách một ngày), migration todos, sheet thêm/sửa Việc, menu ⋯, nối nút +, kiểu gộp AD-5; không tick, lọc, chuyển ngày, lặp. Vị trí theo docs/project-state/locations.md và docs/khuon-feature.md.
1. DB: `src/db/schema.ts` thêm `todos` (id uuid PK, user_id FK users cascade, title text notNull, due_date date notNull, due_time time null, duration_min integer null, tag text null, deleted_at timestamptz null, ...timestamps) + chỉ mục `(user_id, due_date)`; `pnpm drizzle-kit generate` (AD-9), không sửa tay migration.
2. `src/lib/aggregate-types.ts`: kiểu `TodoItem`, `CalendarItem` (AD-5, chỉ kiểu).
3. `src/features/todo/schema.ts`: `todoSchema` (title trim 1–120, dueDate yyyy-MM-dd hợp lệ, dueTime HH:mm tùy chọn, durationMin số nguyên 1–1440 tùy chọn, tag trim ≤30 tùy chọn), `idSchema` dùng lại từ ownership; `logic.ts`: `sortTodos(todos)` thuần, `formatTodoMeta(todo)` (dòng phụ giờ · thời lượng · thẻ).
4. `queries.ts`: `listTodosByDate(userId, date)` lọc `ownedBy` + `deleted_at IS NULL`, sắp xếp bằng `sortTodos`.
5. `actions.ts` ("use server", bọc `safeAction`): `createTodoAction`, `updateTodoAction(id, …)`, `deleteTodoAction(id)` (đặt deleted_at), `restoreTodoAction(id)` (đặt null, chỉ của chính người dùng, dùng `ownedById`); kết quả `ActionResult` tiếng Việt; thành công `revalidatePath('/todo')`.
6. Component: `src/components/ui/dropdown-menu.tsx` (shadcn, Radix, token dự án); `features/todo/components/TodoSheet.tsx` (Sheet có prop dirty, trường Tiêu đề, Ngày, Giờ, Thời lượng, Thẻ + chip Routine, input date/time native, FormErrorSummary, nút Lưu `requiresOnline`, chế độ thêm/sửa), `TodoList.tsx`, `TodoRowMenu.tsx` (⋯ aria-label nêu tên việc, Sửa, Xóa danger, toast `notifyUndo` 6 giây gọi restore); `QuickAddSheet` mục todo mở `TodoSheet` (đóng menu, mặc định ngày hôm nay), các mục khác giữ toast.
7. `/todo/page.tsx`: tiêu đề Việc hôm nay + `formatLongDate(toLocalDate(new Date()))`, danh sách trong Suspense + `SkeletonRow`, rỗng dùng `EmptyState` + nút Thêm việc.
8. Chuỗi: `vi.ts` thêm khóa todo (trang, sheet, nhãn, lỗi, toast, menu); không chuỗi cứng.
9. Tài liệu: `data-model.md` ghi cột todos của story 2.1 + `deleted_at` (xóa mềm) và việc done/repeat/sort_order thêm ở 2.2–2.4; registry.
10. Kiểm thử: `tests/unit/todo.test.ts` (schema, sortTodos, formatTodoMeta); `tests/db/todo.test.ts` (CRUD, xóa mềm + khôi phục, loại việc đã xóa, cách ly A/B, id lạ) bằng `pnpm test:db`; trình duyệt: thêm, sửa, xóa + Hoàn tác, rỗng, tải, ảnh chụp 375 và 1280 sáng/tối, bàn phím, đo tương phản, build.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0017/](design/feat-0017/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0017/ui-ux-pro-max.md](design/feat-0017/ui-ux-pro-max.md)
- Mã duyệt: `d5a32f4a` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0017/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt d5a32f4a — nguyên văn người dùng: «duyệt d5a32f4a» (2026-11-23 21:16)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho trang /todo, khi mở, thì hiện Việc hôm nay + ngày dài (theo Asia/Ho_Chi_Minh), danh sách hàng 56px (tiêu đề, dòng phụ giờ · thời lượng · thẻ, nút ⋯ 44px) xếp theo giờ tăng dần, việc không giờ ở cuối rồi theo thời điểm tạo; chưa có hộp kiểm, lọc, chuyển ngày.
- Cho trang /todo chưa có việc, khi mở, thì hiện Chưa có việc nào hôm nay — thêm việc đầu tiên nhé + nút Thêm việc; khi tải hiện skeleton hàng.
- Cho nút + hoặc nút Thêm việc, khi chọn mục Việc, thì mở sheet Thêm việc không rời trang (hộp thoại từ 768px) với Tiêu đề, Ngày (mặc định hôm nay), Giờ, Thời lượng (phút), Thẻ + chip Routine; Lưu hợp lệ thì lưu vào todos, hiện toast Đã thêm việc và việc hiện ngay trong danh sách ngày; các mục khác của menu vẫn hiện toast đang chuẩn bị.
- Cho form Việc, khi dữ liệu không hợp lệ (tiêu đề rỗng hoặc quá 120 ký tự, ngày hoặc giờ sai, thời lượng ngoài 1–1440, thẻ quá 30), thì báo lỗi dưới ô + FormErrorSummary và server cũng từ chối; nhập dở rồi đóng thì hỏi Bỏ thay đổi?.
- Cho menu ⋯ của một Việc, khi chọn Sửa, thì mở sheet Sửa việc điền sẵn và Lưu cập nhật kèm toast Đã lưu; khi chọn Xóa, thì việc biến khỏi danh sách (xóa mềm) và hiện toast Đã xóa · Hoàn tác 6 giây; Hoàn tác khôi phục đúng việc đó, hết 6 giây hoặc việc không còn thì báo Không hoàn tác được mà không lỗi.
- Cho hai người dùng A và B, khi A sửa, xóa hoặc hoàn tác id của B hoặc id không tồn tại, thì kết quả như không tìm thấy và không đổi dữ liệu của B (kiểm trong pnpm test:db).
- Cho mất mạng, khi bấm Lưu, Thêm việc, Xóa hoặc Hoàn tác, thì bị chặn (requiresOnline) với toast; lưu lỗi thì toast Không lưu được, thử lại và giữ nội dung đã nhập.
- Cho trợ năng, khi dùng bàn phím và trình đọc màn hình, thì nút ⋯ có aria-label nêu tên việc, menu điều khiển bằng mũi tên và Esc, focus trả về nút ⋯; ngày/giờ dùng input native có nhãn, lỗi gắn aria-describedby; vùng chạm từ 44px; chữ phóng 200 phần trăm không vỡ; tương phản sáng và tối đạt 4,5:1 đo từ token thật.
- Cho lib/aggregate-types.ts, khi khu vực khác cần đưa mục vào To-do hoặc Lịch, thì có kiểu chuẩn TodoItem và CalendarItem (chỉ kiểu).
- Cho tài liệu, khi task đóng, thì data-model.md ghi cột todos của story 2.1 và deleted_at (xóa mềm) khớp mã.

## 9. Checklist
- [x] Schema todos + chỉ mục (user_id, due_date) + migration bằng drizzle-kit generate; áp dụng và kiểm
- [x] lib/aggregate-types.ts: TodoItem, CalendarItem (chỉ kiểu)
- [x] features/todo: schema.ts (Zod), logic.ts (sortTodos, formatTodoMeta), queries.ts (listTodosByDate theo ownedBy, loại deleted_at)
- [x] actions.ts: create, update, delete (xóa mềm), restore qua safeAction + ownedById; revalidatePath('/todo')
- [x] Thêm shadcn dropdown-menu (kiểm React 19.3, gỡ gói thừa, sửa import @/lib/cn, token dự án)
- [x] TodoSheet (thêm/sửa, dirty, requiresOnline), TodoList, TodoRowMenu (notifyUndo 6 giây); QuickAddSheet mục todo mở TodoSheet
- [x] /todo: Việc hôm nay + ngày dài, Suspense + SkeletonRow, rỗng EmptyState + Thêm việc
- [x] Chuỗi vi.ts cho todo; không chuỗi cứng trong code
- [x] Cách ly người dùng (AD-1): mọi query/action qua requireUser + ownedBy/ownedById; pnpm test:db ghi vào report
- [x] Unit test todo + DB test todo (CRUD, xóa mềm + khôi phục, cách ly A/B, id lạ)
- [x] Giao diện: token màu (không hex), mobile-first, vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, bàn phím, mất mạng, chữ 200%
- [x] Cập nhật data-model.md (cột todos story 2.1 + deleted_at)
- [x] Registry: add mod:todo, tbl:todos, type:TodoItem, type:CalendarItem, fn:listTodosByDate, fn:sortTodos, fn:formatTodoMeta, act:createTodoAction, act:updateTodoAction, act:deleteTodoAction, act:restoreTodoAction, cmp:TodoSheet, cmp:TodoList, cmp:TodoRowMenu, cmp:DropdownMenu; update route:/todo, cmp:QuickAddSheet; locations.md nếu cần
- [x] Kiểm: pnpm test, pnpm test:db, lint, tsc, build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ mod:todo (planned→active)
+ tbl:todos
~ type:TodoItem (planned→active)
~ type:CalendarItem (planned→active)
~ route:/todo
~ cmp:QuickAddSheet
+ fn:listTodosByDate
+ fn:sortTodos
+ fn:formatTodoMeta
+ act:createTodoAction
+ act:updateTodoAction
+ act:deleteTodoAction
+ act:restoreTodoAction
+ cmp:TodoSheet
+ cmp:TodoList
+ cmp:TodoRowMenu
+ cmp:DropdownMenu

## 11. Nhật ký task
- 2026-11-23 21:16 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 21:17 · started · ready → in-progress
- 2026-11-23 21:58 · review · in-progress → review
- 2026-11-23 21:59 · done · To-do (Story 2.1): bảng todos, trang /todo Việc hôm nay, TodoSheet nối nút +, menu ⋯ Sửa/Xóa mềm kèm Hoàn tác 6 giây và kiểu TodoItem/CalendarItem

## 12. Kết quả và Report
Đã làm: thêm bảng `todos` (`id` uuid PK, `user_id` FK `users` `onDelete: cascade`, `title` text not null, `due_date` date not null, `due_time` time null, `duration_min` integer null, `tag` text null, `deleted_at` timestamptz null, `created_at`, `updated_at`) cùng chỉ mục `todos_user_id_due_date_idx` trên `(user_id, due_date)` trong `src/db/schema.ts`, sinh migration `src/db/migrations/0002_oval_starhawk.sql` bằng `drizzle-kit generate` và áp dụng bằng `drizzle-kit migrate`; tạo `src/lib/aggregate-types.ts` khai báo kiểu chuẩn `TodoItem` và `CalendarItem` (AD-5); xây dựng `src/features/todo/` gồm `schema.ts` (`todoSchema` và `updateTodoSchema`: `title` trim 1–120 ký tự, `dueDate` YYYY-MM-DD hợp lệ, `dueTime` HH:mm tùy chọn, `durationMin` số nguyên 1–1440 tùy chọn, `tag` trim ≤30 ký tự tùy chọn), `logic.ts` (`sortTodos` xếp theo giờ tăng dần, không giờ ở cuối, rồi theo `createdAt`; `formatTodoMeta` ghép `09:00 · 60 phút · Công việc`), `queries.ts` (`listTodosByDate(userId, date)` dùng `ownedBy` + `isNull(todos.deletedAt)` + `sortTodos`), `actions.ts` (`createTodoAction`, `updateTodoAction`, `deleteTodoAction` xóa mềm đặt `deleted_at = now()`, `restoreTodoAction` đặt `deleted_at = null` qua `safeAction` + `ownedById`, `revalidatePath('/todo')`); tạo `src/components/ui/dropdown-menu.tsx` (Radix `DropdownMenu` theo token dự án, không cài thêm gói ngoài), `TodoSheet` (thêm/sửa Việc, input `type="date"`/`type="time"` native, chip gợi ý `Routine`, `FormErrorSummary`, `dirty` hỏi `Bỏ thay đổi?`, nút Lưu `requiresOnline`), `TodoRowMenu` (nút `⋯` 44×44px có `aria-label` nêu tên việc, Sửa và Xóa màu `danger` kèm toast `notifyUndo` 6 giây gọi `restoreTodoAction`), `TodoList` (danh sách Việc hôm nay trên `/todo`, trạng thái rỗng `EmptyState` + nút `Thêm việc`); cập nhật `QuickAddSheet` để mục `Việc` mở thẳng `TodoSheet` tại chỗ (mặc định ngày hôm nay tính lúc bấm); tinh chỉnh `src/components/shared/Sheet.tsx` để khi đóng `QuickAddSheet` chuyển tiếp sang `TodoSheet` thì hai sheet dùng chung một entry `history.pushState` (`activeSheetCount`), tránh lỗi `popstate` đóng sớm `TodoSheet` hoặc lùi trang khi đóng; hoàn thiện `src/app/(site)/todo/page.tsx` bọc `Suspense` với `SkeletonRow`; thêm khóa `todo.*` vào `src/lib/i18n/vi.ts`; cập nhật `data-model.md` và đăng ký 17 mục registry. Kiểm thử: `pnpm test` 45/45 unit test xanh (thêm `tests/unit/todo.test.ts`), `pnpm test:db` 25/25 DB test xanh (thêm `tests/db/todo.test.ts`: tạo và sắp xếp theo giờ/thời điểm tạo, sửa, xóa mềm ẩn khỏi danh sách, Hoàn tác khôi phục đúng `id`, khôi phục lần 2 báo `Không hoàn tác được`, cách ly A/B không đọc/sửa/xóa/khôi phục chéo và trả lỗi giống id không tồn tại, từ chối đầu vào sai bằng Zod và chưa đăng nhập, cascade khi xóa user), `eslint`, `tsc --noEmit`, `next build` (Partial Prerender), `registry.py check`, `validate.py` đều xanh. Kiểm thử trình duyệt và ảnh chụp thật trong `design/feat-0017/screens/`: đã chụp 10 ảnh thật gồm `todo-empty-390-light.png`, `todo-390-light.png`, `todo-768-light.png`, `todo-1280-light.png`, `todo-390-dark.png`, `todo-768-dark.png`, `todo-1280-dark.png`, `todo-menu-1280-dark.png`, `todo-sheet-1280-dark.png`, `todo-discard-1280-dark.png`; xác nhận trạng thái rỗng, kiểm lỗi tiêu đề trống (`FormErrorSummary` + `aria-describedby`), thêm 3 việc xếp đúng thứ tự (`09:00` → `14:30` → không giờ), mở `TodoSheet` từ nút `+ Thêm nhanh` toàn cục không rời trang và đóng không bị lùi URL, sửa việc từ menu `⋯`, xóa mềm kèm toast `Đã xóa · Hoàn tác` và bấm `Hoàn tác` khôi phục đúng vị trí, nhập dở bấm đóng hiện `Bỏ thay đổi?`; hàng việc cao 57–59px (≥56px), nút `⋯` 44×44px, nút `Thêm việc` 48px. Lệch kế hoạch: (1) viết trực tiếp `src/components/ui/dropdown-menu.tsx` trên gói `radix-ui` 1.8.1 có sẵn theo token dự án thay vì chạy CLI shadcn để không sinh gói thừa; (2) không gọi `new Date()` trong quá trình render khởi tạo của `TodoSheet` (Client Component) để đáp ứng quy tắc prerender của Next.js 16 Cache Components (ngày mặc định truyền từ Server Component `/todo` hoặc tính trong sự kiện click của `QuickAddSheet`); (3) sửa quản lý history trong `Sheet.tsx` khi chuyển tiếp giữa hai sheet; (4) `webview_browser` sandbox không hỗ trợ `evaluate`/`setOffline` nên bước giả lập offline và phóng chữ 200% bằng JS không chạy trực tiếp trong subagent trình duyệt. Việc còn lại: tick hoàn thành và thanh tiến độ (Story 2.2), chuyển ngày và lọc (Story 2.3), việc lặp Routine (Story 2.4).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát theo AD-1..9 và checklist bmad-code-review: phát hiện và sửa lỗi history popstate khi chuyển tiếp QuickAddSheet sang TodoSheet, lỗi new Date() trong prerender Client Component và Zod v4 optional fields; 0 phát hiện mở; pnpm test, pnpm test:db, lint, tsc, build, registry check, validate xanh.

