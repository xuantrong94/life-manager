# Đặc tả: Story 3.8 — Hóa đơn xuất hiện trên Lịch và To-do (FR-11, FR-16)

**Thư mục spec**: `specs/030-finance-bills-aggregate`
**Tạo ngày**: 2026-11-25
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "đối chiếu code, kiểm thử, commit và bắt đầu task tiếp theo" — Story kế tiếp (cuối) của Epic 3. Task `ui: yes`.

## Clarifications
Phỏng vấn (`qa.md`). Phạm vi: Hóa đơn là Mục lịch chỉ đọc ở ngày hạn kế tiếp (chip "Hóa đơn", chạm mở tab Hóa đơn); trên To-do hôm nay là Việc gộp (đến hạn hôm nay và trễ hạn chưa trả, sau Việc thường, không kéo thả hay menu, tính vào x/y); tick mở sheet ghi chi của Story 3.6 rồi trả hóa đơn, Hoàn tác chỉ qua toast 6 giây; hóa đơn đã trả hôm nay hiện đã tick chỉ đọc; qua `listCalendarItems`/`listTodoItems` và `TODO_HANDLERS` (AD-5); không migration.

## Nội dung
Xem `tech.md`, `criteria.md`, `checklist.md`, `dup.md`, `analysis.md`, `design/ui-ux-pro-max.md`, `design/mockup.html`.
