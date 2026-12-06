Tên mới là đề xuất; đổi tên thì sửa registry-changes trước khi ghi registry.

- `src/features/calendar/components/DayDetailSheet.tsx` (mới): bọc `cmp:Sheet`, nhận ngày, Sự kiện, Hóa đơn, cờ tắt hết chip; chứa `QuickEventInput` và danh sách (tách phần hàng từ `EventList`).
- `src/features/calendar/components/QuickEventInput.tsx` (mới): ô tiêu đề + nút "Thêm", gọi `createEventAction` với cả ngày một ngày, màu mặc định đầu `EVENT_COLORS`; `requiresOnline`; liên kết "Thêm chi tiết" mở `EventSheet` có `initialTitle`, `initialDate`.
- `EventList.tsx`: thành danh sách thuần dùng trong hộp thoại (thêm ghi chú 3 dòng, nhãn "Hóa đơn"); bỏ nút "Thêm sự kiện" và vị trí dưới lưới; `useEditFromUrl` chuyển lên trang/hộp thoại để `?edit=` vẫn mở sheet sửa.
- `CalendarGrid.tsx`: chạm/Enter/Space ô trong phạm vi mở hộp thoại (callback) đồng thời đồng bộ `?date=` bằng thay thế; trả focus về ô khi đóng.
- `EventSheet.tsx`: thêm prop giá trị điền sẵn (tiêu đề, ngày bắt đầu).
- `src/app/(site)/calendar/page.tsx`: bỏ `EventList` dưới lưới, truyền dữ liệu ngày vào client wrapper.
- Hàm thuần nếu cần: `buildQuickEventInput(title, date)` trong `calendar/logic.ts` kèm Vitest.
- Chuỗi ở `src/lib/i18n/vi.ts` (AD-8); chỉ token màu (AD-7). Không bảng, không migration, không thư viện mới.
