# Feature Specification: Cập nhật kế hoạch cho phiên bản 3 — Ô nhập thông minh có giọng nói

**Feature Branch**: `091-v3-smart-input-docs`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "tạo phiên bản 3 của dự án với ý tưởng: tạo một input có tính năng voice to text, xử lý các thao tác nhanh: nhập chi tiêu, tạo sự kiện, tạo todo,..."

## Clarifications

### Session 2026-12-08

- Q: Voice → text? → A: Gemini nghe âm thanh (ghi âm trên trình duyệt, máy chủ gửi Gemini)
- Q: Hiểu câu? → A: Lai: luật trước, AI sau
- Q: Lưu? → A: Thẻ xem trước sửa được + Lưu
- Q: Loại thao tác? → A: Giao dịch, Sự kiện, Việc, Ghi nhận thói quen, Ghi chú; nhiều thao tác một câu
- Q: Vị trí? → A: Đầu sheet "+"
- Q: Viết cho ai? → A: Người dùng và agent
- Q: Mâu thuẫn? → A: Theo quyết định v3
- Q: Phạm vi sửa? → A: PRD, epics, kiến trúc, DESIGN, EXPERIENCE, data-model; không mã nguồn, mockup, hiến chương
- Q: Giới hạn lượt AI? → A: Chờ quyết, chốt ở 8.2/8.4

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lập task code Epic 8 từ tài liệu (Priority: P1)

Người dùng duyệt phạm vi v3, agent lập task Epic 8 mà không phải dựa vào lịch sử trò chuyện.

**Independent Test**: mỗi quyết định trong `tech.md` tìm được trong PRD hoặc epics; Story 8.1–8.5 có trong epics và bảng phủ.

## Requirements *(mandatory)*

- **FR-001**: Tài liệu MUST mô tả đủ các quyết định trong `tech.md`.
- **FR-002**: Không sửa mã nguồn, mockup, hiến chương.
