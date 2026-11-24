+ cmp:TodoDayHeader TodoDayHeader({ date, today, children }): JSX.Element — Header trang /todo chiều cao cố định: eyebrow, ngày ngắn, badge Hôm nay giữ chỗ — src/features/todo/components/TodoDayHeader.tsx
+ fn:formatWeekdayShort formatWeekdayShort(date: string): string — Định dạng 'Thứ Ba, 24/11/2026' bằng Intl vi-VN — src/lib/dates.ts
~ cmp:TodoDateNav — thêm prop disabled, luôn render và giữ chỗ khi lọc
~ cmp:TodoList — dùng TodoDayHeader, bỏ resolveHeading và max-w-[640px], khung trống nét đứt
