Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `features/habits/actions.ts`: `listHabitsTodayAction` (chỉ đọc, qua `safeAction`, ngày tính ở máy chủ, gọi `listHabitsToday`).
- `features/habits/components/HabitPickerSheet.tsx` (mới): sheet chọn, đang tải, rỗng, lỗi, mở `HabitLogSheet`.
- `features/habits/components/habit-log-feedback.ts` (mới): `notifyHabitLogSaved` — toast và Hoàn tác dùng chung với `HabitToday`.
- `lib/quick-add.ts`: `resolveQuickAddDate` (hàm thuần thay hai hàm trùng trong `QuickAddSheet`) kèm Vitest.
- Mở rộng `QuickAddSheet`; sửa `QuickAddButton`/`AppShell` nếu cần cho hydration.
- Dùng lại `Sheet`, `HabitLogSheet`, `describePeriodProgress`, `HABIT_ICON_COMPONENTS`, `CARD_COLORS`, `Skeleton`, `useRequireOnline`, `notifyUndo`.
- Chuỗi ở `src/lib/i18n/vi.ts`. Không bảng, không migration, không thư viện mới.
