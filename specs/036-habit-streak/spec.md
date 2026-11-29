# Feature Specification: Tiến độ kỳ và Chuỗi ngày

**Feature Branch**: `036-habit-streak`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Story 4.3 — Tiến độ kỳ và Chuỗi ngày (FR-28)"

## Clarifications

### Session 2026-11-29

- Q: Màn "chi tiết Thói quen" nên làm thế nào? → A: Trang riêng (Recommended)
- Q: Thói quen theo tuần, tháng, năm hiện chuỗi gì? → A: Chuỗi theo Kỳ (Recommended)
- Q: Kỳ hiện tại chưa đạt thì chuỗi hiện tại tính sao? → A: Giữ đến hết kỳ (Recommended)
- Q: Sửa mục tiêu hoặc Kỳ thì chuỗi cũ tính sao? → A: Tính lại theo mới (Recommended)
- Q: Tab Hôm nay có hiện chuỗi không? → A: Chỉ ở chi tiết (Recommended)
- Q: Trang chi tiết có liệt kê Bản ghi không? → A: Chưa làm (Recommended)
- Q: Trang chi tiết có cho ghi nhận không? → A: Chỉ xem và Sửa (Recommended)
- Q: Mức kiểm thử cho Story 4.3? → A: Unit + DB + trình duyệt (Recommended)
- Q: Dùng lại periodProgress, describePeriodProgress, habitPeriodStart, ProgressBar, HabitSheet, ownedById; hàm chuỗi thì sao? → A: Dùng lại + 2 hàm mới (Recommended)
- Q: Mở /habits/[id] của người khác, mã sai hoặc đã lưu trữ thì hiện gì? → A: Cùng một trang (Recommended)
- Q: Chuỗi dài nhất tính từ toàn bộ lịch sử mỗi lần mở trang? → A: Tính khi mở (Recommended)
- Q: Cách mở chi tiết ở tab Danh sách và Hôm nay? → A: Chạm mở chi tiết (Recommended)
- Q: Dùng bộ chữ như mockup? → A: Dùng như mockup (Recommended)
- Q: Chốt skeleton, không tìm thấy, lỗi tải, mất mạng? → A: Đồng ý cả bộ (Recommended)
- Q: Chốt bộ trợ năng, sáng/tối, tài nguyên? → A: Đồng ý cả bộ (Recommended)
- Q: Sáng/tối dùng token sẵn có (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)
- Q: Không thêm ảnh hay banner mới (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)
- Q: Mockup 9 màn đã được chưa? → A: Đạt, giữ như mockup

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Xem chi tiết một Thói quen (Priority: P1)

Người dùng mở một Thói quen và thấy tiến độ trong Kỳ hiện tại, chuỗi hiện tại và chuỗi dài nhất.

**Why this priority**: Đây là toàn bộ giá trị của FR-28.

**Independent Test**: Tạo Thói quen có Bản ghi nhiều ngày, mở chi tiết, đối chiếu ba con số.

**Acceptance Scenarios**:

1. **Given** Thói quen có Bản ghi trong Kỳ hiện tại, **When** mở chi tiết, **Then** thấy tổng và mục tiêu của Kỳ.
2. **Given** Thói quen đã đạt mục tiêu nhiều kỳ liên tiếp, **When** mở chi tiết, **Then** thấy chuỗi hiện tại và dài nhất đúng.
3. **Given** Thói quen chưa có Bản ghi, **When** mở chi tiết, **Then** thấy số 0 kèm câu trung tính, không thúc ép.

### Edge Cases

- Đổi tuần (thứ Hai), đổi tháng, đổi năm, múi giờ người dùng khác múi giờ máy chủ.
- Hôm nay chưa đạt mục tiêu.
- Sửa mục tiêu hoặc Kỳ sau khi đã có Bản ghi.
- Mở Thói quen của người khác hoặc Thói quen không tồn tại.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Người dùng MUST mở được trang chi tiết `/habits/[id]` bằng cách chạm thẻ ở tab Danh sách hoặc dòng biểu tượng và tên ở tab Hôm nay.
- **FR-002**: Trang chi tiết MUST hiện biểu tượng, tên, dòng mục tiêu và tiến độ Kỳ hiện tại (cùng cách tính và cùng nhãn với tab Hôm nay), có "Đã đạt" khi đạt; thanh dừng ở 100% và giữ màu thẻ.
- **FR-003**: Trang chi tiết MUST hiện chuỗi hiện tại và chuỗi dài nhất, đếm số Kỳ liên tiếp đạt mục tiêu (ngày, tuần, tháng, năm) cho cả 4 Kiểu theo dõi. Một Kỳ đạt khi tổng Bản ghi của Kỳ lớn hơn hoặc bằng mục tiêu.
- **FR-004**: Kỳ hiện tại chưa đạt thì chuỗi hiện tại MUST đếm đến Kỳ liền trước; đạt thì cộng 1; chỉ về 0 khi một Kỳ đã qua không đạt. Chuỗi dài nhất tính cả chuỗi hiện tại. Bản ghi có ngày sau hôm nay không được tính.
- **FR-005**: Toàn bộ lịch sử MUST được tính theo mục tiêu và Kỳ hiện tại của Thói quen; không lưu sẵn chuỗi, không lưu lịch sử mục tiêu.
- **FR-006**: Tuần bắt đầu thứ Hai; "hôm nay" tính theo múi giờ người dùng (hiện là mặc định Asia/Ho_Chi_Minh).
- **FR-007**: Chữ: "Chuỗi hiện tại", "Chuỗi dài nhất", "Số {ngày|tuần|tháng|năm} liên tiếp đạt mục tiêu."; số 0 hiển thị như số khác.
- **FR-008**: Trang chi tiết chỉ xem và Sửa (dùng sheet Sửa hiện có); không ghi nhận, không liệt kê Bản ghi. Sau khi sửa, số liệu MUST cập nhật.
- **FR-009**: Ở tab Danh sách, chạm thẻ mở chi tiết thay vì mở sheet Sửa. Liên kết "‹ Thói quen" về đúng tab đã mở chi tiết.
- **FR-010**: Mã của người khác, mã sai định dạng, không tồn tại hoặc đã lưu trữ MUST hiện cùng một trang "Không tìm thấy thói quen" có nút về danh sách.
- **FR-011**: Có skeleton theo bố cục trang chi tiết; lỗi tải có nút "Thử lại"; mất mạng vẫn xem số đã tải, nút Sửa bị khóa.
- **FR-012**: Liên kết và nút cao ≥ 44px, dùng được bằng bàn phím, thanh tiến độ có nhãn chữ, chữ 200% không tràn ngang, đúng ở sáng và tối.

### Key Entities *(include if feature involves data)*

- **Thói quen**: kiểu theo dõi, Kỳ, mục tiêu, đơn vị.
- **Bản ghi**: ngày, số lượng, ghi chú.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Từ trang Thói quen, người dùng xem được ba con số của một Thói quen bằng một lần chạm.
- **SC-002**: Mọi ca biên đổi tuần, đổi tháng, đổi năm và múi giờ cho kết quả đúng.

## Assumptions

- Biểu đồ nhiệt (Story 4.4), Mẫu (4.5, 4.6), Ghi chép (4.7), Lưu trữ (4.8) và To-do/Lịch (4.9) nằm ngoài phạm vi.
