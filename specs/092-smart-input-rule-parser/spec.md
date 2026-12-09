# Feature Specification: Bộ phân tích câu theo luật (Story 8.1)

**Feature Branch**: `092-smart-input-rule-parser`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "tạo một input có tính năng voice to text, xử lý các thao tác nhanh: nhập chi tiêu, tạo sự kiện, tạo todo,..."

## Clarifications

### Session 2026-12-08

- Q: Ngày giờ? → A: Mẫu thông dụng
- Q: Câu không rõ loại? → A: Có giờ là Sự kiện, không là Việc
- Q: Số trần? → A: Không đoán
- Q: Không dấu? → A: Có hiểu
- Q: Tách câu? → A: Chỉ khi cả hai vế có dấu hiệu
- Q: Độ chắc? → A: Hai mức
- Q: Vị trí? → A: `src/features/assistant/logic.ts`, hàm thuần
- Q: Kiểm thử? → A: Bộ câu mẫu Vitest

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gõ câu quen thuộc được hiểu ngay (Priority: P1)

**Independent Test**: bộ câu mẫu Vitest đạt toàn bộ.

## Requirements *(mandatory)*

- **FR-001**: Hàm MUST thuần, nhận `now` và dữ liệu để khớp tên làm tham số.
- **FR-002**: Hàm MUST NOT đoán số tiền không có đơn vị hoặc không có phân cách nghìn.
