# Feature Specification: Sửa kế hoạch v3 — gửi chữ, Gemini phân tích và ghi thẳng

**Feature Branch**: `096-v3-direct-write-docs`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "thảo luận lại từ đầu cách gửi thông tin đến api"

## Clarifications

### Session 2026-12-08

- Q: Giọng nói? → A: Trình duyệt tự chuyển chữ (Web Speech API)
- Q: Phân tích? → A: Chỉ Gemini, nhận chữ
- Q: Xác nhận? → A: Không; ghi thẳng, tóm tắt, có Hoàn tác
- Q: Thiếu thông tin? → A: Bỏ qua mục đó, báo và giữ trong ô
- Q: Mặc định? → A: Ví dùng gần nhất, Gemini chọn danh mục, hôm nay

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lập task code Epic 8 mới từ tài liệu (Priority: P1)

**Independent Test**: mỗi quyết định trong `tech.md` tìm được trong PRD hoặc epics; không còn câu nào đòi xác nhận trước khi ghi cho ô nhập.

## Requirements *(mandatory)*

- **FR-001**: Tài liệu MUST mô tả đủ các quyết định trong `tech.md`.
- **FR-002**: Không sửa mã nguồn, hiến chương.
