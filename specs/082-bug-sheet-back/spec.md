# Bug: Sheet nuốt lần Back sau khi đóng bằng nút

**Created**: 2026-12-05 · **Status**: Draft (chờ mã phê duyệt)

## Clarifications
### Session 2026-12-05
- Q: Cách sửa? → A: Đánh dấu đúng sự kiện popstate, chỉ Sheet.tsx
- Q: Kiểm thử? → A: Kiểm trình duyệt trên localhost

## Requirements
- **FR-001**: Một lần Back đóng sheet đang mở, bất kể sheet trước đã đóng bằng cách nào.
