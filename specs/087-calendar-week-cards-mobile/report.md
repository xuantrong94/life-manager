## Đã làm
- Dưới 768px `/calendar` thay lưới bằng `CalendarWeekCards`: 7 card T2 → CN của tuần chứa ngày đang xem; mỗi card có thứ + số ngày, tối đa 3 mục (thanh màu, giờ/"Cả ngày"/"Hóa đơn", tiêu đề) + "+n mục" hoặc "Trống"; hôm nay nền `card-green` viền accent. Chạm, Enter hoặc Space mở `DayDetailSheet` của feat-0088.
- `summarizeDayItems` (hàm thuần) dựng dòng tóm tắt; dữ liệu dùng lại `eventsByDate`/`billsByDate` đã tải, không thêm truy vấn.
- `CalendarToolbar` thành client component; điện thoại có ‹ tuần trước · `DatePicker` · tuần sau › (44px) và liên kết chữ "Hôm nay", ẩn Tháng/Tuần. Phụ đề điện thoại là khoảng tuần; khung chờ điện thoại là 7 card.
- Chọn bố cục bằng CSS (`md:hidden` / `hidden md:block`), không đọc độ rộng ở máy chủ.

## Kiểm thử
- Vitest 389/389 (thêm 3 test `summarizeDayItems`); test:db (Postgres local) 183/183, thêm test đọc tuần qua biên tháng và cách ly người dùng; tsc, eslint, `next build` đạt.
- Trình duyệt (Cốc Cốc, bản build cổng 3100, DB local): 390 — 25 kiểm tra PASS (7 card, Trống, +n mục, giờ, ẩn Tháng/Tuần, ô chọn ngày, ‹ › qua tháng và năm, Hôm nay, ?view=week, biên 2100, đổi độ rộng qua 768 giữ ngày, chạm/Enter mở drawer, nhập nhanh cập nhật card, focus trả về card, chữ 200%, vùng chạm ≥ 44px, không lỗi console); 768/1280 — lưới và chi tiết ngày giữ nguyên. Hồi quy feat-0088 ở 768/1280 đều PASS.
- Ảnh chụp: `design/feat-0089/screens/` gồm feat-0089-{390,768,1280}-{light,dark}.png.

## Lệch kế hoạch
- Hệ thống dùng nút 36px dưới 640px; khối điều khiển tuần trên điện thoại được nâng riêng lên 44px theo tiêu chí đã chốt.
- Lưới (kể cả chấm màu điện thoại cũ) chỉ hiện từ 768px; phần chấm màu để nguyên trong mã, không còn hiển thị.
- Code-review do agent tự rà soát diff (không chạy bộ reviewer song song).

## Việc còn lại
- Không có.
