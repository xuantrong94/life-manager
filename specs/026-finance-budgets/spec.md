# Đặc tả: Story 3.4 — Ngân sách tháng (FR-20)

**Thư mục spec**: `specs/026-finance-budgets`
**Tạo ngày**: 2026-11-24
**Trạng thái**: Nháp, chờ người dùng duyệt mockup rồi gõ `duyệt <mã>`
**Đầu vào**: "task tiếp theo" — Story kế tiếp của Epic 3. Task `ui: yes`.

## Clarifications
Phỏng vấn (`qa.md`). Phạm vi: tab Ngân sách riêng (5 tab trong ChipRow); mỗi tháng đặt riêng, có "Sao chép từ tháng trước" (không ghi đè); hạn mức Tổng và theo Danh mục chi độc lập, 1..10^13 đồng; "Đã chi" là chi của tháng mọi Ví, không lọc; vượt hạn mức đổi danger kèm chữ "Vượt …"; bỏ hạn mức xóa hẳn dòng kèm Hoàn tác; Danh mục đã ẩn vẫn hiện hạn mức để sửa hoặc bỏ nhưng không đặt mới; có migration tạo fin_budgets với hai chỉ mục duy nhất từng phần; Hóa đơn, Tiết kiệm, thẻ Dashboard ngoài phạm vi.

## Nội dung
Xem `tech.md`, `criteria.md`, `checklist.md`, `dup.md`, `analysis.md`, `design/ui-ux-pro-max.md`, `design/mockup.html`.
