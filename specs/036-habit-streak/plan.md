# Kế hoạch — Story 4.3

1. Logic thuần: gom tổng Bản ghi (ngày ≤ hôm nay) theo mốc `habitPeriodStart`; tập Kỳ đạt là Kỳ có tổng ≥ mục tiêu. Mốc Kỳ liền trước = `habitPeriodStart(addDays(mốc, -1))`; dừng khi mốc không lùi được. `currentStreak` bắt đầu từ Kỳ hiện tại nếu đạt, ngược lại từ Kỳ liền trước. `longestStreak` là đoạn liên tiếp dài nhất.
2. Query `getHabitDetail`: kiểm mã, đọc Thói quen chưa lưu trữ của người dùng và Bản ghi gộp theo ngày.
3. UI: route `[id]`, `HabitDetail`, lối vào từ hai tab (`?from=list`), skeleton, not-found, error.
4. Action sửa: làm mới cả trang chi tiết.
5. Kiểm: Vitest, test:db, trình duyệt.
