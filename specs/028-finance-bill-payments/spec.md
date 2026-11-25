# Đặc tả: Story 3.6 — Trả hóa đơn (FR-23)

**Thư mục spec**: `specs/028-finance-bill-payments`
**Tạo ngày**: 2026-11-25
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "đối chiếu code, commit và bắt đầu task tiếp theo" — Story kế tiếp của Epic 3. Task `ui: yes`.

## Clarifications
Phỏng vấn (`qa.md`). Phạm vi: nút "Đã trả" trên dòng và trong menu ⋯; sheet "Ghi giao dịch chi … ?" luôn hiện (Ví gần nhất, Danh mục nhớ theo hóa đơn, ngày hôm nay); trong một giao dịch DB ghi lần trả, tùy chọn tạo Giao dịch chi và dời hạn đúng 1 kỳ; nhóm Đã trả hiện các lần trả trong tháng này; Hoàn tác 6 giây; xóa hóa đơn giữ lần trả và Giao dịch (gỡ liên kết); có migration `fin_bill_payments`; Lịch và To-do (Story 3.8) ngoài phạm vi.

## Nội dung
Xem `tech.md`, `criteria.md`, `checklist.md`, `dup.md`, `analysis.md`, `design/ui-ux-pro-max.md`, `design/mockup.html`.
