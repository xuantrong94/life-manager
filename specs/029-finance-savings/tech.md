Phạm vi: Story 3.7 (FR-24): Mục tiêu tiết kiệm; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_savings_goals`; migration `0013` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `SavingsGoalRow`, `goalStatus`, `groupGoals`, `describeGoal`; `buildFinanceHref` thêm tab `savings`.
3. `src/features/finance/schema.ts`: `FinanceTab` thêm `savings`; `goalSchema`, `updateGoalSchema`, `contributeGoalSchema`, `deleteGoalSchema`.
4. `src/features/finance/queries.ts`: `listSavingsGoals` (ownedBy).
5. `src/features/finance/actions.ts`: `createGoalAction`, `updateGoalAction`, `contributeGoalAction`, `deleteGoalAction` (`safeAction` + `requireUser`, giới hạn 50).
6. Giao diện: `src/features/finance/components/{GoalList,GoalSheet,GoalContributeSheet}.tsx` (mới), sửa `FinanceTabs` (7 tab), `src/app/(site)/finance/page.tsx` (tab savings, skeleton khớp kích thước), tái dùng `EmptyState`, `Sheet`, `ChipRow`, `ProgressBar`.
7. `src/lib/i18n/vi.ts`: khóa `finance.savings.*`, `finance.tabs.savings`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts`; `tests/db/finance.test.ts` (tạo, sửa, góp cộng dồn và song song, xóa, giới hạn 50, vượt 10^13, cách ly A/B); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.7 ghi đã làm; registry: planned → active và mục mới; ghi trong report.
