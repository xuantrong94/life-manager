# Feature Specification: Tìm kiếm chung

**Feature Branch**: `085-global-search`

**Created**: 2026-12-06

**Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications

### Session 2026-12-06
- Q: Cuốn sách? → A: Làm 5 nguồn, thêm sách khi làm 4.6
- Q: Mở kết quả? → A: Việc, Sự kiện, Giao dịch sang đúng ngày/tháng và mở sheet sửa
- Q: Khớp? → A: Tiêu đề và ghi chú, không phân biệt dấu
- Q: Trình bày? → A: Nhóm theo nguồn, chip lọc, tự tìm khi ngừng gõ, giữ trên địa chỉ
- Q: Lỗi một nguồn? → A: Hiện phần còn lại, nhóm lỗi có "Thử lại"
- Q: Mục lặp? → A: Một dòng mỗi chuỗi, mở lần gần nhất
- Q: Dữ liệu? → A: Lọc ở máy chủ, không migration

## Requirements *(mandatory)*

- **FR-001**: `/search` có một ô tìm; từ 2 ký tự, ngừng gõ khoảng 300ms thì tìm; từ khóa và nguồn đang chọn nằm trên địa chỉ.
- **FR-002**: Kết quả gồm Ghi chú, Việc, Sự kiện, Giao dịch, Công thức; chỉ dữ liệu của người đăng nhập (Công thức: thư viện chung chưa bị ẩn/xóa); mục đã xóa không hiện.
- **FR-003**: So khớp không phân biệt dấu trên: tiêu đề và nội dung Ghi chú; tiêu đề và thẻ Việc; tiêu đề và ghi chú Sự kiện; ghi chú Giao dịch; tên Công thức.
- **FR-004**: Nhóm theo nguồn, mỗi nhóm tối đa 5 mục ở "Tất cả"; "Xem thêm" chọn chip nguồn đó, tối đa 50 mục, còn nữa thì nhắc gõ cụ thể hơn.
- **FR-005**: Chạm kết quả: Ghi chú và Công thức mở trang chi tiết; Việc, Sự kiện, Giao dịch mở đúng ngày/tháng kèm sheet sửa mục đó.
- **FR-006**: Có trạng thái chưa gõ, đang tìm, không thấy, một nguồn lỗi ("Thử lại").
- **FR-007**: Chuỗi lặp hiện một dòng, mở lần sắp tới gần nhất; chuỗi đã hết thì lần cuối.
