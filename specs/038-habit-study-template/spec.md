# Feature Specification: Thói quen — Mẫu Học tập và Bài tập

**Feature Branch**: `038-habit-study-template`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Story 4.5 — Mẫu Học tập và Bài tập (FR-30)"; yêu cầu thô: "thực hiện task tiếp theo"

## Clarifications

### Session 2026-11-30

- Q: Người dùng tạo Thói quen từ mẫu bằng cách nào? → A: Chip trong sheet (Recommended)
- Q: Danh sách Bài tập đặt ở đâu? → A: Trang chi tiết (Recommended)
- Q: Có làm thêm sửa và xóa Bài tập không? → A: Có, xóa Hoàn tác (Recommended)
- Q: Hạn của Bài tập xử lý thế nào? (Lịch và To-do để Story 4.9.) → A: Tùy chọn, báo quá hạn (Recommended)
- Q: Bài tập gần giống Việc; lưu và dựng thế nào? → A: Bảng habit_items gọn (Recommended)
- Q: Bảng mới chỉ gồm cột cần bây giờ, lọc theo user_id (cùng câu chốt tái sử dụng)? → A: Bảng habit_items gọn (Recommended)
- Q: Đã chọn chip mẫu thì sửa được gì trước khi lưu? → A: Khóa Kiểu, sửa phần khác (Recommended)
- Q: Thói quen cũ có thẻ Bài tập không; Bài tập xong có tính vào tiến độ không? → A: Giữ tách biệt (Recommended)
- Q: Mức kiểm thử và các ca biên (tên trống hoặc quá dài, hạn đã qua vẫn nhập được, tối đa 200 Bài tập mỗi Thói quen, tên được trùng)? → A: Unit + DB + trình duyệt (Recommended)
- Q: Đã xem mockup 10 màn; bố cục và thứ tự sắp xếp đạt chưa? → A: Đạt, giữ như mockup
- Q: Chip đầu sheet Thêm; thẻ Bài tập dưới hai ô chuỗi, trên biểu đồ; chưa xong xếp theo hạn, xong gom dưới? → A: Đạt, giữ như mockup
- Q: Chốt bộ chữ trong mockup, tên Bài tập tối đa 120 ký tự? → A: Dùng bộ này (Recommended)
- Q: Chốt trạng thái rỗng, tải, lỗi tải, lỗi lưu, mất mạng? → A: Đồng ý cả bộ (Recommended)
- Q: Chốt bàn phím, nhãn đọc màn hình, vùng chạm 44px, Quá hạn không chỉ màu, chữ 200%? → A: Đồng ý cả bộ (Recommended)
- Q: Sáng/tối dùng token sẵn có (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)
- Q: Không thêm ảnh hay banner (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tạo Thói quen từ mẫu Học tập (Priority: P1)

Người học tạo nhanh một Thói quen học mà không phải tự chọn kiểu, kỳ và mục tiêu.

**Why this priority**: Là lối vào của cả mẫu Học tập.

**Independent Test**: Tạo từ mẫu rồi xem Thói quen trong danh sách.

**Acceptance Scenarios**:

1. **Given** người dùng đã đăng nhập, **When** tạo từ mẫu Học tập, **Then** có Thói quen kiểu thời lượng, kỳ tuần, mục tiêu 10 giờ.

### User Story 2 - Quản lý Bài tập (Priority: P2)

Người học thêm Bài tập có hạn và đổi trạng thái cần làm, đang làm, xong.

**Why this priority**: Phần thứ hai của FR-30; cần có Thói quen Học tập trước.

**Independent Test**: Thêm Bài tập, đổi trạng thái, tải lại trang và đối chiếu.

**Acceptance Scenarios**:

1. **Given** Thói quen Học tập, **When** thêm Bài tập, **Then** Bài tập được lưu và hiện trong danh sách.
2. **Given** một Bài tập, **When** đổi trạng thái, **Then** trạng thái mới được giữ sau khi tải lại.

### Edge Cases

- Chọn mẫu khi đã có Thói quen tên "Học tập" thì báo trùng tên như hiện nay; đã đủ 100 Thói quen thì không thêm được.
- Bỏ chọn chip trả biểu mẫu về giá trị trước khi chọn mẫu.
- Tên Bài tập trống hoặc quá 120 ký tự bị từ chối; tên được trùng; hạn đã qua vẫn nhập được; đủ 200 Bài tập thì không thêm được.
- Mất mạng thì chặn ghi; đổi trạng thái lỗi thì trả về trạng thái cũ.
- Bài tập hoặc Thói quen của người khác, Thói quen không phải mẫu Học tập, Thói quen đã lưu trữ: không đọc, không ghi được.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sheet Thêm thói quen PHẢI có chip "Mẫu Học tập"; chọn thì điền sẵn tên "Học tập", kiểu thời lượng, kỳ tuần, 10 giờ, biểu tượng mũ tốt nghiệp, màu tím; chỉ lưu khi bấm Lưu. Sheet Sửa không có chip.
- **FR-002**: Khi chip đang chọn, Kiểu PHẢI bị khóa ở thời lượng; các trường khác sửa được. Thói quen lưu ra được đánh dấu mẫu Học tập, ngoài ra là tự tạo; dấu này không đổi khi sửa.
- **FR-003**: Trang chi tiết của Thói quen mẫu Học tập PHẢI có thẻ Bài tập dưới hai ô chuỗi, trên biểu đồ; Thói quen khác không có.
- **FR-004**: Người dùng PHẢI thêm được Bài tập: tên 1–120 ký tự, hạn tùy chọn, trạng thái cần làm (mặc định), đang làm hoặc xong.
- **FR-005**: Người dùng PHẢI đổi được trạng thái ngay trên hàng qua menu ba lựa chọn, phản hồi lạc quan.
- **FR-006**: Người dùng PHẢI sửa được tên, hạn, trạng thái; xóa kèm Hoàn tác 6 giây.
- **FR-007**: Bài tập chưa xong xếp theo hạn gần nhất, không hạn đứng sau; Bài tập xong gom dưới nhóm "Đã xong (n)".
- **FR-008**: Bài tập chưa xong có hạn trước hôm nay (theo múi giờ người dùng) PHẢI có chữ "Quá hạn" kèm biểu tượng; hạn là hôm nay chưa tính quá hạn.
- **FR-009**: Mỗi người dùng chỉ thấy và sửa được Bài tập của mình.
- **FR-010**: Bài tập không tạo Bản ghi và không đổi tiến độ, chuỗi hay biểu đồ.

### Key Entities

- **Thói quen**: mang dấu mẫu (Học tập hoặc tự tạo ở task này).
- **Bài tập**: thuộc một Thói quen mẫu Học tập; có tên, hạn tùy chọn, trạng thái.

## Success Criteria *(mandatory)*

- **SC-001**: Tạo Thói quen từ mẫu bằng hai thao tác sau khi mở sheet (chọn chip, Lưu).
- **SC-002**: Đổi trạng thái bằng hai thao tác; trạng thái đúng sau khi tải lại trang.

## Assumptions

- Hạn Bài tập trên To-do và Lịch thuộc Story 4.9; kệ sách thuộc 4.6; Ghi chép thuộc 4.7.
- Không chuyển Thói quen có sẵn thành mẫu Học tập.
