# Feature Specification: Tạo Thói quen tùy chỉnh (Story 4.1, FR-26)

**Created**: 2026-11-27
**Status**: Draft
**Input**: "bắt đầu task tiếp theo" — task kế theo `epics.md` là Story 4.1.

## Clarifications

### Session 2026-11-27
- Q: Có sửa, xóa không? → A: Tạo, danh sách, sửa.
- Q: Cho chọn kiểu nào? → A: Cả 4.
- Q: Đơn vị và mục tiêu? → A: Theo kiểu.
- Q: Biểu tượng và công tắc To-do? → A: Thêm chọn biểu tượng; công tắc để Story 4.9.
- Q: Tên và số lượng? → A: Như Danh mục. Mục tiêu: chặn số phi lý. Migration: tạo đủ cột.
- Q: Bố cục, trạng thái, kiểm thử? → A: Chỉ danh sách; theo mẫu hiện có; đầy đủ như feat trước.
- Q: Thiết kế? → A: Dùng icon thư viện, giữ Lucide; duyệt mockup.

## User Scenarios & Testing

### User Story 1 - Tạo Thói quen theo cách của mình (P1)
Người dùng mở trang Thói quen, điền biểu mẫu (tên, Kiểu theo dõi, Kỳ, mục tiêu, đơn vị, màu) và lưu mà không cần sửa code.

**Independent Test**: tạo một Thói quen rồi mở danh sách, đủ thông tin đã nhập.

**Acceptance Scenarios**:
1. **Given** biểu mẫu Thói quen, **When** nhập đủ thông tin hợp lệ và lưu, **Then** Thói quen được lưu cho đúng người dùng.
2. **Given** Thói quen vừa tạo, **When** mở danh sách, **Then** hiện đủ thông tin đã nhập.

### Edge Cases
- Tên rỗng hoặc quá dài; mục tiêu bằng 0, âm hoặc không phải số.
- Chưa có Thói quen nào (trạng thái rỗng).
- Người dùng A không thấy Thói quen của người dùng B.

## Requirements

### Functional Requirements
- **FR-001**: Biểu mẫu nhận tên, Kiểu theo dõi (`check`, `duration`, `count`, `progress`), Kỳ (`day`, `week`, `month`, `year`), mục tiêu, đơn vị, màu.
- **FR-002**: Trang `/habits` liệt kê Thói quen của người dùng với đủ thông tin đã nhập.
- **FR-003**: Mọi dữ liệu gắn `user_id` và chỉ chủ sở hữu đọc, ghi được.
- **FR-004**: Sửa được Thói quen (chạm vào thẻ). Kiểu theo dõi bị khóa khi sửa; tên, Kỳ, mục tiêu, đơn vị, biểu tượng, màu đổi được. Không có xóa.
- **FR-005**: Đơn vị theo Kiểu theo dõi: `check` cố định "lần"; `duration` nhập giờ và phút, lưu tổng số phút; `count`, `progress` tự gõ đơn vị (1–20 ký tự), có gợi ý "lần", "ly", "trang", "bước".
- **FR-006**: Chọn biểu tượng (8 biểu tượng Lucide) và màu (6 màu token). Không hiện công tắc "hiện trên To-do".
- **FR-007**: Tên 1–40 ký tự (chuẩn hóa khoảng trắng như Danh mục), không trùng tên trong các Thói quen của cùng người dùng (không phân biệt hoa thường); tối đa 100 Thói quen mỗi người.
- **FR-008**: Mục tiêu là số nguyên dương. `check`: không quá số ngày của Kỳ (ngày 1, tuần 7, tháng 31, năm 366); Kỳ ngày thì mục tiêu cố định 1. `duration`: không quá số phút của Kỳ (ngày 1440, tuần 10080, tháng 44640, năm 527040); ô phút 0–59. `count`, `progress`: tối đa 1.000.000.
- **FR-009**: Trạng thái rỗng, khung tải, lỗi dưới ô kèm khối tóm tắt lỗi; mất mạng thì khóa nút Lưu.

### Ngoài phạm vi
Ghi Bản ghi (4.2), tiến độ và Chuỗi ngày (4.3), biểu đồ nhiệt (4.4), Mẫu Học tập và Đọc sách cùng Mục theo dõi (4.5, 4.6), Ghi chép (4.7), lưu trữ (4.8), To-do và Lịch (4.9).

### Key Entities
- **Thói quen** (`habits`, xem `data-model.md` mục 5): name, kind, preset, period, target_value, unit, color, icon, show_in_todo, archived_at.

## Success Criteria
- **SC-001**: Người dùng tạo được Thói quen cho cả bốn Kỳ mà không cần sửa code.
- **SC-002**: Danh sách hiện đúng 100% thông tin đã nhập.
- **SC-003**: Tài khoản khác không đọc được Thói quen, kể cả khi đoán id.
