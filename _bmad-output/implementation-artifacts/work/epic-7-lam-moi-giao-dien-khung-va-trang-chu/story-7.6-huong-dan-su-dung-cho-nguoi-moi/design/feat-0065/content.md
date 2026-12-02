# Nội dung hướng dẫn sử dụng (Story 7.6)

## Mở đầu
- Tiêu đề: "Bắt đầu với Life Manager"
- Câu dẫn: "Làm ba bước này để trang chủ bắt đầu hiện số liệu của bạn."

## Biểu tượng
Thẻ bước: biểu tượng 26px trong ô bo góc 12px cỡ 48px, nền `surface-base`, màu `ink-*` của khu vực. Danh sách khu vực: 22px trong ô 40px, nền pastel của khu vực.

## Ba bước
Cả thẻ là liên kết; không có nút CTA. Nút chính duy nhất trên màn hình vẫn là "Thêm nhanh" (hoặc nút "+") của khung.

| Bước | Tiêu đề | Mô tả | Dòng liên kết | Đi tới |
|---|---|---|---|---|
| 1 | Thêm việc hôm nay | Ghi một việc cần làm rồi tick khi xong. | Thêm việc | /todo |
| 2 | Đặt ngân sách tháng | Đặt hạn mức để theo dõi chi tiêu. | Đặt ngân sách | /finance?tab=budgets |
| 3 | Tạo một thói quen | Chọn mẫu Học tập, Đọc sách hoặc tự đặt. | Tạo thói quen | /habits |

## Từng khu vực
| Khu vực | Các bước | Liên kết |
|---|---|---|
| Trang chủ | Khi có dữ liệu, trang chủ hiện việc hôm nay, các thẻ chỉ số, thu chi và lịch tháng. Nút "+" hoặc "Thêm nhanh" thêm việc, sự kiện, giao dịch mà không rời trang. | không có (đang ở trang chủ) |
| Lịch | Thêm sự kiện, chọn lặp lại nếu cần. Xem theo tháng hoặc tuần. Hóa đơn đến hạn cũng hiện trên lịch. | /calendar |
| To-do | Thêm việc, đặt ngày, giờ hoặc lặp lại. Tick khi xong. Dùng các chip để lọc. | /todo |
| Thu chi | Ghi khoản thu, chi. Đặt ngân sách. Thêm hóa đơn định kỳ và đánh dấu đã trả. Theo dõi mục tiêu tiết kiệm. | /finance |
| Thói quen | Tạo thói quen, ghi nhận mỗi ngày, xem tiến độ, chuỗi ngày và biểu đồ nhiệt. | /habits |
| Thực đơn | Lưu công thức, lập thực đơn tuần, tạo danh sách đi chợ. Có thể nấu cùng nhau trong một Phòng. | /meals |
