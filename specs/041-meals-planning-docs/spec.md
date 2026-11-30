# Feature Specification: Cập nhật kế hoạch cho Thực đơn mới

**Feature Branch**: `041-meals-planning-docs`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "đồng ý, lập task"

## Clarifications

### Session 2026-11-30

- Q: Viết cho ai đọc? → A: Bạn và agent
- Q: Mâu thuẫn thì theo bên nào? → A: Theo nội dung vừa chốt
- Q: Phạm vi sửa? → A: Đúng phạm vi này (PRD, epics, kiến trúc, data-model, UX, constitution, Story 0.7; không mã nguồn, mockup, Thói quen)
- Q: Điểm chưa chốt? → A: Ghi là chờ quyết

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Làm task code Thực đơn từ tài liệu (Priority: P1)

Người dùng duyệt phạm vi, agent làm task code mà không phải dựa vào lịch sử trò chuyện.

**Independent Test**: mỗi quyết định trong `specs/041-meals-planning-docs/tech.md` tìm được trong PRD hoặc epics; không còn câu nào trong tài liệu kế hoạch cấm điều đã chốt.

## Requirements *(mandatory)*

- **FR-001**: Tài liệu MUST mô tả đủ các quyết định trong `tech.md`.
- **FR-002**: Quy tắc cách ly dữ liệu MUST nêu rõ ba loại: riêng của một người, dùng chung mọi người (Công thức), chia sẻ trong nhóm (Thực đơn).
- **FR-003**: Điểm chưa chốt MUST nằm ở một danh sách chờ quyết, gắn với story phải chốt.
- **FR-004**: Mã FR và số story đã có MUST giữ nguyên; mục mới đánh số tiếp.

## Success Criteria *(mandatory)*

- **SC-001**: `python3 scripts/work/validate.py` và `registry.py check` đạt.
- **SC-002**: Không file mã nguồn nào đổi.

## Assumptions

- Brief và DESIGN.md không đổi.
