---
title: Trang chủ — thành phần và nhiệm vụ
status: draft
created: 2026-12-02
---

# Trang chủ: thành phần và nhiệm vụ

Đầu bài để thiết kế một giao diện khác. Tài liệu chỉ nói mỗi thành phần phải làm gì; hình thức, màu và bố cục để người thiết kế quyết định.

Sản phẩm: **Life Manager**, website tiếng Việt quản lý đời sống cá nhân, nhiều người dùng, ưu tiên điện thoại.

Mục đích trang chủ: người dùng mở lên biết ngay hôm nay cần làm gì, tình hình các khu vực ra sao, và đi tới hoặc thêm mới thật nhanh.

## 1. Điều hướng và thao tác toàn cục (có ở mọi trang)

| # | Thành phần | Nhiệm vụ | Hành động |
|---|---|---|---|
| 1.1 | Điều hướng chính | Chuyển giữa Trang chủ, Lịch, To-do, Thu chi, Thói quen, Thực đơn, Ghi chú, Tìm kiếm, Cài đặt; cho biết đang ở đâu | Chọn khu vực. Trên điện thoại hiện có 4 mục cố định và mục "Thêm" chứa phần còn lại |
| 1.2 | Lối vào tìm kiếm | Tìm dữ liệu từ bất kỳ trang nào | Mở trang Tìm kiếm |
| 1.3 | Nút thêm nhanh | Thêm dữ liệu mà không rời trang | Mở menu thêm nhanh |
| 1.4 | Menu thêm nhanh | Chọn loại cần thêm: Việc, Sự kiện, Giao dịch, Ghi nhận thói quen, Ghi chú | Mở biểu mẫu tương ứng, ngày mặc định là hôm nay hoặc ngày đang xem. Hai loại cuối chưa có biểu mẫu |
| 1.5 | Thông tin người dùng | Cho biết đang đăng nhập tài khoản nào | — |
| 1.6 | Đăng xuất | Kết thúc phiên | Đăng xuất |
| 1.7 | Báo mất mạng | Báo không có kết nối và rằng thao tác ghi bị chặn | Tự hiện, tự ẩn |

## 2. Lời chào

| # | Thành phần | Nhiệm vụ | Dữ liệu |
|---|---|---|---|
| 2.1 | Câu chào | Đón người dùng theo thời điểm trong ngày | Buổi (sáng 5–11, trưa 11–14, chiều 14–18, tối 18–22, khuya còn lại) và tên hiển thị |
| 2.2 | Ngày hôm nay | Định vị thời gian | Thứ, ngày, tháng, năm bằng tiếng Việt |

## 3. Tóm tắt các khu vực

Nhiệm vụ chung: mỗi khu vực một bản tóm tắt, chạm vào để đi tới khu vực đó.

| # | Thành phần | Nhiệm vụ | Dữ liệu | Khi chưa có dữ liệu | Đi tới |
|---|---|---|---|---|---|
| 3.1 | Tóm tắt Thu chi | Tháng này đã chi bao nhiêu, còn trong ngân sách không | Tổng chi tháng; ngân sách tháng và tiến độ, kể cả vượt (nếu đặt); tổng thu (nếu > 0) | Chưa có giao dịch và chưa đặt ngân sách | Thu chi |
| 3.2 | Tóm tắt Thói quen | Tiến độ thói quen học tập trong kỳ | Tên thói quen, kỳ, đã đạt so với mục tiêu, đơn vị | Chưa có thói quen mẫu Học tập | Thói quen đó; khi rỗng là trang Thói quen |
| 3.3 | Tóm tắt Thực đơn | Tối nay ăn gì, đi chợ tới đâu | Món bữa tối hôm nay; số mục đã mua trên tổng; tên Phòng nếu nấu chung | Không có món tối và không có danh sách đi chợ cho hôm nay | Thực đơn tuần (của mình hoặc của Phòng) |

## 4. To-do hôm nay

| # | Thành phần | Nhiệm vụ | Dữ liệu và quy tắc | Hành động |
|---|---|---|---|---|
| 4.1 | Tiến độ ngày | Cho biết đã xong bao nhiêu | "x/y việc đã xong", tính cả hóa đơn gộp | — |
| 4.2 | Danh sách việc | Cho biết hôm nay phải làm gì | Tối đa 8 mục | — |
| 4.3 | Dòng Việc | Thể hiện một việc và cho đánh dấu xong | Tên, giờ hoặc "Cả ngày", trạng thái xong | Tick, bỏ tick; kết quả hiện ngay, lỗi thì báo và trả lại |
| 4.4 | Dòng hóa đơn gộp | Nhắc hóa đơn đến hạn trong cùng danh sách | Tên, nguồn là Hóa đơn, trạng thái đã trả | Không tick tại đây; chạm để mở nơi xử lý |
| 4.5 | Xem tất cả | Đi tới danh sách đầy đủ | Số việc còn lại khi hơn 8 | Mở To-do |
| 4.6 | Lời mời khi rỗng | Báo hôm nay chưa có việc và gợi ý bắt đầu | — | Mở To-do để thêm việc đầu tiên |

## 5. Lịch tháng thu gọn

| # | Thành phần | Nhiệm vụ | Dữ liệu và quy tắc | Hành động |
|---|---|---|---|---|
| 5.1 | Tên tháng | Cho biết đang xem tháng nào | Chỉ tháng hiện tại, không chuyển tháng tại đây | — |
| 5.2 | Lưới ngày | Nhìn nhanh cả tháng | 42 ngày, tuần bắt đầu thứ Hai; phân biệt hôm nay và ngày ngoài tháng | Chạm ngày để mở Lịch ở ngày đó |
| 5.3 | Dấu mục lịch | Cho biết ngày nào có gì | Hai loại: Sự kiện, Hóa đơn | — |
| 5.4 | Chú giải và gợi ý | Giải thích dấu và cách dùng | — | — |
| 5.5 | Mở Lịch | Đi tới lịch đầy đủ | — | Mở Lịch |

## 6. Trạng thái hệ thống

| # | Thành phần | Nhiệm vụ |
|---|---|---|
| 6.1 | Khung chờ | Giữ chỗ khi từng khối đang tải, có hình dạng gần với nội dung thật |
| 6.2 | Khối lỗi | Nói khối nào chưa tải được, có nút "Thử lại"; một khối lỗi không làm hỏng khối khác |
| 6.3 | Thông báo ngắn | Báo kết quả hoặc lỗi của thao tác |

## 7. Yêu cầu giao diện mới phải giữ

- Chữ tiếng Việt có dấu; ưu tiên điện thoại, dùng được ở tablet và desktop.
- Có chế độ sáng và tối.
- Vùng chạm tối thiểu 44×44px; dùng được bằng bàn phím; nút chỉ có biểu tượng phải có nhãn đọc được.
- Tương phản chữ tối thiểu 4,5:1; trạng thái không chỉ phân biệt bằng màu; thanh tiến độ luôn kèm chữ.
- Khu vực chưa có dữ liệu hiện lời nhắn, không hiện số 0.
- Mất mạng thì chặn thao tác ghi.

## 8. Chưa có trên trang chủ

Tóm tắt Ghi chú và dòng Sách trong thẻ Thói quen đã được hoãn tới khi xong các story liên quan (epics.md, Story 6.2). Nên chừa chỗ nếu muốn thiết kế trước.
