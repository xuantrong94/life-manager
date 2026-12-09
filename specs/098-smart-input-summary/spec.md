# Feature Specification: Ô nhập và tóm tắt kết quả (Story 8.2)

**Feature Branch**: `098-smart-input-summary`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "chỉ thông báo đã xử lý thành công và tóm tắt các thông tin đã được ghi lại"

## Clarifications

### Session 2026-12-08

- Q: Sau khi ghi? → A: Giữ mở, hiện tóm tắt
- Q: Hoàn tác? → A: Từng mục, tới khi đóng sheet
- Q: Liên kết? → A: Tới khu vực, mở đúng mục nếu hỗ trợ
- Q: Đóng sớm? → A: Báo tại trang khi xong
- Q: Hoàn tác lỗi? → A: Giữ dòng, Thử lại
- Q: Mockup? → A: Ưng mockup

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gửi câu và thấy app đã ghi gì (Priority: P1)

**Independent Test**: gửi "cafe 30k và mai gọi mẹ" thấy tóm tắt hai mục; Hoàn tác một mục bỏ đúng mục đó.

## Requirements *(mandatory)*

- **FR-001**: Giao diện MUST NOT có bước xác nhận trước khi ghi.
- **FR-002**: Năm lựa chọn cũ MUST hoạt động như trước.
