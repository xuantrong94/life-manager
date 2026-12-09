# Feature Specification: Gemini phân tích câu và ghi dữ liệu (Story 8.1)

**Feature Branch**: `097-smart-input-analyze-write`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "gửi thông tin text đến api, không phải audio"

## Clarifications

### Session 2026-12-08

- Q: Cách ghi? → A: Server Action sẵn có
- Q: Số tiền? → A: Phải suy được từ câu; số trần trong khoản chi hiểu là nghìn
- Q: Chống trùng? → A: Khóa nút khi đang gửi (thuộc 8.2)
- Q: Kiểm thử? → A: Chỉ client giả
- Q: Ví? → A: Như biểu mẫu Giao dịch
- Q: Danh mục? → A: "Khác" nếu có
- Q: Thiếu chi tiết? → A: Sự kiện 1 giờ; thói quen đếm số không ghi
- Q: Giới hạn? → A: Đồng ý

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gửi một câu, dữ liệu được ghi (Priority: P1)

**Independent Test**: Vitest với client AI giả: "cafe 30k và mai gọi mẹ" tạo một Giao dịch và một Việc, trả tóm tắt.

## Requirements *(mandatory)*

- **FR-001**: Action MUST chỉ tạo dữ liệu mới.
- **FR-002**: Action MUST NOT ghi mục có số tiền không suy được từ câu hoặc tham chiếu không thuộc người dùng.
