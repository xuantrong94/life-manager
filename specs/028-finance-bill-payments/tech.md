Phạm vi: Story 3.6 (FR-23): Trả hóa đơn; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_bill_payments` (chỉ mục duy nhất từng phần, chỉ mục `(user_id, paid_at)`), khóa ngoại cho `fin_transactions.bill_payment_id`; migration `0012` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `BillPaymentRow`, `describeBillPayment`, `isPaidInMonth`; `groupBills` nhận lần trả để điền nhóm `paid`.
3. `src/features/finance/schema.ts`: `payBillSchema`, `undoBillPaymentSchema`.
4. `src/features/finance/queries.ts`: `listBillPaymentsInMonth` (ownedBy).
5. `src/features/finance/actions.ts`: `payBillAction`, `undoBillPaymentAction` (`safeAction` + `requireUser`, giao dịch DB, khóa tư vấn).
6. Giao diện: `src/features/finance/components/BillPaySheet.tsx` (mới), sửa `BillList` (nút Đã trả, menu, nhóm Đã trả, Hoàn tác), `src/app/(site)/finance/page.tsx` (nạp lần trả trong tháng).
7. `src/lib/i18n/vi.ts`: khóa `finance.bills.pay.*`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts`; `tests/db/finance.test.ts` (trả có/không ghi chi, kỳ đã trả bị từ chối, rollback, Hoàn tác, xóa hóa đơn giữ lần trả, cách ly A/B); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.6 ghi đã làm; registry: planned → active và mục mới; ghi trong report.
