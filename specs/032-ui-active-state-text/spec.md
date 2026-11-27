# Feature Specification: Trạng thái active và chữ tab, chip, nút

**Feature Branch**: không tạo nhánh

**Created**: 2026-11-26

**Status**: Draft

**Input**: xem `raw.md`. Nguồn rule: DESIGN.md, mục "Trạng thái active" và "Chữ trên tab, chip, nút".

## Clarifications

### Session 2026-11-26

- Q: Nút radio dạng viên thuốc tự viết trong các sheet sửa thế nào? → A: Một hàm class chung; giữ nguyên HTML và role.
- Q: Nút "Hôm nay" (Lịch, To-do)? → A: Chỉ giữ cùng độ đậm; không tô accent đặc.
- Q: Viên nền nhạt sau biểu tượng TabBar? → A: Bỏ.
- Q: Lưới biểu tượng và ô màu của CategorySheet? → A: Ngoài phạm vi (chỉ thêm ring offset).
- Q: Hàng chia đều khi thiếu chỗ? → A: Cả nút xuống hàng.
- Q: nowrap áp cho nút nào? → A: Mọi nút có chữ.
- Q: Ring offset và forced-colors áp cho đâu? → A: Phần tử có trạng thái active.
- Q: Kiểm thử? → A: Unit và kiểm thật.
- Q: Mockup? → A: "bỏ qua phần làm mockup".
- Q: Dòng "Thêm chi tiết" cắt bằng "…"? → A: Coi là hàng, giữ nguyên.
- Q: Skeleton? → A: Đồng ý: chỉ sửa nếu lệch khung.
- Q: Nơi đặt hàm class chung? → A: `src/lib/active-style.ts`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mục đang chọn nhất quán, không xê dịch (Priority: P1)

Người dùng thấy tab, chip và nút chọn giá trị đang bật theo cùng một kiểu; chuyển lựa chọn không làm bố cục nhảy.

**Independent Test**: bật/tắt từng chip, so kích thước trước và sau.

**Acceptance Scenarios**:

1. **Given** một hàng tab/chip, **When** chọn mục khác, **Then** mục đó có nền accent đặc, chữ và biểu tượng on-accent; không ✓; độ rộng mỗi chip không đổi.
2. **Given** thanh tab dưới hoặc thanh bên, **When** đang ở một trang, **Then** mục đó có vạch chỉ báo và chữ không đậm hơn mục khác.

### User Story 2 - Thấy được focus và trạng thái khi tương phản cao (Priority: P2)

**Acceptance Scenarios**:

1. **Given** dùng bàn phím, **When** focus vào mục đang chọn, **Then** thấy vòng focus cách mép phần tử, không bị cắt trong hàng cuộn.
2. **Given** bật forced-colors, **When** xem mục đang chọn, **Then** mục dùng màu hệ thống Highlight.

### User Story 3 - Chữ tab, chip, nút luôn một dòng (Priority: P2)

**Acceptance Scenarios**:

1. **Given** màn 375px hoặc chữ 200%, **When** xem trang và sheet, **Then** nhãn tab, chip, nút không xuống dòng, không bị cắt; trang không cuộn ngang.

### Edge Cases

- 7 chip thứ trong tuần, 3 nút chu kỳ, 2 nút Chi/Thu khi thiếu chỗ: cả nút xuống hàng.
- Chip đang chọn nhưng bị khóa (sửa Ngân sách, sửa loại Danh mục).
- Nhãn phụ "đã ẩn" nằm trong chip đang chọn phải đọc được trên nền accent.
- Chấm màu trùng gần màu accent.

## Requirements *(mandatory)*

- **FR-001**: Tab và chip dạng viên thuốc đang chọn (kể cả nút chọn giá trị trong sheet) PHẢI dùng nền và viền accent, chữ và biểu tượng on-accent.
- **FR-002**: Giữa hai trạng thái KHÔNG được thêm ✓, đổi font-weight, độ dày viền, padding hay số biểu tượng; vẫn khai aria-pressed, aria-checked, aria-selected hoặc aria-current.
- **FR-003**: Chấm màu trên chip đang chọn PHẢI có vòng viền on-accent không chiếm chỗ.
- **FR-004**: TabBar: mục đang chọn màu accent, vạch ngắn ở mép trên, bỏ viên nền sau biểu tượng. SideNav: giữ nền nhạt, vạch accent ở mép trái. Cả hai không đổi font-weight.
- **FR-005**: Phần tử có trạng thái active PHẢI có vòng focus có offset màu nền; lưới biểu tượng và màu của CategorySheet chỉ thêm offset.
- **FR-006**: Ở forced-colors, mục đang chọn dùng Highlight/HighlightText, vạch dùng Highlight, focus vẫn thấy được.
- **FR-007**: Chữ tab, chip, mọi nút có chữ PHẢI một dòng; thiếu chỗ thì hàng cuộn ngang hoặc cả phần tử xuống hàng. Ngoại lệ: nhãn TabBar, thanh bên thu gọn, hàng và thẻ bấm được (gồm dòng "Thêm chi tiết").
- **FR-008**: Nút "Hôm nay" giữ cùng font-weight giữa hai trạng thái, không tô accent đặc.
- **FR-009**: Skeleton chỉ sửa khi khung lúc tải lệch với lúc tải xong.
- **Ngoài phạm vi**: ô ngày trên lịch, checkbox Việc, công tắc Cả ngày, dấu ✓ trên nút hành động, lưới biểu tượng/ô màu (trừ offset), logic và dữ liệu.

## Success Criteria *(mandatory)*

- **SC-001**: Đổi lựa chọn không làm chip nào đổi độ rộng.
- **SC-002**: Ở 375px và chữ 200%, không trang nào cuộn ngang và không nhãn nút nào xuống dòng (trừ ngoại lệ).
- **SC-003**: Có ảnh 390/768/1280 sáng và tối.

## Assumptions

- Token on-accent đã có trong CSS cho cả hai chế độ.
