# Báo cáo rà soát mã nguồn — `feat-0032`

- **Task:** `feat-0032` — Story 3.6: Thu chi — Trả hóa đơn (FR-23)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-25
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Mô hình dữ liệu & Migration (`fin_bill_payments`, AD-9)**:
   - Bảng `fin_bill_payments` trong `src/db/schema.ts` có `id`, `user_id` (FK cascade), `bill_id` (FK `fin_bills` ON DELETE SET NULL), `bill_name` (snapshot tên hóa đơn), `amount_vnd` (`bigint` mode number), `due_date` (`date`), `paid_at` (`timestamptz`), `transaction_id` (FK `fin_transactions` ON DELETE SET NULL) và `created_at`.
   - Đã khai báo chỉ mục duy nhất từng phần `fin_bill_payments_bill_id_due_date_unique` trên `(bill_id, due_date)` khi `bill_id IS NOT NULL`, chỉ mục `(user_id, paid_at)` và khóa ngoại cho cột `fin_transactions.bill_payment_id` → `fin_bill_payments.id` ON DELETE SET NULL.
   - Đã sinh migration `0012_stale_wind_dancer.sql` bằng `drizzle-kit generate` và áp dụng thành công.
2. **Hàm thuần & Schema (`logic.ts`, `schema.ts`, AD-3, AD-4, AD-6)**:
   - `isPaidInMonth(paidAt, month, tz)` kiểm đúng ranh giới tháng theo múi giờ người dùng (`Asia/Ho_Chi_Minh`).
   - `describeBillPayment(payment, today, tz)` ghép nhãn hiển thị (`"Trả DD/MM · kỳ hạn DD/MM · đã ghi chi / bỏ qua ghi chi"`) và nhãn `ariaLabel` đầy đủ.
   - `groupBills(bills, today, payments)` điền nhóm `paid` sắp theo `paidAt` giảm dần.
   - `payBillSchema` và `undoBillPaymentSchema` kiểm tra chặt cả hai chế độ `"Ghi giao dịch"` (`expense != null`) và `"Bỏ qua"` (`expense = null`).
3. **Truy vấn & Server Actions nguyên tử (`queries.ts`, `actions.ts`, AD-1, AD-2)**:
   - `listBillPaymentsInMonth(userId, month, tz)` lọc theo `ownedBy` và múi giờ người dùng, sắp theo `paid_at` giảm dần.
   - `payBillAction` chạy trong một giao dịch DB nguyên tử có khóa tư vấn `pg_advisory_xact_lock`: kiểm Hóa đơn thuộc người dùng, chặn trả trùng cùng một kỳ (`"Kỳ này đã được đánh dấu đã trả"`), ghi lần trả, tùy chọn tạo Giao dịch chi (kiểm Ví & Danh mục chi đang hoạt động thuộc người dùng) và dời `next_due` đúng 1 kỳ qua `nextDueDate`; lỗi bất kỳ giữa chừng đều rollback toàn bộ.
   - `undoBillPaymentAction` kiểm tra `bill.nextDue === nextDueDate(payment.dueDate, bill.recurrence)`, khôi phục `next_due = payment.dueDate`, xóa hẳn Giao dịch chi tạo kèm và xóa lần trả trong một giao dịch DB.
4. **Giao diện, Trợ năng & Đa ngôn ngữ (`BillPaySheet.tsx`, `BillList.tsx`, `vi.ts`, AD-7, AD-8)**:
   - Nút `"Đã trả"` trên mỗi dòng Hóa đơn (cao 44px, `aria-label="Đánh dấu đã trả {name}"`) và trong menu `⋯` mở `BillPaySheet`.
   - `BillPaySheet` điền sẵn số tiền hóa đơn, nhớ Danh mục chi theo từng hóa đơn trên máy, chọn Ví dùng gần nhất và ngày hôm nay, với hai nút `"Ghi giao dịch"` và `"Bỏ qua"`.
   - Sau khi trả, cập nhật vùng `aria-live="polite"` và hiện toast Hoàn tác 6 giây.

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (111/111 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests, `pnpm test:db`): 20/20 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance?tab=bills`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0032/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).
