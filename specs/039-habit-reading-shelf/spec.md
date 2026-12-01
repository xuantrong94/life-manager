# Feature Specification: Thói quen — Mẫu Đọc sách và kệ sách

**Feature Branch**: `039-habit-reading-shelf`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Story 4.6 — Mẫu Đọc sách và kệ sách (FR-31)"; yêu cầu thô: "thực hiện task tiếp theo"

## Clarifications

### Session 2026-11-30

- Q: Số "đã đọc x/24 cuốn" trong năm tính thế nào? → A: Sách sinh Bản ghi (Recommended)
- Q: Ngày đọc xong được xử lý thế nào? → A: Mặc định nay, sửa được (Recommended)
- Q: Kệ sách đặt ở đâu? → A: Thẻ ở trang chi tiết (Recommended)
- Q: Trường sách nào bắt buộc, đọc đủ trang thì sao? → A: Chỉ tên, tự đổi kệ (Recommended)
- Q: Lưu sách thế nào (mở rộng habit_items, habit_logs thêm item_id, lọc user_id)? → A: Mở rộng habit_items (Recommended)
- Q: Chip Mẫu Đọc sách khóa trường nào, tab Hôm nay hiện gì, Thói quen cũ có chuyển thành mẫu không? → A: Khóa kiểu, kỳ, đơn vị (Recommended)
- Q: Chốt sửa, xóa, Hoàn tác và giới hạn của sách? → A: Đồng ý cả bộ (Recommended)
- Q: Mức kiểm thử và phạm vi loại trừ? → A: Unit + DB + trình duyệt (Recommended)
- Q: Đã xem mockup 13 màn; bố cục và thứ tự đạt chưa? → A: Đạt, giữ như mockup
- Q: Thẻ Kệ sách dưới hai ô chuỗi, trên biểu đồ; ba chip kệ; Đã đọc nhóm theo năm; menu đổi kệ; nút Cập nhật trang? → A: Đạt, giữ như mockup
- Q: Chuyển sang Đã đọc bằng menu thì số trang đã đọc thế nào? → A: Tự điền đủ trang (Recommended)
- Q: Chốt bộ chữ trong mockup? → A: Đồng ý cả bộ (Recommended)
- Q: Chốt rỗng, tải, lỗi tải, lỗi lưu, mất mạng (màn 10–12)? → A: Đồng ý cả bộ (Recommended)
- Q: Chốt bàn phím, đánh giá là nhóm radio "n sao", vùng chạm 44px, chữ 200%? → A: Đồng ý cả bộ (Recommended)
- Q: Sáng/tối dùng token sẵn có (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)
- Q: Không thêm ảnh bìa hay banner (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tạo Thói quen từ mẫu Đọc sách (Priority: P1)

Người đọc tạo nhanh một Thói quen đọc mà không phải tự chọn kiểu, kỳ và mục tiêu.

**Independent Test**: Tạo từ mẫu rồi xem Thói quen trong danh sách.

**Acceptance Scenarios**:

1. **Given** người dùng đã đăng nhập, **When** tạo từ mẫu Đọc sách, **Then** có Thói quen kiểu tiến độ, kỳ năm, mục tiêu 24 cuốn.

### User Story 2 - Quản lý kệ sách (Priority: P2)

Người đọc thêm sách vào kệ Đang đọc, Muốn đọc, Đã đọc và cập nhật số trang, đánh giá.

**Independent Test**: Thêm sách, đổi kệ, tải lại trang và đối chiếu.

**Acceptance Scenarios**:

1. **Given** Thói quen Đọc sách, **When** thêm sách (tên, tác giả, tổng số trang, trang đã đọc, đánh giá), **Then** thông tin được lưu và hiện đúng kệ.

### User Story 3 - Đếm sách đã đọc theo năm (Priority: P3)

Người đọc thấy số cuốn đã đọc trong năm so với mục tiêu.

**Independent Test**: Đánh dấu một cuốn Đã đọc rồi xem tiến độ.

**Acceptance Scenarios**:

1. **Given** một cuốn sách, **When** đánh dấu Đã đọc, **Then** số đếm mục tiêu năm tăng 1.

### Edge Cases

- Trùng tên Thói quen "Đọc sách" hoặc đã đủ 100 Thói quen thì không thêm được.
- Bỏ chọn chip hoặc đổi sang mẫu kia thì biểu mẫu trả về đúng giá trị tương ứng.
- Tên sách trống hoặc quá 120 ký tự, tác giả quá 80, tổng số trang ngoài 1–10.000, trang đã đọc âm hoặc lớn hơn tổng, ngày xong trước 2000 hoặc sau hôm nay, đánh giá ngoài 1–5: bị từ chối. Tên sách được trùng. Đủ 500 sách thì không thêm được.
- Bỏ Đã đọc hoặc xóa sách thì gỡ Bản ghi của sách; Hoàn tác khôi phục cả sách lẫn Bản ghi. Một cuốn có tối đa một Bản ghi.
- Mất mạng thì chặn ghi; đổi kệ lỗi thì trả về kệ cũ.
- Sách hoặc Thói quen của người khác, Thói quen không phải mẫu Đọc sách, Thói quen đã lưu trữ: không đọc, không ghi được.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sheet Thêm thói quen PHẢI có chip "Mẫu Đọc sách" cạnh "Mẫu Học tập" (chọn tối đa một); chọn thì điền sẵn tên "Đọc sách", kiểu tiến độ, kỳ năm, 24 cuốn, biểu tượng quyển sách mở, màu cam; chỉ lưu khi bấm Lưu.
- **FR-002**: Với mẫu Đọc sách, Kiểu, Kỳ và Đơn vị PHẢI bị khóa cả khi thêm và sửa (kể cả ở máy chủ); tên, mục tiêu, biểu tượng, màu sửa được. Thói quen có sẵn không chuyển thành mẫu.
- **FR-003**: Trang chi tiết của Thói quen mẫu Đọc sách PHẢI có thẻ Kệ sách dưới hai ô chuỗi, trên biểu đồ, gồm ba chip Đang đọc, Muốn đọc, Đã đọc kèm số lượng; mở sẵn Đang đọc.
- **FR-004**: Người dùng PHẢI thêm và sửa được sách: tên bắt buộc 1–120 ký tự; tác giả (≤ 80), tổng số trang (1–10.000), trang đã đọc (0–tổng, hoặc 0–10.000 khi chưa có tổng), đánh giá 1–5 sao đều tùy chọn; kệ mặc định Đang đọc.
- **FR-005**: Người dùng PHẢI đổi được kệ bằng menu trên hàng (phản hồi lạc quan, Hoàn tác) và cập nhật trang bằng nút "Cập nhật trang" trên kệ Đang đọc. Đọc đủ trang không tự đổi kệ.
- **FR-006**: Sách ở kệ Đã đọc PHẢI có ngày đọc xong, mặc định hôm nay theo múi giờ người dùng, sửa được về ngày đã qua. Chuyển bằng menu khi biết tổng số trang thì trang đã đọc bằng tổng; Hoàn tác trả lại số cũ. Rời kệ Đã đọc thì giữ số trang, bỏ ngày xong.
- **FR-007**: Mỗi sách Đã đọc PHẢI sinh đúng một Bản ghi giá trị 1 vào ngày đọc xong; đổi ngày thì Bản ghi đổi theo; rời kệ hoặc xóa thì gỡ. Tiến độ năm, chuỗi và biểu đồ tính từ Bản ghi như hiện nay.
- **FR-008**: Thói quen mẫu Đọc sách KHÔNG ghi tay được: tab Hôm nay thay nút "+1" và "Ghi chú" bằng "Mở kệ sách"; máy chủ từ chối ghi và hoàn tác Bản ghi của sách qua đường ghi tay.
- **FR-009**: Xóa sách kèm Hoàn tác 6 giây.
- **FR-010**: Đang đọc và Muốn đọc xếp theo thứ tự thêm; Đã đọc nhóm theo năm đọc xong, mới xong trước.
- **FR-011**: Mỗi người dùng chỉ thấy và sửa được sách của mình.

### Key Entities

- **Thói quen**: dấu mẫu có thêm giá trị Đọc sách.
- **Cuốn sách**: Mục theo dõi của Thói quen mẫu Đọc sách; tên, tác giả, kệ, tổng số trang, trang đã đọc, đánh giá, ngày đọc xong.
- **Bản ghi**: có thể gắn với một Cuốn sách.

## Success Criteria *(mandatory)*

- **SC-001**: Tạo Thói quen từ mẫu bằng hai thao tác sau khi mở sheet.
- **SC-002**: Sau mọi thao tác thêm, đổi kệ, sửa ngày, xóa, Hoàn tác, tiến độ năm bằng đúng số sách Đã đọc có ngày xong trong năm.

## Assumptions

- Ghi chép khi đọc thuộc Story 4.7; tìm kiếm Cuốn sách thuộc Story 6.6; không có ảnh bìa.
