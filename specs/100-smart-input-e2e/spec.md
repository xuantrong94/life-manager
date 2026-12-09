# Feature Specification: Kiểm thử e2e ô nhập thông minh (Story 8.4)

**Feature Branch**: `100-smart-input-e2e`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "tạo một input có tính năng voice to text, xử lý các thao tác nhanh"

## Clarifications

### Session 2026-12-08

- Q: Giả AI? → A: Server giả cục bộ
- Q: Phạm vi? → A: 5 loại, nhiều thao tác, lỗi; không micro
- Q: Dữ liệu? → A: Tài khoản mới, DB local, Cốc Cốc
- Q: Đạt? → A: Xanh 3 lần liên tiếp

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Biết ngay khi luồng nhập nhanh hỏng (Priority: P1)

**Independent Test**: `pnpm test:e2e` xanh 3 lần liên tiếp.

## Requirements *(mandatory)*

- **FR-001**: Test MUST NOT gọi Gemini thật.
- **FR-002**: Biến đổi địa chỉ AI MUST bị bỏ qua ở production.
