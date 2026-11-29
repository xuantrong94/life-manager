# Đặc tả: Ghi nhận nhanh Thói quen (Story 4.2, FR-27)

**Trạng thái:** đã làm rõ (5 vòng, xem qa.md), mockup đã được xem và chốt.

## Kịch bản chính
1. Mở `/habits`, tab "Hôm nay" (mặc định) liệt kê mọi Thói quen chưa lưu trữ, thứ tự không đổi; tab "Danh sách" giữ chức năng của Story 4.1.
2. Chạm một lần để ghi cho hôm nay; số tiến độ đổi ngay, có toast Hoàn tác 6 giây.
3. Bấm "Ghi chú" để mở sheet nhập số lượng và ghi chú.

## Yêu cầu
- FR-001: Nút ghi nhanh theo Kiểu theo dõi: đánh dấu ("Đánh dấu" / "Đã xong"), thời lượng ("+15 phút", "+30 phút"), đếm và tiến độ ("+1 <đơn vị>").
- FR-002: Mỗi lần ghi tạo một Bản ghi gắn đúng Thói quen và người dùng, ngày là hôm nay theo múi giờ người dùng do máy chủ xác định. Không ghi bù.
- FR-003: Kiểu đánh dấu có tối đa 1 Bản ghi mỗi ngày, kể cả khi hai yêu cầu chạy đồng thời. Chạm lại khi "Đã xong" thì bỏ Bản ghi hôm nay.
- FR-004: Sau mỗi lần ghi hoặc bỏ đánh dấu có Hoàn tác 6 giây; bỏ đánh dấu rồi Hoàn tác thì khôi phục cả ghi chú. Chỉ có một toast nên chỉ hoàn tác được lần gần nhất.
- FR-005: Sheet Ghi chú: ô số lượng điền sẵn (30 phút hoặc 1 đơn vị), số nguyên 1–1440 phút hoặc 1–10.000 đơn vị; kiểu đánh dấu không có ô số; ghi chú tùy chọn tối đa 200 ký tự.
- FR-006: Kiểu đánh dấu đã xong hôm nay: sheet điền sẵn ghi chú, Lưu thì cập nhật Bản ghi hôm nay.
- FR-007: Tiến độ là tổng của Kỳ hiện tại (hôm nay, tuần bắt đầu thứ Hai, tháng, năm). Kiểu thời lượng hiện theo giờ khi mục tiêu tròn giờ (tối đa 2 chữ số thập phân, dấu phẩy), ngược lại theo phút. Đạt mục tiêu thì có nhãn "Đã đạt", vẫn ghi thêm được, vạch dừng ở 100% và giữ màu thẻ, nhãn ghi số thật.
- FR-008: Đang lưu thì khóa các nút của hàng đó; lỗi thì trả số cũ, báo lỗi, giữ dữ liệu đã nhập trong sheet; mất mạng thì chặn ghi.
- FR-009: Người dùng không đọc, ghi, hoàn tác được Bản ghi của người khác; không ghi được vào Thói quen đã lưu trữ.
- FR-010: Rỗng, skeleton (riêng cho từng tab), sáng/tối, bàn phím, vùng chạm 44px, nhãn trình đọc màn hình kèm tên Thói quen, tiến độ được thông báo khi đổi, không tràn ngang ở chữ 200%.

## Ngoài phạm vi
Chuỗi ngày và trang chi tiết (4.3), biểu đồ nhiệt (4.4), Mẫu và Mục theo dõi (4.5, 4.6), Ghi chép (4.7), lưu trữ (4.8), To-do và Lịch (4.9), menu "+" (6.5), sửa hoặc xóa Bản ghi cũ, ràng buộc DB còn nợ của bảng `habits`.

## Thực thể
Bản ghi (`habit_logs`): người dùng, Thói quen, ngày, giá trị nguyên dương (phút với kiểu thời lượng, 1 với đánh dấu), ghi chú tùy chọn.

## Giả định
- Mục tiêu kiểu đánh dấu theo tuần/tháng/năm đếm số ngày đã đánh dấu.
- Trang mở qua nửa đêm: thao tác sau đó tính cho ngày mới.

## Tiêu chí thành công
- Ghi một lần thực hiện bằng đúng một chạm.
- Số tiến độ đổi ngay, không cần tải lại trang.
- Không phát sinh Bản ghi đánh dấu trùng ngày.

## Clarifications

Hỏi đáp đầy đủ 5 vòng ở `qa.md` (cùng thư mục).

- Màn "Hôm nay" nên đặt ở đâu? → Hai tab trong /habits (Recommended)
- Màn Hôm nay hiển thị tiến độ đến đâu so với Story 4.3? → Tổng kỳ hiện tại (Recommended)
- Kiểu progress ghi nhận thế nào? → +1 như kiểu đếm (Recommended)
- Khi chạm nhầm thì sửa bằng cách nào? → Hoàn tác 6 giây (Recommended)
- Thêm ghi chú bằng cách nào? → Nút riêng mở sheet (Recommended)
- Kiểu đánh dấu đã ghi hôm nay mà chạm tiếp thì sao? → Mỗi ngày 1, chạm để bỏ (Recommended)
- Liệt kê Thói quen nào, cái đã đạt thì sao? → Tất cả, giữ thứ tự (Recommended)
- Có cho ghi bù ngày trước không? → Chỉ hôm nay (Recommended)
- Story 4.2 có nối mục "Ghi nhận thói quen" của menu "+" không? → Để Story 6.5 (Recommended)
- Chạm liên tiếp hoặc lưu lỗi xử lý thế nào? → Khóa nút khi đang lưu (Recommended)
- Bảng habit_logs mới và nợ ràng buộc của bảng habits xử lý thế nào? → Chỉ ràng buộc bảng mới (Recommended)
- Mức kiểm thử cho Story 4.2? → Unit + DB + trình duyệt (Recommended)
- Dùng lại ProgressBar, notifyUndo, Sheet, pillStateClass, hàm ngày, ownedBy; hàm tổng theo Kỳ thì sao? → Dùng lại + tạo periodProgress (Recommended)
- Bố cục mỗi hàng ở tab Hôm nay? → Nút ở hàng dưới (Recommended)
- Chữ trên màn hình dùng bộ nào? → Bộ ngắn gọn (Recommended)
- Ô số lượng trong sheet Ghi chú xử lý thế nào? → Sửa được, điền sẵn (Recommended)
- Mockup 10 màn đã được chưa? → Đạt, giữ như mockup
- Chốt các trạng thái đang lưu, lỗi, mất mạng, rỗng, tải? → Đồng ý cả bộ (Recommended)
- Sáng/tối dùng token sẵn có (cùng câu chốt trạng thái)? → Đồng ý cả bộ (Recommended)
- Không thêm ảnh hay banner mới (cùng câu chốt trạng thái)? → Đồng ý cả bộ (Recommended)
- Bộ trợ năng và vạch tiến độ khi vượt mục tiêu? → Đầy, giữ màu thẻ (Recommended)
- Kiểu đánh dấu đã xong mà bấm Ghi chú thì sao? → Sửa ghi chú hôm nay (Recommended)
