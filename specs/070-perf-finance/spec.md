# Bug Specification: Thu chi tải chậm khi vào trang và đổi tab, tháng, bộ lọc (Story 6.8)

**Created**: 2026-12-03

**Status**: Draft

## Clarifications

### Session 2026-12-03

- Q: Chia việc tối ưu P0 thành task thế nào? → A: 1 task bug gộp (Recommended)
- Q: Thêm loading.tsx hay chỉ key cho Suspense ở /finance? → A: Chỉ key Suspense (Recommended)
- Q: Gieo Ví và Danh mục mặc định ở đâu? → A: Fallback khi rỗng (Recommended)
- Q: Tái hiện và đo bằng cách nào? → A: Bản production (Recommended)
- Q: Chốt ba nguyên nhân? → A: Đồng ý (Recommended)
- Q: Loại trừ gì? → A: Loại P1/P2 + cookieCache (Recommended)
- Q: Gom QuickAddSlot bar + fab thế nào? → A: React.cache các truy vấn (Recommended)
- Q: Kiểm thử hồi quy gì? → A: Vitest + test:db + kiểm tay (Recommended)

## User Scenarios & Testing

Xem `criteria.md`.

## Requirements

Xem `tech.md`.
