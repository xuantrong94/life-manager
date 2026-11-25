Phạm vi: Story 3.4 (FR-20, UX-DR7, UX-DR10): ngân sách tháng tổng và theo Danh mục; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_budgets` (kèm hai chỉ mục duy nhất từng phần và chỉ mục `(user_id, month)`); migration `0010` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `BudgetRow`, `budgetStatus`, `describeBudget`; `buildFinanceHref` thêm tab `budgets`.
3. `src/features/finance/schema.ts`: `FinanceTab` thêm `budgets`; `parseFinanceTab`; `budgetSchema`, `removeBudgetSchema`, `copyBudgetsSchema`.
4. `src/features/finance/queries.ts`: `getBudgetsForMonth` (SQL tổng hợp chi, ownedBy).
5. `src/features/finance/actions.ts`: `setBudgetAction`, `removeBudgetAction`, `copyBudgetsFromPreviousMonthAction` (`safeAction` + `requireUser`, upsert tuyệt đối, kiểm Danh mục).
6. Giao diện: `src/features/finance/components/{BudgetList,BudgetSheet}.tsx` (mới), sửa `FinanceTabs` (5 tab trong `ChipRow`), `src/app/(site)/finance/page.tsx` (tab budgets, skeleton khớp kích thước), tái dùng `FinanceMonthNav`, `ProgressBar`, `EmptyState`, `Sheet`.
7. `src/lib/i18n/vi.ts`: khóa `finance.budgets.*`, `finance.tabs.budgets`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts` (budgetStatus, describeBudget, tab, schema); `tests/db/finance.test.ts` (đặt/upsert tổng và Danh mục, bỏ, Sao chép idempotent, đã chi đúng, cách ly A/B, Danh mục không hợp lệ bị từ chối); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.4 ghi đã làm; registry: planned → active và mục mới; ghi trong report.
