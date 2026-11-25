Phạm vi: Story 3.5 (FR-22): Hóa đơn định kỳ; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_bills` (chỉ mục `(user_id, next_due)`); migration `0011` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `BillRow`, `nextDueDate`, `groupBills`, `describeBill`; `buildFinanceHref` thêm tab `bills`.
3. `src/features/finance/schema.ts`: `FinanceTab` thêm `bills`; `billSchema`, `updateBillSchema`, `deleteBillSchema`.
4. `src/features/finance/queries.ts`: `listBills` (ownedBy).
5. `src/features/finance/actions.ts`: `createBillAction`, `updateBillAction`, `deleteBillAction` (`safeAction` + `requireUser`, giới hạn 100).
6. Giao diện: `src/features/finance/components/{BillList,BillSheet}.tsx` (mới), sửa `FinanceTabs` (6 tab), `src/app/(site)/finance/page.tsx` (tab bills, skeleton khớp kích thước), tái dùng `EmptyState`, `Sheet`, `ChipRow`.
7. `src/lib/i18n/vi.ts`: khóa `finance.bills.*`, `finance.tabs.bills`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts` (nextDueDate, groupBills, describeBill, tab, schema); `tests/db/finance.test.ts` (tạo, sửa, xóa, giới hạn 100, cách ly A/B); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.5 ghi đã làm; registry: planned → active và mục mới; ghi trong report.
