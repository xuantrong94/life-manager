## Mô tả kỹ thuật

- `src/lib/dates.ts`: thêm `formatWeekdayShort(date: string): string` (fn mới, vị trí chuẩn theo locations.md), có Vitest (`tests/unit/dates.test.ts`).
- `src/features/todo/components/TodoDayHeader.tsx` (cmp mới): eyebrow, `h1` ngày ngắn, badge "Hôm nay" luôn chiếm chỗ (`invisible` khi không phải hôm nay), nhận cụm ngày và chip; thay `resolveHeading()` trong `TodoList.tsx` (xóa hàm khi không còn dùng).
- `TodoDateNav.tsx`: thêm prop `disabled` (mờ, `aria-disabled`, bỏ khỏi thứ tự tiêu điểm); luôn render, không ẩn khi lọc; kiểu thanh pill liền khối ở desktop.
- `TodoList.tsx`: bỏ `max-w-[640px]` (nội dung full width), bỏ nút Thêm khỏi header, khung trống nét đứt, tiêu đề "Việc ngày này".
- Chuỗi mới (eyebrow, "Việc ngày này", mô tả theo ngày) vào `src/lib/i18n/vi.ts`; màu, bo góc chỉ dùng token trong `globals.css`.
- Kiểm thử: Vitest cho `formatWeekdayShort`; ảnh chụp thật 390/768/1280 sáng/tối và số đo px (header, tọa độ y hàng chip) lưu `design/<id>/screens/`; không tải Chromium.
