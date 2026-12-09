# Feature Specification: Ghi âm và chuyển giọng nói thành chữ (Story 8.4)

**Feature Branch**: `095-smart-input-voice`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "tạo một input có tính năng voice to text"

## Clarifications

### Session 2026-12-08

- Q: Định dạng? → A: Đổi sang WAV ở trình duyệt
- Q: Thao tác? → A: Bấm bắt đầu, bấm dừng
- Q: Sau khi có chữ? → A: Điền vào ô, chờ bấm gửi; nối vào cuối chữ đã có
- Q: Model và kiểm? → A: flash-lite, thử thật trên iPhone và Chrome
- Q: Bố cục và lỗi? → A: Cạnh nút gửi; một dòng dưới ô kèm Thử lại
- Q: Dữ liệu? → A: Route riêng có đăng nhập, không lưu, không log
- Q: Mockup? → A: Ưng mockup

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Nói thay vì gõ (Priority: P1)

**Independent Test**: bấm micro, nói "ăn trưa 45 nghìn", dừng; chữ hiện trong ô và gửi ra thẻ Giao dịch 45.000đ.

## Requirements *(mandatory)*

- **FR-001**: Micro MUST chỉ thu khi người dùng bấm và MUST tắt khi dừng, hủy hoặc đóng sheet.
- **FR-002**: Âm thanh MUST NOT được lưu hay ghi log.
