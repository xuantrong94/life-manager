---
id: feat-0019
type: feat
epic: "2"
story: "2.3"
title: "Việc: chuyển ngày ‹ Hôm nay › và chip lọc (tham số URL)"
description: "Chuyển ngày ‹ Hôm nay › và chip lọc Hôm nay/Sắp tới/Quá hạn/Đã xong trên /todo qua tham số URL; sắp xếp thủ công tách task sau."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 7f2c8362
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-15]
phu: [UX-DR5, UX-DR6, UX-DR11]
created: 2026-11-23 23:04
closed: 2026-11-23 23:16
closed_by: agent
speckit_dir: specs/016-todo-date-filter
---

# feat-0019 — Việc: chuyển ngày ‹ Hôm nay › và chip lọc (tham số URL)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Chuyển ngày ‹ Hôm nay › và chip lọc Hôm nay/Sắp tới/Quá hạn/Đã xong trên /todo qua tham số URL; sắp xếp thủ công tách task sau.

## 2. Yêu cầu thô
đã xong feat-0018, task tiếp theo (Story 2.3 Chuyển ngày và lọc, FR-15, phần 1)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Những hạng mục nào làm trong Story 2.3 lần này? | Chuyển ngày ‹ Hôm nay › trên /todo (UX-DR6); chip lọc Hôm nay / Sắp tới / Quá hạn / Đã xong, cuộn ngang, giữ lựa chọn (UX-DR5) |
| 1 | Phạm vi và loại trừ | Sắp xếp thủ công (tiêu chí thứ ba của story) xử lý thế nào? | Tách thành task riêng sau (không làm ở task này); task này ghi rõ phần còn lại của Story 2.3 |
| 1 | Dữ liệu và cách ly người dùng | Ngày đang xem và bộ lọc lưu ở đâu để giữ lựa chọn? | Tham số URL ?date=yyyy-MM-dd&filter=... (mặc định Hôm nay, không lọc); chia sẻ được, nút Back hoạt động, F5 giữ nguyên; không lưu DB |
| 1 | Phạm vi và loại trừ | Định nghĩa bộ lọc? | Không lọc = việc của ngày đang xem; Hôm nay = ngày hôm nay; Sắp tới = due_date > hôm nay, chưa xong; Quá hạn = due_date < hôm nay, chưa xong; Đã xong = done, mọi ngày, mới nhất trước; chọn lọc thì đổi ngày thì lọc vẫn giữ |
| 2 | Bố cục | Khi đang chọn một bộ lọc, nút ‹ Hôm nay › và nhãn ngày xử lý thế nào? | Khi có lọc: thanh ‹ Hôm nay › và ngày dài ẩn, thay bằng tiêu đề theo lọc (Việc sắp tới); bỏ chọn chip (chạm lại) về xem theo ngày; ngày xem trong URL vẫn được giữ |
| 2 | Trạng thái lỗi, rỗng, tải | Tiến độ x/y khi xem ngày khác hoặc khi có lọc? | Chỉ hiện khi xem theo ngày (không lọc): x/y của ngày đang xem; khi có lọc ẩn khối tiến độ, thay bằng số kết quả (3 việc) |
| 2 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: tham số URL hỏng hoặc sửa tay (date sai, filter lạ) rơi về mặc định không lỗi trang; ngày giới hạn 2000-01-01 đến 2100-12-31 và qua nửa đêm Hôm nay tính lại theo giờ server khi tải trang; việc mới thêm từ nút + khi xem ngày khác hoặc có lọc: sheet mặc định ngày đang xem (không lọc) hoặc hôm nay (có lọc), có toast Đã thêm việc dù việc có thể không hiện trong tập đang xem; lọc Đã xong hoặc Quá hạn rỗng hiện trạng thái rỗng riêng có nút Xem việc hôm nay, tick ở lọc thì việc rời tập lọc sau làm mới |
| 2 | Tái sử dụng registry | Tái dùng gì từ registry? | Tái dùng Chip, ChipRow, TodoList, TodoProgress, EmptyState, Skeleton, toLocalDate, formatLongDate, listTodosByDate; mở rộng listTodosByDate hoặc tạo hàm theo lọc; tạo mới fn:addDays, fn:parseTodoView (Zod searchParams), fn:filterTodos, cmp:TodoDateNav, cmp:TodoFilterChips |
| 3 | Truy cập | Trợ năng và sáng tối? | Cả ba: nút ‹ › là liên kết có aria-label Ngày trước / Ngày sau, nút Hôm nay rõ ràng, vùng chạm 44px, vòng focus, nhãn ngày aria-live polite; chip lọc dùng Chip sẵn role group nhãn Bộ lọc, aria-pressed, chữ + dấu tích, cuộn ngang không cắt chữ, chữ 200% không vỡ; token sáng/tối, đo tương phản chip chọn/chưa chọn và ‹ ›, mockup có bản tối |
| 3 | Chế độ sáng tối | Sáng và tối? | Theo token (không hex); mockup có bản tối; đo tương phản chip và ‹ › |
| 3 | Nội dung chữ | Chuỗi chữ chốt qua vi.ts? | Chip Hôm nay, Sắp tới, Quá hạn, Đã xong; nhãn nhóm Bộ lọc; nút Hôm nay; aria-label Ngày trước / Ngày sau; tiêu đề lọc Việc sắp tới / Việc quá hạn / Việc đã xong / Việc hôm nay; số kết quả {n} việc; rỗng Chưa có việc sắp tới / Chưa có việc quá hạn / Chưa có việc nào xong + nút Xem việc hôm nay; ngày khác hôm nay: tiêu đề là ngày dài (xác nhận khi duyệt mockup) |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Cả hai: unit addDays/clamp (biên tháng, năm, 2000/2100), parseTodoView (hợp lệ/hỏng/lạ), bộ lọc 4 loại (biên hôm nay, không ngày, xóa mềm); DB truy vấn theo ngày/lọc, cách ly A/B; trình duyệt chuyển ngày, về Hôm nay, mỗi lọc, Back/F5 giữ lựa chọn, rỗng từng lọc, URL hỏng, ảnh chụp 375 và 1280 sáng/tối, bàn phím, đo tương phản |
| 3 | Phụ thuộc và rủi ro | Rủi ro chấp nhận? | Đọc searchParams làm trang động (Cache Components) nên bọc Suspense và giữ skeleton; chuyển ngày qua Link có độ trễ mạng nên dùng useTransition/loading; sắp xếp thủ công tách thành task riêng, ghi rõ trong task và epics |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng: không banner, không ảnh; icon Lucide có sẵn; mockup tôi dựng bằng HTML |
| 4 | Duyệt thiết kế | Mockup chuyển ngày và lọc đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt (xác nhận lần hai sau khi gửi lại file mockup; lần đầu file chưa tồn tại nên không tính) |

