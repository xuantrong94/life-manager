## Đã làm
- Chạm, Enter hoặc Space trên ô ngày của `/calendar` mở `DayDetailSheet` (dựng trên `Sheet`: hộp thoại từ 768px, drawer dưới 768px) gồm tiêu đề ngày, số mục, ô nhập nhanh và danh sách Sự kiện + Hóa đơn theo chip lọc.
- `QuickEventInput`: Enter/"Thêm" tạo Sự kiện cả ngày, màu mặc định qua `createEventAction` (`buildQuickEventInput`); thành công xóa ô, giữ focus, toast "Đã thêm …"; tiêu đề trống báo lỗi; mất mạng `aria-disabled` + dòng báo. "Thêm chi tiết" mở `EventSheet` điền sẵn ngày và tiêu đề (prop mới `defaultTitle`).
- `EventList` thành danh sách trong hộp thoại (ghi chú tối đa 3 dòng); bỏ danh sách dưới lưới và nút "Thêm sự kiện" cũ. `CalendarGrid` điều phối hộp thoại, EventSheet thêm/sửa (mở sheet Sự kiện thì đóng hộp thoại, đóng thì mở lại) và `?edit=`.
- Ô trong kỳ đang xem đồng bộ `?date=` bằng `history.replaceState` (không tải lại); ô ngoài tháng chỉ mở chi tiết, giữ địa chỉ.
- Chuỗi mới ở `vi.ts` (`calendar.dayDetail.*`), bỏ 3 chuỗi không còn dùng.

## Kiểm thử
- Vitest: 386/386 (thêm 3 test `buildQuickEventInput`). test:db (Postgres local): 182/182, thêm 2 test nhập nhanh và cách ly người dùng. tsc, eslint, `next build` đạt.
- Trình duyệt (Cốc Cốc, bản build cổng 3100, DB local) ở 390/768/1280: 37 kiểm tra mỗi độ rộng đều PASS (mở/đóng, Esc, Back, Enter/Space, focus trả về ô, nhập nhanh, lỗi tiêu đề trống, Thêm chi tiết, Sửa qua menu rồi quay lại, ?edit=, tắt hết chip, mất mạng, ô ngoài tháng, chữ 200%, không lỗi console).
- Ảnh chụp: `design/feat-0088/screens/` gồm feat-0088-{390,768,1280}-{light,dark}.png và state-offline-*.png.

## Lệch kế hoạch
- Không tạo hàm mới ngoài kế hoạch. Ô ngày đổi từ `Link` sang `button` để chạm mở hộp thoại thay vì điều hướng.
- Code-review do agent tự rà soát diff (không chạy bộ reviewer song song).

## Việc còn lại
- feat-0089: tuần 7 card trên điện thoại.
- Nút "Hôm nay" của toolbar vẫn tính `aria-current` theo ngày máy chủ đến lần điều hướng sau (không ảnh hưởng chức năng).
