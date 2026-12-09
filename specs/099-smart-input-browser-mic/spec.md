# Feature Specification: Micro bằng trình duyệt (Story 8.3)

**Feature Branch**: `099-smart-input-browser-mic`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "hiển thị text cho câu nói vừa rồi; người dùng tự kích hoạt nút gửi"

## Clarifications

### Session 2026-12-08

- Q: Thao tác? → A: Bấm nói, bấm dừng, cạnh nút gửi
- Q: Chữ đã có? → A: Nối vào cuối
- Q: Nhận dạng luôn lỗi? → A: Báo lỗi, vẫn để nút
- Q: Kiểm thử? → A: Chỉ giả lập
- Q: Trạng thái, trợ năng, dữ liệu? → A: Đồng ý
- Q: Mockup? → A: Ưng mockup

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Nói thay vì gõ (Priority: P1)

**Independent Test**: với API giả lập, bấm micro, nhận chữ, chữ nối vào ô và không tự gửi.

## Requirements *(mandatory)*

- **FR-001**: App MUST NOT nhận hay lưu âm thanh.
- **FR-002**: Chữ nghe được MUST NOT tự gửi.