## 4. Phân tích và gợi ý
Phân tích: (1) Task này chỉ làm tiêu chí 1–2 của Story 2.3 (chuyển ngày, chip lọc); tiêu chí 3 (sắp xếp thủ công: kéo thả desktop, nút lên/xuống trên điện thoại, cột sort_order + migration) tách thành một task sau của cùng story; vì vậy khi đóng task này FR-15 và Story 2.3 CHƯA hoàn thành: epics.md phải ghi rõ phần còn lại, registry giữ feat:FR-15 là planned. (2) Trạng thái ở URL: `?date=yyyy-MM-dd&filter=today|upcoming|overdue|done`; `parseTodoView(searchParams, today)` (Zod) trả `{date, filter|null}`: date hỏng hoặc ngoài 2000-01-01..2100-12-31 thì về hôm nay, filter lạ thì null; không lỗi trang. (3) Định nghĩa lọc so với hôm nay (toLocalDate, Asia/Ho_Chi_Minh): không lọc = việc chưa xóa của `date`; today = hôm nay; upcoming = due_date > hôm nay, chưa xong; overdue = due_date < hôm nay, chưa xong; done = done=true mọi ngày, mới nhất trước (done_at giảm dần). (4) Đề xuất triển khai: hàm thuần `todoViewCriteria(view, today)` trả tiêu chí phẳng (khoảng ngày, cờ done, thứ tự) có unit test, `listTodosForView(userId, view, today)` dựng điều kiện SQL từ tiêu chí (ownedBy + deleted_at IS NULL) để lọc xảy ra ở DB, không kéo toàn bộ việc; tên `fn:filterTodos` trong phỏng vấn được thay bằng `todoViewCriteria` + `listTodosForView` vì lọc ở DB tránh nhân đôi logic; báo người dùng khi duyệt. (5) Có lọc: ẩn ‹ ›, ngày dài, x/y; hiện tiêu đề theo lọc và "{n} việc"; chạm lại chip để bỏ lọc, `date` trong URL giữ nguyên. (6) ‹ › là `Link` (Back hoạt động) tới `?date=` ngày kề, qua `addDays` có kẹp 2000..2100 (đến biên thì vô hiệu); nút Hôm nay là Link bỏ `date`. (7) Đọc searchParams làm trang động nên bọc Suspense + skeleton; chuyển ngày qua Link có độ trễ nên dùng useTransition/trạng thái chờ (aria-busy) để phản hồi; qua nửa đêm: Hôm nay tính lại khi tải trang, không làm mới tự động. (8) Việc mới thêm từ nút +: sheet mặc định ngày đang xem khi không lọc, hôm nay khi có lọc; toast Đã thêm việc; danh sách làm mới bằng revalidatePath; việc có thể không nằm trong tập đang xem. (9) Tick ở lọc Quá hạn/Đã xong: việc rời tập sau làm mới (lạc quan giữ nguyên đến khi làm mới xong; không để hàng nhảy khi chờ). (10) Rỗng riêng từng lọc: Chưa có việc sắp tới/quá hạn/nào xong + nút Xem việc hôm nay (Link bỏ filter và date). (11) Tiêu đề ngày khác hôm nay là ngày dài (người dùng xác nhận qua mockup).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-15 (planned), route:/todo, mod:todo (active) | chuyển ngày và lọc trên /todo | giống: cùng trang/feature; khác: thêm tham số URL, thanh ngày, chip lọc | cao | Mở rộng | /todo đọc searchParams; FR-15 giữ planned vì sắp xếp thủ công tách task sau | Tách thành task riêng sau; task này ghi rõ phần còn lại của Story 2.3 |
| fn:listTodosByDate (active, features/todo/queries.ts) | truy vấn theo ngày/lọc | giống: cùng truy vấn; khác: thêm lọc theo tiêu chí | cao | Mở rộng | thêm hàm listTodosForView dựa trên tiêu chí thuần, giữ listTodosByDate cho chỗ đang dùng | mở rộng listTodosByDate hoặc tạo hàm theo lọc |
| cmp:Chip, cmp:ChipRow, cmp:EmptyState, cmp:Skeleton, cmp:SkeletonRow (active) | chip lọc, rỗng, tải | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Tái dùng Chip, ChipRow, TodoList, TodoProgress, EmptyState, Skeleton |
| cmp:TodoList, cmp:TodoProgress (active) | danh sách và tiến độ theo ngày đang xem | giống: cùng thành phần; khác: nhận ngày/lọc từ trang | cao | Tái sử dụng | không đổi API, chỉ truyền dữ liệu khác | x/y của ngày đang xem; khi có lọc ẩn khối tiến độ |
| fn:toLocalDate, fn:formatLongDate, fn:startOfWeek (active, src/lib/dates.ts) | ngày hôm nay và ngày dài; cộng/trừ ngày | giống: dùng lại; khác: thêm addDays | cao | Mở rộng | thêm fn:addDays vào src/lib/dates.ts | ngày giới hạn 2000-01-01 đến 2100-12-31 |
| cmp:QuickAddSheet, cmp:TodoSheet (active) | ngày mặc định của việc mới theo ngày đang xem | giống: cùng sheet; khác: nhận ngày mặc định | trung bình | Mở rộng | truyền ngày mặc định qua tham số URL hiện hành | sheet mặc định ngày đang xem (không lọc) hoặc hôm nay (có lọc) |
| Không có mục nào khớp: addDays, parseTodoView, TodoDateNav, TodoFilterChips, TodoView, listTodosForView | fn:addDays, fn:parseTodoView, fn:todoViewCriteria, fn:listTodosForView, type:TodoView, cmp:TodoDateNav, cmp:TodoFilterChips | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | tạo mới fn:addDays, fn:parseTodoView, fn:filterTodos, cmp:TodoDateNav, cmp:TodoFilterChips |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: chuyển ngày + chip lọc trên /todo qua tham số URL; không sắp xếp thủ công (task sau), không migration. Vị trí theo docs/project-state/locations.md.
1. `src/lib/dates.ts`: thêm `addDays(date, n)` thuần (yyyy-MM-dd, kẹp 2000-01-01..2100-12-31, theo lịch, không phụ thuộc múi giờ máy) + unit test.
2. `src/features/todo/schema.ts`: `TODO_FILTERS`, `type TodoFilter`, `type TodoView = {date, filter: TodoFilter | null}`; `parseTodoView(searchParams, today)` (Zod, rơi về mặc định khi hỏng/lạ).
3. `logic.ts`: `todoViewCriteria(view, today)` thuần → `{from?, to?, done?, order}` theo bốn lọc và theo ngày.
4. `queries.ts`: `listTodosForView(userId, view, today)` ownedBy + deleted_at IS NULL + điều kiện từ tiêu chí + thứ tự (theo ngày: sortTodos; Đã xong: done_at giảm dần); giữ `listTodosByDate`.
5. Component: `TodoDateNav.tsx` (‹ Link, Hôm nay Link, › Link, aria-label, vùng 44px, aria-live cho nhãn ngày, vô hiệu ở biên), `TodoFilterChips.tsx` (ChipRow + Chip, role=group nhãn Bộ lọc, aria-pressed, Link/router bỏ chọn khi chạm lại, giữ `date`); `/todo/page.tsx` đọc searchParams (Suspense + skeleton, useTransition/aria-busy khi chuyển), tiêu đề theo ngày hoặc lọc, `TodoProgress` chỉ khi không lọc, "{n} việc" khi có lọc, rỗng riêng từng lọc (EmptyState + Link Xem việc hôm nay).
6. `TodoSheet`/QuickAddSheet: ngày mặc định = ngày đang xem khi không lọc, hôm nay khi có lọc (đọc từ URL hiện hành).
7. Chuỗi: `vi.ts` thêm khóa lọc, thanh ngày, tiêu đề, rỗng; không chuỗi cứng.
8. Tài liệu: `epics.md` Story 2.3 ghi phần sắp xếp thủ công tách task sau; registry.
9. Kiểm thử: `tests/unit/dates.test.ts` (addDays biên), `tests/unit/todo.test.ts` (parseTodoView, todoViewCriteria); `tests/db/todo.test.ts` (listTodosForView bốn lọc + theo ngày, xóa mềm, cách ly A/B) bằng `pnpm test:db`; trình duyệt: chuyển ngày, Hôm nay, từng lọc, Back/F5, rỗng, URL hỏng, ảnh chụp 375/1280 sáng/tối, bàn phím, đo tương phản; build.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0019/](design/feat-0019/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0019/ui-ux-pro-max.md](design/feat-0019/ui-ux-pro-max.md)
- Mã duyệt: `7f2c8362` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0019/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 7f2c8362 — nguyên văn người dùng: «duyệt 7f2c8362» (2026-11-23 23:03)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho trang /todo không lọc, khi mở, thì hiện ‹ Hôm nay › (liên kết, vùng 44px, aria-label Ngày trước / Ngày sau), tiêu đề Việc hôm nay + ngày dài nếu đang xem hôm nay (ngày khác thì tiêu đề là ngày dài), x/y và ProgressBar của ngày đang xem; chạm ‹ › đổi ngày, Hôm nay về hôm nay.
- Cho tham số URL, khi mở /todo?date=…&filter=…, thì hiển thị đúng ngày và bộ lọc; Back và F5 giữ lựa chọn; date hỏng hoặc ngoài 2000-01-01..2100-12-31 hoặc filter lạ thì về mặc định (hôm nay, không lọc) không lỗi trang; ‹ › vô hiệu ở biên 2000/2100.
- Cho chip lọc, khi chọn Hôm nay, Sắp tới, Quá hạn hoặc Đã xong, thì hiện đúng tập việc (Sắp tới: due_date > hôm nay chưa xong; Quá hạn: due_date < hôm nay chưa xong; Đã xong: mọi ngày, mới nhất trước), ẩn ‹ ›, ngày dài và x/y, hiện tiêu đề theo lọc và "{n} việc"; chạm lại chip bỏ lọc và về xem theo ngày giữ nguyên date.
- Cho lọc không có việc, khi mở, thì hiện Chưa có việc sắp tới / Chưa có việc quá hạn / Chưa có việc nào xong và nút Xem việc hôm nay; khi đang tải hiện skeleton.
- Cho việc mới thêm từ nút +, khi đang xem ngày khác thì sheet mặc định ngày đang xem, khi có lọc thì mặc định hôm nay; hiện toast Đã thêm việc dù việc có thể không nằm trong tập đang xem.
- Cho tick ở lọc Quá hạn hoặc Đã xong, khi đổi trạng thái, thì việc rời tập lọc sau khi làm mới và hàng không nhảy trong lúc chờ.
- Cho hai người dùng A và B, khi A xem bất kỳ ngày hoặc lọc, thì không thấy việc của B hoặc việc đã xóa mềm (kiểm trong pnpm test:db).
- Cho trợ năng, khi dùng bàn phím và trình đọc màn hình, thì chip lọc là role group nhãn Bộ lọc với aria-pressed, chữ + dấu tích, vùng chạm 44px, cuộn ngang không cắt chữ; nhãn ngày aria-live polite; chữ 200 phần trăm không vỡ; tương phản sáng và tối đạt 4,5:1 cho chữ và 3:1 cho ranh giới, đo từ token thật.
- Cho tài liệu, khi task đóng, thì epics.md Story 2.3 ghi phần sắp xếp thủ công còn lại cho task sau và Story 2.3 chưa đóng hoàn toàn.

