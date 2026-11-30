# Feature Specification: Biểu đồ nhiệt Thói quen

**Feature Branch**: `037-habit-heatmap`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Story 4.4 — Biểu đồ nhiệt (FR-29)"

## Clarifications

### Session 2026-11-30

- Q: Mỗi ô là một ngày; ô thể hiện gì khi mục tiêu theo tuần, tháng, năm? → A: Ba mức theo Kỳ (Recommended)
- Q: "12 tuần gần nhất" tính thế nào? → A: Theo tuần lịch (Recommended)
- Q: Có cho chạm vào ô để xem số của ngày không? → A: Chạm để xem (Recommended)
- Q: Chỉ 12 tuần, dưới hai ô chuỗi; không lùi khoảng cũ, không sửa hay ghi bù từ biểu đồ? → A: Đúng vậy (Recommended)
- Q: Vùng chạm 44px: xếp tuần là hàng hay cột? → A: Tuần là hàng (Recommended)
- Q: Chưa có biểu đồ nhiệt; CalendarGrid dùng cho Lịch. Tạo mới hay mở rộng? → A: Tạo mới trong habits (Recommended)
- Q: Dùng dữ liệu đã đọc ở trang chi tiết, không thêm truy vấn hay đổi cơ sở dữ liệu? → A: Dùng lại dữ liệu (Recommended)
- Q: Sửa mục tiêu thì mức của ô cũ cũng tính lại (cùng câu chốt dữ liệu)? → A: Dùng lại dữ liệu (Recommended)
- Q: Mức kiểm thử cho Story 4.4? → A: Unit + DB + trình duyệt (Recommended)
- Q: Mockup đã được chưa? → A: Đạt, giữ như mockup
- Q: Dùng bộ chữ như đã nêu? → A: Dùng bộ này (Recommended)
- Q: Chốt trạng thái rỗng, tải, lỗi, mất mạng? → A: Đồng ý cả bộ (Recommended)
- Q: Chốt bàn phím, nhãn ô, không chỉ màu, chữ 200%? → A: Đồng ý cả bộ (Recommended)
- Q: Sáng/tối dùng token sẵn có (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)
- Q: Không thêm ảnh hay banner (cùng câu chốt trợ năng)? → A: Đồng ý cả bộ (Recommended)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Nhìn xu hướng 12 tuần (Priority: P1)

Người dùng mở trang chi tiết một Thói quen và thấy 12 tuần gần nhất.

**Why this priority**: Đây là toàn bộ giá trị của FR-29.

**Independent Test**: Ghi Bản ghi ở nhiều ngày, mở chi tiết, đối chiếu từng ô.

**Acceptance Scenarios**:

1. **Given** Thói quen có Bản ghi trong 12 tuần qua, **When** mở chi tiết, **Then** thấy biểu đồ nhiệt đúng ngày.
2. **Given** người dùng trình đọc màn hình, **When** tới biểu đồ, **Then** nghe được thông tin bằng chữ.

### Edge Cases

- Chưa có Bản ghi; ngày trong tương lai của tuần hiện tại; biên đổi tháng, năm, múi giờ.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Trang chi tiết MUST có thẻ "12 tuần gần nhất" dưới hai số chuỗi: tuần này và 11 tuần trước, mỗi tuần từ Thứ Hai; 7 cột T2 đến CN, mỗi tuần một hàng, tuần mới nhất ở dưới; ngày sau hôm nay không vẽ ô.
- **FR-002**: Mỗi ô MUST cao 44px, ghi số ngày; ngày 1 ghi thêm tháng ("1/12").
- **FR-003**: Thói quen Kỳ ngày (trừ Kiểu đánh dấu) MUST có ba mức: chưa ghi, chưa đạt, đã đạt (tổng ngày ≥ mục tiêu). Kỳ tuần, tháng, năm và Kiểu đánh dấu MUST có hai mức: chưa ghi, có ghi. Mức tính theo mục tiêu và Kỳ hiện tại.
- **FR-004**: Các mức MUST phân biệt bằng hình (ô trơn, vòng rỗng, chấm đặc), không chỉ bằng màu, và có chú giải bằng chữ.
- **FR-005**: Chạm hoặc chọn ô bằng bàn phím MUST hiện một dòng "thứ, ngày/tháng · số lượng" (Kỳ ngày thêm "Chưa đạt" hoặc "Đã đạt"); ngày trống ghi "Chưa ghi"; Kiểu đánh dấu ghi "Đã làm". Mặc định chọn hôm nay.
- **FR-006**: Lưới MUST có một điểm dừng Tab, đi bằng phím mũi tên, Home và End, không đi tới ngày tương lai; mỗi ô có nhãn đầy đủ cho trình đọc màn hình.
- **FR-007**: Chỉ xem: không lùi sang khoảng cũ hơn, không sửa, không ghi bù.
- **FR-008**: Chưa có Bản ghi vẫn vẽ lưới; skeleton trang chi tiết có khung lưới; lỗi tải và không tìm thấy dùng trang sẵn có; mất mạng vẫn chọn ô xem được.
- **FR-009**: Chữ 200% không tràn ngang (ô co theo cột); đúng ở sáng và tối bằng token sẵn có.
- **FR-010**: "Hôm nay" theo múi giờ người dùng (hiện là mặc định Asia/Ho_Chi_Minh); không đổi cơ sở dữ liệu.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Mọi ô khớp tổng Bản ghi của ngày đó.

## Assumptions

- Không đổi cơ sở dữ liệu; dùng Bản ghi đã có.
