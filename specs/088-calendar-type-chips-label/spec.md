# Feature Specification: Lịch — bộ lọc loại Mục lịch dạng checkbox

**Feature Branch**: `088-calendar-type-chips-label` · **Created**: 2026-12-06 · **Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications
### Session 2026-12-06
- Q: Cách làm rõ? → A: Nhóm "Hiển thị:" dạng checkbox shadcn, không chấm màu
- Q: Phạm vi? → A: Chỉ /calendar; DESIGN.md cập nhật ngoại lệ
- Q: Hành vi? → A: Giữ nguyên ?types=, cho tắt hết

## Requirements
- **FR-001**: Bộ lọc loại Mục lịch là nhóm checkbox có tiêu đề "Hiển thị:".
- **FR-002**: Bật/tắt giữ nguyên hành vi `?types=` và câu nhắc khi tắt hết.
- **FR-003**: Truy cập: fieldset/legend, checkbox, ≥ 44px, chữ 200%.
