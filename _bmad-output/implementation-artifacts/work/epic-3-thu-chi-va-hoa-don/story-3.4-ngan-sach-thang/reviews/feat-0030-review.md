# Báo cáo rà soát mã nguồn — `feat-0030`

- **Task:** `feat-0030` — Story 3.4: Thu chi — Ngân sách tháng (FR-20, UX-DR7, UX-DR10)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-25
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Mô hình dữ liệu & Migration (`fin_budgets`, AD-9)**:
   - Bảng `fin_budgets` trong `src/db/schema.ts` có `id`, `user_id` (FK cascade), `month` (`date`, ngày 1 của tháng), `category_id` (FK restrict → `fin_categories`, `null` = hạn mức Tổng), `limit_vnd` (`bigint` mode number) và timestamps.
   - Đã khai báo 2 chỉ mục duy nhất từng phần (`fin_budgets_user_id_month_total_unique` khi `category_id IS NULL` và `fin_budgets_user_id_month_category_unique` khi `category_id IS NOT NULL`) cùng chỉ mục `(user_id, month)`, sinh migration `0010_windy_jigsaw.sql` bằng `drizzle-kit generate`.
2. **Hàm thuần & Schema (`logic.ts`, `schema.ts`, AD-3, AD-6)**:
   - `budgetStatus(spent, limit)` tính bằng số học nguyên `BigInt`: trả đúng `percent`, `over = spent > limit` (khi `spent === limit` thì `over = false`), `overBy` và `remaining`.
   - `describeBudget(row)` ghép nhãn hiển thị rút gọn (`"Đã chi X / Y"`, `"Còn lại Z"` / `"Vượt Z"`) và nhãn đầy đủ cho trình đọc màn hình (`.sr-only`).
   - `parseFinanceTab` nhận `tab=budgets`, `buildFinanceHref` giữ `month` trên tab `budgets` (bỏ lọc Danh mục/Ví).
3. **Truy vấn & Server Actions (`queries.ts`, `actions.ts`, AD-1, AD-2)**:
   - `getBudgetsForMonth(userId, month)` tổng hợp `spentVnd` trong SQL trên mọi Ví từ các Giao dịch chi chưa xóa mềm của tháng đó, luôn kiểm tra `ownedBy`.
   - `setBudgetAction` upsert tuyệt đối trong giao dịch có khóa tư vấn `pg_advisory_xact_lock`, chỉ nhận Danh mục chi thuộc người dùng (chặn Danh mục thu và Danh mục đã ẩn khi đặt mới, nhưng vẫn cho phép sửa/bỏ hạn mức đã có của Danh mục sau đó bị ẩn).
   - `removeBudgetAction` xóa hẳn dòng hạn mức và trả `previousLimitVnd` để nút Hoàn tác 6 giây đặt lại đúng hạn mức cũ.
   - `copyBudgetsFromPreviousMonthAction` sao chép các hạn mức còn thiếu từ tháng liền trước trong một giao dịch DB, không ghi đè hạn mức đã có, idempotent khi gọi lặp.
4. **Giao diện, Trợ năng & Đa ngôn ngữ (`BudgetList.tsx`, `BudgetSheet.tsx`, `FinanceTabs.tsx`, `vi.ts`, AD-7, AD-8)**:
   - `FinanceTabs` hiển thị 5 tab (`Tổng quan`, `Giao dịch`, `Ngân sách`, `Ví`, `Danh mục`) trong `ChipRow` cuộn ngang không xuống dòng ở 375px/390px, chiều cao 44px, `aria-current="page"`.
   - `BudgetList` hiển thị thẻ `"Tổng ngân sách"` (`bg-card-blue`) ở đầu, danh sách Danh mục chi có hạn mức kèm `ProgressBar` (đổi `bg-danger` và nhãn `"Vượt …"` màu `text-danger font-semibold` khi vượt), menu `⋯` (`Sửa hạn mức` / `Bỏ hạn mức` + Hoàn tác 6 giây) và nút `"Sao chép từ tháng trước"`.
   - Mọi chuỗi văn bản đều qua `src/lib/i18n/vi.ts`, dùng token màu CSS (không mã hex cứng).

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (105/105 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests, `pnpm test:db`): 14/14 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance?tab=budgets`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0030/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).
