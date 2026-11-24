Phạm vi: Story 3.2 (FR-18, UX-DR8): ghi, sửa, xóa mềm Giao dịch; không thêm dependency; có migration. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_transactions` (kèm `deleted_at`, chỉ mục); migration `0009` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `TransactionRecord`, `formatAmountInput`, `signedAmount`, `groupTransactionsByDate`, `categoryMatchesKind`, `pickDefaultWalletId`.
3. `src/features/finance/schema.ts`: `transactionSchema`, `updateTransactionSchema`, `transactionIdSchema`; `parseFinanceTab` thêm `transactions`; `FinanceTab` thêm khóa.
4. `src/features/finance/queries.ts`: `listTransactions(userId, limit)` (ownedBy, chưa xóa mềm, kèm Danh mục/Ví).
5. `src/features/finance/actions.ts`: `createTransactionAction`, `updateTransactionAction`, `deleteTransactionAction`, `restoreTransactionAction` (`safeAction` + `requireUser`, ownedById, khớp loại, không chọn mới mục ẩn), `revalidatePath("/finance")`.
6. `src/lib/notify.ts`: `notifyAction(message, label, onClick)` (toast 4 giây có nút hành động).
7. Giao diện: `src/features/finance/components/{TransactionSheet,TransactionList,TransactionRowMenu}.tsx`, sửa `FinanceTabs` (tab Giao dịch), `src/app/(site)/finance/page.tsx` (tab transactions), `src/components/shared/QuickAddSheet.tsx` (nhánh transaction), tái dùng `Sheet`, `Chip`, `EmptyState`, `DropdownMenu`, `OnlineProvider`.
8. `src/lib/i18n/vi.ts`: khóa `finance.transactions.*`, `finance.errors.*`, `finance.toasts.*`; không chuỗi cứng; màu bằng token.
9. Kiểm thử: `tests/unit/finance.test.ts` (mở rộng), `tests/db/finance.test.ts` (mở rộng: tạo, sửa, xóa mềm, khôi phục, cách ly A/B, id lạ, sai loại, mục ẩn, thứ tự 50 gần nhất, bigint); trình duyệt sáng/tối 375/1280, ghi ≤ 3 thao tác từ trang khác, sửa, xóa, Hoàn tác, đo tương phản, chữ 200%; registry check; validate.
10. Tài liệu: `data-model.md` ghi `deleted_at` của `fin_transactions`; `epics.md` Story 3.2 ghi đã làm; registry: planned → active và mục mới.
