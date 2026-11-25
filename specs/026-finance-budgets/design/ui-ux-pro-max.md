# Bằng chứng chạy ui-ux-pro-max — Ngân sách tháng (Story 3.4)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0027/0029).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "progress bar over limit warning"` (nhóm Progress Indicators) | Dùng thanh tiến độ có nhãn chữ; vượt hạn mức đổi `danger` kèm chữ "Vượt …". |
| `--domain ux "budget threshold alert"` | Không có kết quả trong cơ sở dữ liệu (đã thử); dùng quy tắc chung `color-not-only`, `error-recovery`: chữ đi cùng màu, không có cảnh báo ngưỡng 80% (ngoài phạm vi). |
| (đã chạy ở feat-0027/0028/0029) Number Formatting, Date Formatting, `undo-support`, `color-not-only` | Số tiền phân cách nghìn hoặc rút gọn; tiêu đề tháng theo ngôn ngữ; Bỏ hạn mức có toast Hoàn tác 6 giây. |
Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0027/0028/0029)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-primary / trắng | 14,9:1 | AAA |
| Sáng: ink-secondary / trắng | 5,29:1 | AA chữ |
| Sáng: viền #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền #77736B / nền | 3,65:1 | 3:1 ranh giới |
Cặp `danger` (chữ "Vượt …" và thanh) trên nền trắng và nền tối phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Tab Ngân sách riêng (5 tab cuộn ngang trong ChipRow); thẻ Tổng ngân sách ở đầu rồi Danh mục chi; "Đã chi X / Y" + thanh; vượt thì danger kèm "Vượt Z"; Sao chép từ tháng trước; Bỏ hạn mức có Hoàn tác. Không banner, không ảnh; icon Lucide.
