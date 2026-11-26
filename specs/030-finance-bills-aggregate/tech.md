Phạm vi: Story 3.8 (FR-11, FR-16, AR7): Hóa đơn trên Lịch và To-do; không migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/features/finance/logic.ts` (thuần, AD-6): `toCalendarItem`, `toTodoItem`, `sortTodoItems`.
2. `src/features/finance/queries.ts`: `listCalendarItems(userId, range)`, `listTodoItems(userId, date)` (ownedBy, múi giờ người dùng); mục `planned` chuyển `active`.
3. `src/features/todo/aggregate.ts`: đăng ký `TODO_HANDLERS.finance` (gọi `payBillAction` với `expense: null`).
4. `src/features/calendar/schema.ts`: `CALENDAR_TYPE_CHIPS` thêm dòng `finance`; `src/app/(site)/calendar/page.tsx` gọi `listCalendarItems` khi chip bật; sửa `CalendarGrid`/`EventList`/`logic.ts` để hợp nhất mục Hóa đơn chỉ đọc theo ngày.
5. `src/app/(site)/todo/page.tsx` và `src/features/todo/components/{TodoList,TodoSortableList,TodoRow,TodoProgress}.tsx`: nhận Việc gộp Hóa đơn, hàng chỉ đọc, mở `BillPaySheet` khi tick, tiến độ x/y, giữ kéo thả cho Việc thường.
6. `src/lib/i18n/vi.ts`: khóa `calendar.types.finance`, `todo.tags.bill`, `todo.bill.*`; không chuỗi cứng; màu bằng token.
7. Kiểm thử: `tests/unit/finance.test.ts`, `tests/unit/todo.test.ts`; `tests/db/finance.test.ts` (listCalendarItems, listTodoItems, cách ly A/B, tick qua payBillAction); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
8. Tài liệu: `epics.md` Story 3.8 ghi đã làm; registry: `fn:listCalendarItems@finance`, `fn:listTodoItems@finance`, `feat:FR-11`, `feat:FR-16` chuyển `planned → active` và mục mới; ghi trong report.
