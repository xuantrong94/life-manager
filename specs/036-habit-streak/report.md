**Đã làm:** trang `/habits/[id]` (tiến độ Kỳ, chuỗi hiện tại và dài nhất, nút Sửa), trang không tìm thấy, trang lỗi có Thử lại, skeleton; lối vào từ hai tab; hàm `currentStreak`, `longestStreak`; query `getHabitDetail`. Không đổi schema.

**Lệch kế hoạch:** đây là route động đầu tiên nên build lỗi ở các component trong layout gọi `usePathname`. Đã sửa thêm `TabBar`, `SideNav` (bọc Suspense) và `QuickAddSheet`, `TransactionSheet` (đọc đường dẫn lúc bấm). Đăng ký thêm `cmp:HabitBackLink`, `type:HabitDetailData`, `fn:habitTabHref`, `fn:habitDetailHref`.

**Kiểm thử:** Vitest 193 đạt, test:db 95 đạt, tsc, eslint, build đạt. Playwright (Cốc Cốc) trên localhost với tài khoản thử đã xóa sau khi kiểm: lối vào và quay lại bằng Enter, vùng chạm 44px, sửa mục tiêu thì số liệu đổi, mất mạng khóa nút Sửa, không tìm thấy (mã sai, không tồn tại, người khác), trang lỗi về đúng tab và Thử lại tải được, không tràn ngang ở chữ 200% (375, 390px). Ảnh ở `design/feat-0040/screens/` (390, 768, 1280 × light, dark) và `screens/skeleton/` (light); skeleton hai tab chụp bằng cách tạm làm chậm trang rồi hoàn nguyên. Chưa kiểm bằng trình đọc màn hình, forced-colors và trên bản production.

**Việc còn lại:** xem `deferred-work.md`, mục code review of feat-0040.
