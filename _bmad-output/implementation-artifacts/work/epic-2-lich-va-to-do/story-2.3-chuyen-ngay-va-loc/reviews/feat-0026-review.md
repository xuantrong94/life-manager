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
