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
