# Báo cáo rà soát mã nguồn — `feat-0028` (Story 3.2: Ghi Giao dịch)

- **Task:** `feat-0028` — Thu chi: Ghi Giao dịch (nút `+`, sheet ghi nhanh, tab Giao dịch, sửa, xóa mềm và Hoàn tác)
- **Story / Epic:** `epic-3-thu-chi-va-hoa-don` / `story-3.2-ghi-giao-dich`
- **FR:** `FR-18`
- **Người rà soát:** `bmad-code-review`
- **Kết luận:** **PASS** (`open_findings = 0`)

## 1. Đã làm gì & Đối chiếu Constitution (AD-1…AD-9)
1. **Database & Migration (AD-9):**
   - Tạo bảng `fin_transactions` (`id`, `user_id` fk cascade, `account_id` fk → `fin_accounts`, `category_id` fk → `fin_categories`, `kind`, `amount_vnd bigint` mode number, `date`, `note`, `bill_payment_id`, `deleted_at`, timestamps) kèm 2 chỉ mục `(user_id, date)` và `(user_id, category_id, date)` trong `src/db/schema.ts`.
   - Sinh và áp dụng migration `src/db/migrations/0009_volatile_hulk.sql`.
   - Cập nhật `data-model.md` và `epics.md` (Story 3.2).
2. **Logic thuần & Schema (`src/features/finance/logic.ts`, `src/features/finance/schema.ts`, AD-3, AD-6):**
   - Bổ sung `TransactionRecord`, `formatAmountInput` (chèn chấm phân cách nghìn khi gõ/dán), `signedAmount` (`"-45.000đ"`, `"+17.600.000đ"`), `groupTransactionsByDate` (nhóm theo ngày giảm dần, cùng ngày theo `createdAt` giảm dần), `categoryMatchesKind`, `pickDefaultWalletId`.
   - Bổ sung `transactionSchema`, `updateTransactionSchema` (số tiền nguyên `1..10^13` đọc qua `parseVnd`, ngày `2000-01-01..2100-12-31`, ghi chú `<= 200` ký tự) và mở rộng `parseFinanceTab` / `FinanceTab` thêm `"transactions"`.
3. **Truy vấn & Server Actions (`src/features/finance/queries.ts`, `src/features/finance/actions.ts`, AD-1, AD-2):**
   - `listTransactions(userId, limit = 50)` lọc `ownedBy` + `isNull(finTransactions.deletedAt)`, nối `fin_accounts` và `fin_categories` của chính người dùng đó, sắp theo `date` giảm dần rồi `created_at` giảm dần.
   - `createTransactionAction`, `updateTransactionAction`, `deleteTransactionAction`, `restoreTransactionAction` dùng `safeAction` + `ownedById`, kiểm khớp loại Danh mục với Giao dịch, không cho chọn mới Danh mục/Ví đã ẩn nhưng cho phép giữ nguyên mục đã ẩn khi sửa Giao dịch cũ.
4. **Giao diện, Nút `+` & Chuỗi tiếng Việt (`src/features/finance/components/`, `src/components/shared/QuickAddSheet.tsx`, `src/lib/notify.ts`, `src/lib/i18n/vi.ts`, AD-7, AD-8):**
   - Bổ sung `notifyAction` trong `src/lib/notify.ts` cho toast 4 giây kèm nút hành động (`"Đã lưu giao dịch · Xem"`).
   - Dựng `TransactionSheet.tsx` (ghi nhanh ≤ 3 thao tác: ô Số tiền `inputMode="numeric"` tự focus + chạm chip Danh mục + bấm Lưu; mặc định Chi, Ví gần nhất còn hoạt động và hôm nay), `TransactionList.tsx` và `TransactionRowMenu.tsx` (xóa mềm kèm toast Hoàn tác 6 giây).
   - Mở rộng `FinanceTabs.tsx`, `src/app/(site)/finance/page.tsx` và `QuickAddSheet.tsx` (mục `"Giao dịch"` mở `TransactionSheet` ngay tại trang đang xem).

## 2. Kết quả kiểm thử & Ảnh chụp màn hình (`screens/`)
- **Unit tests (`pnpm test` / `vitest run`):** 14 file, 97/97 test PASS (gồm `formatAmountInput`, `signedAmount`, `groupTransactionsByDate`, `categoryMatchesKind`, `pickDefaultWalletId`, `transactionSchema`, `updateTransactionSchema`, `parseFinanceTab`).
- **DB integration tests (`pnpm test:db` / `vitest run -c vitest.db.config.mts`):** 5 file, 48/48 test PASS (gồm tạo/sửa/xóa mềm/khôi phục Giao dịch, lưu số tiền `bigint` tới `10^13`, kiểm khớp loại thu/chi, chặn chọn mới mục đã ẩn nhưng giữ khi sửa, thứ tự 50 gần nhất, cách ly dữ liệu giữa người dùng A và B).
- **Lint & Typecheck (`eslint .`, `tsc --noEmit`):** PASS, 0 lỗi.
- **Registry & Task validation (`registry.py check`, `validate.py`):** PASS, 100% khớp mã nguồn.
- **Kiểm tra trình duyệt & Ảnh chụp (`design/feat-0028/screens/`):** Đã xác minh luồng ghi nhanh ≤ 3 thao tác từ `/todo` kèm toast `"Đã lưu giao dịch · Xem"`, tab Giao dịch `/finance?tab=transactions`, sửa, xóa mềm kèm Hoàn tác 6 giây và lưu đủ 6 ảnh chụp màn hình (`390x844`, `768x800`, `1280x800` × `light`/`dark`) trong `design/feat-0028/screens/`.

## 3. Lệch kế hoạch & Việc còn lại
- **Lệch kế hoạch:** Không có.
- **Việc còn lại:** Không có (Story 3.2 đã hoàn thành).
- **Phát hiện còn mở (Open Findings):** `0`.
