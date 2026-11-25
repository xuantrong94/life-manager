# Báo cáo rà soát mã nguồn — `feat-0031`

- **Task:** `feat-0031` — Story 3.5: Thu chi — Hóa đơn định kỳ (FR-22, AR8)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-25
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Mô hình dữ liệu & Migration (`fin_bills`, AD-9)**:
   - Bảng `fin_bills` trong `src/db/schema.ts` có `id`, `user_id` (FK cascade), `name` (`text`), `amount_vnd` (`bigint` mode number), `recurrence` (`text`: `weekly|monthly|yearly`), `next_due` (`date`), `note` (`text` nullable) và timestamps, kèm chỉ mục `(user_id, next_due)`.
   - Đã sinh migration `0011_light_ender_wiggin.sql` bằng `drizzle-kit generate` và áp dụng thành công.
2. **Hàm thuần & Schema (`logic.ts`, `schema.ts`, AD-3, AD-6)**:
   - `nextDueDate(due, recurrence, anchorDay?)`: cộng 7 ngày cho `weekly`, +1 tháng kẹp ngày cuối tháng (28/29/30/31) và giữ `anchorDay` cho `monthly`, +1 năm (29/02 năm nhuận → 28/02 năm thường) cho `yearly`, kẹp trong `"2000-01-01".."2100-12-31"`.
   - `groupBills(bills, today)` chia thành `overdue` (`nextDue < today`), `upcoming` (`nextDue >= today`), `paid` (rỗng đến Story 3.6), mỗi nhóm sắp theo `nextDue` tăng dần rồi `name` tăng dần.
   - `describeBill(bill, today)` ghép nhãn trạng thái chữ (`"Trễ n ngày"`, `"Hôm nay"`, `"Còn n ngày"`), dòng phụ chu kỳ + hạn (`"Hằng tháng · hạn 27/11"`), số tiền `formatVnd` và nhãn `ariaLabel` đầy đủ.
   - `billSchema`, `updateBillSchema`, `deleteBillSchema` kiểm tên 1..60 ký tự, số tiền nguyên 1..10^13 đồng, chu kỳ `weekly|monthly|yearly`, hạn kế tiếp hợp lệ và ghi chú ≤ 200 ký tự.
3. **Truy vấn & Server Actions (`queries.ts`, `actions.ts`, AD-1, AD-2)**:
   - `listBills(userId)` lọc theo `ownedBy(finBills, userId)`, sắp theo `next_due` tăng dần.
   - `createBillAction` kiểm giới hạn tối đa 100 Hóa đơn trên mỗi người dùng trong giao dịch DB có khóa tư vấn `pg_advisory_xact_lock`.
   - `updateBillAction` và `deleteBillAction` kiểm tra `ownedById`, xóa hẳn dòng và trả về bản ghi cũ để nút Hoàn tác 6 giây tạo lại đúng dữ liệu.
4. **Giao diện, Trợ năng & Đa ngôn ngữ (`BillList.tsx`, `BillSheet.tsx`, `FinanceTabs.tsx`, `vi.ts`, AD-7, AD-8)**:
   - `FinanceTabs` hiển thị 6 tab (`Tổng quan`, `Giao dịch`, `Ngân sách`, `Hóa đơn`, `Ví`, `Danh mục`) trong `ChipRow` cuộn ngang không xuống dòng ở 375px/390px, chiều cao 44px, `aria-current="page"`.
   - `BillList` hiển thị 3 nhóm (`Quá hạn` đứng đầu với nhãn chữ `"Trễ n ngày"` màu `text-danger font-semibold`, `Sắp đến hạn`, `Đã trả`), menu `⋯` (`Sửa hóa đơn` / `Xóa hóa đơn` + Hoàn tác 6 giây) và `EmptyState` khi chưa có hóa đơn.
   - Mọi chuỗi văn bản đều qua `src/lib/i18n/vi.ts`, dùng token màu CSS (không mã hex cứng).

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (108/108 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests, `pnpm test:db`): 17/17 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance?tab=bills`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0031/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).
