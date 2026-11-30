# Feature Specification: Thực đơn — Lấy Công thức từ link (phần 1)

**Feature Branch**: `042-meal-recipe-link`

**Created**: 2026-11-30

**Status**: Draft

**Input**: Story 5.7 (FR-43), phần đọc nhãn dữ liệu, không dùng AI; bo tròn tabs

## Clarifications

### Session 2026-11-30

- Q: Cách tách? → A: Code trước, AI dự phòng; chia hai task, task này không dùng AI
- Q: Trang cấm bot Anthropic? → A: Chỉ code đọc, không gửi AI
- Q: Giới hạn? → A: 20 lần
- Q: Dòng nguyên liệu không tách được? → A: Để trống bắt kiểm tra
- Q: Dữ liệu lưu? → A: Chỉ thời điểm
- Q: Thử trang thật? → A: Làm luôn, thử sau
- Q: Lối vào? → A: Một nút, Tabs trong sheet
- Q: Bo tròn? → A: Chỉ tabs, gộp vào task này
- Q: Mockup và quy ước đi kèm? → A: Đạt cả bộ

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Điền công thức từ link (Priority: P1)
1. **Given** sheet Thêm công thức, **When** dán link trang có nhãn dữ liệu và lấy, **Then** tab Nhập tay được điền sẵn, chưa lưu gì.

### User Story 2 - Link không dùng được (Priority: P1)
1. **Given** link lỗi, **When** lấy, **Then** thấy lý do và chuyển sang nhập tay được, link được giữ.

### User Story 3 - Tabs đồng bộ với nút (Priority: P3)
1. **Given** mọi thanh tabs trong app, **When** xem, **Then** khung và mục bo tròn hẳn; lưới và dropdown không đổi.

### Edge Cases
- Địa chỉ nội bộ, chuyển hướng sang địa chỉ nội bộ, tên miền phân giải ra địa chỉ nội bộ.
- Trang quá lớn, quá chậm, không phải HTML, bị robots.txt cấm, không có nhãn dữ liệu.
- Link đã có; hết lượt; hai lần lấy đồng thời ở lượt cuối; mất mạng.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Sheet thêm mới có tabs "Nhập tay | Lấy từ link" (mặc định Nhập tay); sửa và sao chép không có; đổi tab không mất nội dung.
- **FR-002**: App đọc nhãn dữ liệu công thức dạng JSON-LD: tên, số suất, nguyên liệu, các bước, tổng thời gian; thiếu thì để trống; loại món luôn do người dùng chọn.
- **FR-003**: Dòng nguyên liệu tách được thì điền số, đơn vị; ghi "vừa đủ" thì chọn Vừa đủ; không tách được thì giữ dòng làm tên, để trống số và đơn vị, đánh dấu "Cần kiểm tra".
- **FR-004**: Không tự lưu; tab Nhập tay đã có nội dung thì hỏi trước khi lấy.
- **FR-005**: Chỉ tải địa chỉ công khai qua http/https cổng mặc định, tối đa 3 lần chuyển hướng, 15 giây, 2 MB; tuân robots.txt; nhận diện bằng tên riêng.
- **FR-006**: Mỗi người tối đa 20 lượt trong 24 giờ; tính khi thật sự truy cập trang; chỉ lưu người dùng và thời điểm.
- **FR-007**: Link sai hoặc đã có thì báo, không truy cập, không tính lượt.
- **FR-008**: Lỗi nói rõ nguyên nhân theo mockup; "Nhập tay" giữ link và nội dung đã nhập.
- **FR-009**: Tabs toàn app bo tròn hẳn.

## Success Criteria *(mandatory)*
- **SC-001**: Không địa chỉ nội bộ nào trong bộ test bị truy cập.
- **SC-002**: Không lần lấy nào tạo hay sửa công thức trước khi người dùng bấm Lưu.
- **SC-003**: Người này không thấy hay dùng lượt của người khác.

## Assumptions
- Ngoài phạm vi: AI, văn bản, HTML, Markdown, ảnh, microdata, tải ảnh món.
