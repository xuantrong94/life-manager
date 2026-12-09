# Feature Specification: Ô nhập và thẻ xem trước (Story 8.3)

**Feature Branch**: `094-smart-input-sheet`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "tạo một input có tính năng voice to text, xử lý các thao tác nhanh"

## Clarifications

### Session 2026-12-08

- Q: Thẻ hiện ở đâu? → A: Thay chỗ 5 lựa chọn
- Q: Sửa thẻ? → A: Mở biểu mẫu đầy đủ; Ghi chú và Thói quen sửa trên thẻ
- Q: Ví, Danh mục mặc định? → A: Như biểu mẫu hiện tại
- Q: Sau khi lưu hết? → A: Đóng sheet, báo tại trang
- Q: Trạng thái? → A: Skeleton thẻ và dòng ghi chú
- Q: Chữ, trợ năng, kiểm thử? → A: Nhãn và ví dụ, không ảnh; Enter gửi; Vitest và ảnh chụp
- Q: Mockup? → A: Ưng mockup

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gõ một câu, kiểm bản nháp rồi lưu (Priority: P1)

**Independent Test**: "cafe 30k và mai gọi mẹ" ra hai thẻ, "Lưu tất cả" tạo một Giao dịch và một Việc.

## Requirements *(mandatory)*

- **FR-001**: Ứng dụng MUST NOT ghi dữ liệu trước khi người dùng bấm Lưu.
- **FR-002**: Năm lựa chọn cũ MUST hoạt động như trước.
