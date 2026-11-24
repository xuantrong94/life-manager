# Bằng chứng chạy ui-ux-pro-max — Tổng quan tháng và lọc Giao dịch (Story 3.3)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0027/0028).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "negative number currency display"` (nhóm Number Formatting) | Số tiền dùng phân cách nghìn hoặc rút gọn (formatVnd / formatVndShort); số âm có dấu trừ kèm nhãn chữ. |
| `--domain ux "month navigation date picker"` (nhóm Date Formatting) | Tiêu đề tháng theo ngôn ngữ ("Tháng 11, 2026") qua formatMonthYear; ‹ Hôm nay › là liên kết theo URL. |
| `--domain ux "filter select dropdown"` (nhóm Chip Collection Reflow) | Số Danh mục có thể lên tới 100 nên bộ lọc dùng hai ô chọn có nhãn thay cho dải chip dài. |
| `--domain ux "summary cards dashboard metrics"` | Không có quy tắc riêng cho thẻ số liệu trong cơ sở dữ liệu; dùng quy tắc chung `color-not-only`, `number-tabular`: số dùng chữ số đều bề rộng, nhãn chữ đi cùng màu. |
Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0027/0028)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-primary / trắng | 14,9:1 | AAA |
| Sáng: ink-secondary / trắng | 5,29:1 | AA chữ |
| Sáng: viền #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền #77736B / nền | 3,65:1 | 3:1 ranh giới |
Cặp `danger` và `accent` trên nền thẻ và thanh tỉ lệ phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- 4 tab Tổng quan · Giao dịch · Ví · Danh mục; thanh tháng ‹ Hôm nay ›; hai ô lọc dùng chung hai tab; 3 thẻ + chi theo Danh mục; Còn lại âm có nhãn "Vượt thu"; tháng trống có EmptyState. Không banner, không ảnh; icon Lucide.
