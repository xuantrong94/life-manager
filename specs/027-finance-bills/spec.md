# Đặc tả: Story 3.5 — Hóa đơn định kỳ (FR-22)

**Thư mục spec**: `specs/027-finance-bills`
**Tạo ngày**: 2026-11-25
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "đối chiếu code sau đó commit và bắt đầu task tiếp theo" — Story kế tiếp của Epic 3. Task `ui: yes`.

## Clarifications
Phỏng vấn (`qa.md`). Phạm vi: tab Hóa đơn riêng (6 tab trong ChipRow, không thanh tháng); Hóa đơn gồm tên, số tiền, chu kỳ Tuần/Tháng/Năm, hạn kế tiếp, ghi chú; chia Quá hạn / Sắp đến hạn (7 ngày và xa hơn) / Đã trả (rỗng đến Story 3.6); sửa mọi trường; xóa hẳn kèm Hoàn tác 6 giây; tối đa 100 hóa đơn; hàm thuần `nextDueDate` cho Story 3.6; có migration `fin_bills`; không Ví/Danh mục mặc định; đánh dấu trả, Giao dịch tự tạo, Lịch/To-do ngoài phạm vi.

## Nội dung
Xem `tech.md`, `criteria.md`, `checklist.md`, `dup.md`, `analysis.md`, `design/ui-ux-pro-max.md`, `design/mockup.html`.
