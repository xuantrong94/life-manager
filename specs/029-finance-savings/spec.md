# Đặc tả: Story 3.7 — Mục tiêu tiết kiệm (FR-24)

**Thư mục spec**: `specs/029-finance-savings`
**Tạo ngày**: 2026-11-25
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "đã xong feat-0032, kiểm thử và commit, sau đó bắt đầu task tiếp theo" — Story kế tiếp của Epic 3. Task `ui: yes`.

## Clarifications
Phỏng vấn (`qa.md`). Phạm vi: tab Tiết kiệm riêng (7 tab trong ChipRow, không thanh tháng); Mục tiêu gồm tên, số tiền đích, số đã tích lũy, hạn tùy chọn; "Góp thêm" cộng dồn nguyên tử, sửa đặt tuyệt đối; đạt hoặc vượt đích hiện "Đã đạt mục tiêu" (cho phép vượt); chia Đang thực hiện và Đã đạt; hạn hiện "Còn n ngày" / "Quá hạn n ngày"; xóa hẳn kèm Hoàn tác 6 giây; tối đa 50; có migration `fin_savings_goals`; không liên kết Ví hoặc Giao dịch.

## Nội dung
Xem `tech.md`, `criteria.md`, `checklist.md`, `dup.md`, `analysis.md`, `design/ui-ux-pro-max.md`, `design/mockup.html`.