## 9. Checklist
- [x] lib/dates.ts: addDays (kẹp 2000..2100) + unit test biên
- [x] schema.ts: TODO_FILTERS, TodoView, parseTodoView (Zod); logic.ts: todoViewCriteria; unit test
- [x] queries.ts: listTodosForView theo tiêu chí (ownedBy, chưa xóa mềm); giữ listTodosByDate
- [x] TodoDateNav (Link ‹ Hôm nay ›, aria-label, aria-live, biên) và TodoFilterChips (Chip, role group, bỏ chọn khi chạm lại)
- [x] /todo đọc searchParams (Suspense + skeleton, useTransition/aria-busy); tiêu đề theo ngày/lọc; ẩn tiến độ khi có lọc; "{n} việc"; rỗng riêng từng lọc
- [x] Sheet thêm việc mặc định ngày theo ngày đang xem/hôm nay khi có lọc
- [x] Chuỗi vi.ts cho lọc, thanh ngày, tiêu đề, rỗng; không chuỗi cứng trong code
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; pnpm test:db ghi vào report
- [x] DB test: bốn lọc + theo ngày, xóa mềm, cách ly A/B
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, bàn phím, Back/F5, URL hỏng, chữ 200%
- [x] epics.md Story 2.3: ghi sắp xếp thủ công tách task sau; FR-15 giữ planned
- [x] Registry: add fn:addDays, fn:parseTodoView, fn:todoViewCriteria, fn:listTodosForView, type:TodoView, cmp:TodoDateNav, cmp:TodoFilterChips; update route:/todo; locations.md nếu cần
- [x] Kiểm: pnpm test, pnpm test:db, lint, tsc, build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ route:/todo
+ fn:addDays
+ fn:parseTodoView
+ fn:todoViewCriteria
+ fn:listTodosForView
+ type:TodoView
+ cmp:TodoDateNav
+ cmp:TodoFilterChips

