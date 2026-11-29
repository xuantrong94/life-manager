# Kế hoạch — Story 4.2

1. DB: bảng `habit_logs` (id, user_id → users cascade, habit_id → habits cascade, date, value integer CHECK > 0, note text null CHECK ≤ 200, created_at, updated_at); chỉ mục (user_id, habit_id, date). Migration chỉ thêm bảng. `value` dùng integer (data-model ghi numeric) cho khớp `habits.target_value`.
2. Logic thuần (`features/habits/logic.ts`): `periodProgress(habit, logs, today)` → tổng, mục tiêu, đã đạt; dùng `startOfWeek`, `startOfMonth`. `describePeriodProgress`, `validateHabitLogValue`. `lib/dates.ts`: `formatWeekdayDayMonth` ("Thứ Hai, 30/11").
3. Query `listHabitsToday(userId, today)`: Thói quen chưa lưu trữ + Bản ghi từ mốc sớm nhất giữa đầu năm và đầu tuần chứa hôm nay (tuần đầu năm có thể bắt đầu từ năm trước), kèm ghi chú hôm nay của kiểu đánh dấu.
4. Actions: `logHabitAction` (duration/count/progress), `undoHabitLogAction`, `setHabitCheckAction` (đặt trạng thái tuyệt đối cho hôm nay; ghi chú không truyền thì giữ nguyên; khi bỏ thì trả ghi chú cũ để Hoàn tác). Khóa tư vấn theo người dùng và Thói quen; kiểm chủ sở hữu, kiểu, chưa lưu trữ; ngày do máy chủ tính.
5. UI: `?tab=today|list` (mặc định today), `HabitTabs`, `HabitToday`, `HabitLogSheet`; `HabitList` chỉ còn nội dung tab Danh sách; skeleton riêng từng tab.
6. Kiểm: Vitest, test:db, trình duyệt.
