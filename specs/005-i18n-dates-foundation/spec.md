# Đặc tả: Story 1.2 — Chuỗi giao diện và ngày giờ nền tảng

**Thư mục spec**: `specs/005-i18n-dates-foundation`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Đã làm rõ (chờ người dùng xác nhận tạo task)
**Đầu vào**: "Dựa trên epics và story tạo task tiếp theo" — Story 1.2 của Epic 1 (không phủ FR; phủ AR6, AR10, NFR-5, NFR-6).

## Clarifications

### Session 2026-11-23
- Q: Registry có sẵn 3 mục planned trùng (`const:vi`, `const:DEFAULT_TIMEZONE`, `mod:lib-dates`)? → A: Tái sử dụng; chuyển sang active khi có code, thêm `fn:*` cho từng hàm.
- Q: Thư viện ngày? → A: date-fns 4 + @date-fns/tz (đúng mục Stack).
- Q: Phạm vi dates.ts? → A: Tối thiểu theo story: `toLocalDate`, `startOfWeek` (thứ Hai), `startOfMonth`, `formatLongDate`, `DEFAULT_TIMEZONE`.
- Q: Dạng vi.ts? → A: Object lồng `as const` + hàm `t(key)` an toàn kiểu; không thêm thư viện i18n.

## Câu chuyện
Là lập trình viên, tôi có một nơi duy nhất cho chuỗi tiếng Việt và hàm ngày giờ để mọi story sau dùng chung, không viết lại. *Phủ: AR6, AR10, NFR-5, NFR-6.*

## Yêu cầu chức năng
- **FR-001**: `src/lib/i18n/vi.ts` MUST xuất `vi` (object lồng `as const`) và `t(key)` kiểu an toàn; khóa sai MUST lỗi lúc biên dịch.
- **FR-002**: `src/lib/dates.ts` MUST xuất các hàm thuần nhận `now`/múi giờ (không gọi `new Date()` trong hàm), quy ngày theo `Asia/Ho_Chi_Minh`, tuần bắt đầu thứ Hai.
- **FR-003**: `formatLongDate` MUST định dạng bằng `Intl` locale `vi-VN`, ví dụ "Chủ nhật, 22 tháng 11, 2026".
- **FR-004**: MUST có Vitest cho biên đổi ngày (nửa đêm), đổi tuần, đổi tháng, chuyển múi giờ.

## Tiêu chí thành công
- **SC-001**: `pnpm test`, `pnpm lint`, `pnpm build` xanh; `registry.py check`, `validate.py` xanh.

## Giả định
- Chuỗi ngày trao đổi dạng `YYYY-MM-DD` (khớp cột `date` của AD-4).
- Chưa đưa chuỗi giao diện thật vào trang (Story sau); chỉ nền tảng + vài khóa chung.