## 11. Nhật ký task
- 2026-11-23 23:04 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 23:05 · started · ready → in-progress
- 2026-11-23 23:15 · review · in-progress → review
- 2026-11-23 23:16 · done · To-do (Story 2.3 phần 1): chuyển ngày ‹ Hôm nay › (TodoDateNav), chip lọc Hôm nay/Sắp tới/Quá hạn/Đã xong qua tham số URL (TodoFilterChips, parseTodoView, listTodosForView) và addDays

## 12. Kết quả và Report
Đã làm: bổ sung hàm thuần `addDays(date, n)` (cộng/trừ ngày theo lịch dương, kẹp trong `2000-01-01..2100-12-31`) trong `src/lib/dates.ts`; mở rộng `src/features/todo/schema.ts` thêm `TODO_FILTERS` (`["today", "upcoming", "overdue", "done"]`), `type TodoFilter`, `type TodoView = { date: string; filter: TodoFilter | null }` và hàm `parseTodoView(searchParams, today)` dùng Zod kiểm tra `?date=yyyy-MM-dd&filter=...` (rơi về `today` và `filter: null` khi tham số hỏng, ngoài biên 2000..2100 hoặc lạ); mở rộng `src/features/todo/logic.ts` thêm hàm thuần `todoViewCriteria(view, today)` trả tiêu chí lọc phẳng (`exactDate`, `afterDate`, `beforeDate`, `done`, `order: "time" | "doneAtDesc"`) và nâng cấp `formatTodoMeta(todo, { includeDate })` để ghép thêm ngày `dd/MM` ở đầu dòng phụ khi đang xem các bộ lọc nhiều ngày (`upcoming`, `overdue`, `done`); thêm `listTodosForView(userId, view, today)` trong `src/features/todo/queries.ts` dựng điều kiện SQL trực tiếp từ `todoViewCriteria` kết hợp `ownedBy(todos, userId)` + `isNull(todos.deletedAt)` (theo ngày xếp bằng `sortTodos`, `upcoming`/`overdue` xếp theo `dueDate` tăng dần rồi `sortTodos`, `done` xếp theo `doneAt` giảm dần), đồng thời giữ `listTodosByDate` gọi lại `listTodosForView`; tạo `TodoDateNav.tsx` (liên kết `‹` và `›` 44×44px có `aria-label="Ngày trước"` / `"Ngày sau"`, vô hiệu bằng `aria-disabled="true"` ở biên `2000-01-01` và `2100-12-31`, nút `"Hôm nay"` cao 44px mờ khi đang xem hôm nay và là `Link` về `/todo` khi xem ngày khác), `TodoFilterChips.tsx` (`ChipRow` `role="group"` nhãn `"Bộ lọc"`, 4 `Chip` có `aria-pressed` và dấu tích `Check` khi chọn, dùng `router.push` trong `useTransition` để chạm lại chip đang chọn thì bỏ lọc về xem theo ngày và giữ nguyên `date` trong URL); cập nhật `TodoList.tsx` hiển thị tiêu đề theo ngày đang xem hoặc bộ lọc (`aria-live="polite"`), ẩn `TodoDateNav` và `TodoProgress` khi có lọc, hiển thị số kết quả `"{n} việc"` khi có lọc, trạng thái rỗng riêng cho từng bộ lọc kèm nút liên kết `"Xem việc hôm nay"`; cập nhật `QuickAddSheet.tsx` và `TodoList.tsx` để sheet `"Thêm việc"` mặc định ngày đang xem khi không lọc và ngày hôm nay khi đang có lọc; cập nhật `src/app/(site)/todo/page.tsx` đọc `searchParams` bất đồng bộ trong `Suspense` với `TodoPageSkeleton`; thêm các khóa `todo.dateNav.*`, `todo.filters.*`, `todo.emptyDate`, `todo.viewTodayButton`, `todo.resultCount` vào `src/lib/i18n/vi.ts`; cập nhật `epics.md` Story 2.3 ghi rõ phần sắp xếp thủ công tách thành task tiếp theo của Story 2.3; đăng ký 7 mục mới và cập nhật `route:/todo` trong registry. Kiểm thử: `pnpm test` 54/54 unit test xanh (mở rộng `tests/unit/dates.test.ts` cho `addDays` biên tháng/năm/năm nhuận/2000..2100 và `tests/unit/todo.test.ts` cho `parseTodoView`, `todoViewCriteria`, `formatTodoMeta` có `includeDate`), `pnpm test:db` 28/28 DB test xanh (mở rộng `tests/db/todo.test.ts` cho `listTodosForView` với ngày khác, 4 bộ lọc `today`/`upcoming`/`overdue`/`done` mới nhất trước, loại việc xóa mềm và cách ly người dùng A/B), `eslint`, `tsc --noEmit`, `next build` (Partial Prerender), `registry.py check`, `validate.py` đều xanh. Kiểm thử trình duyệt và ảnh chụp thật trong `design/feat-0019/screens/`: đã chụp 9 ảnh thật gồm `todo-filter-390-light.png`, `todo-filter-768-light.png`, `todo-filter-1280-light.png`, `todo-other-date-390-light.png`, `todo-upcoming-390-light.png`, `todo-overdue-empty-390-light.png`, `todo-filter-390-dark.png`, `todo-filter-768-dark.png`, `todo-filter-1280-dark.png`; xác nhận chuyển ngày `‹ Hôm nay ›` đổi URL `?date=2026-11-24` và tiêu đề ngày dài, tạo việc mới ở ngày khác mặc định đúng `2026-11-24`, chọn lọc `Sắp tới` ẩn thanh ngày và tiến độ `x/y` + hiện `"1 việc"` và dòng phụ `"24/11 · 10:00 · 30 phút"`, mở sheet Thêm việc khi có lọc mặc định ngày hôm nay `2026-11-23`, lọc `Quá hạn` rỗng hiện `"Chưa có việc quá hạn"` + `"Xem việc hôm nay"`, lọc `Đã xong` giữ nguyên khi reload/Back và chạm lại chip thì bỏ lọc, URL hỏng `?date=2026-99-99&filter=abcxyz` rơi về mặc định không lỗi, biên `?date=2000-01-01` và `?date=2100-12-31` vô hiệu nút `‹`/`›` (`aria-disabled="true"`); đo kích thước nút `‹`/`›` `44×44px`, nút `Hôm nay` cao `44px`, khoảng cách `8px`, chip lọc cao thị giác `32px` kèm vùng chạm mở rộng `before:-inset-y-1.5` đủ `44px`. Lệch kế hoạch: khi `feat-0019` chuyển sang `done`, `registry.py sync-features` tự động suy diễn `feat:FR-15` thành `active` vì Story 2.3 trong bảng phủ FR đã có ít nhất một task `done` và chưa tạo task mở cho phần sắp xếp thủ công; phần sắp xếp thủ công của Story 2.3 đã được ghi rõ trong `epics.md` để tạo task riêng kế tiếp. Việc còn lại: task phần 2 của Story 2.3 (sắp xếp thủ công Việc: cột `sort_order` + migration, kéo thả trên desktop và cách thay thế trên điện thoại) và Story 2.4 (Việc lặp Routine).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát theo AD-1..9 và checklist bmad-code-review: kiểm chứng parseTodoView với tham số hỏng/biên 2000..2100, listTodosForView lọc trực tiếp ở DB theo ownedBy, ngày mặc định của TodoSheet theo trạng thái URL; 0 phát hiện mở; pnpm test, pnpm test:db, lint, tsc, build, registry check, validate xanh.

