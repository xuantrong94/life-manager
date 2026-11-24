# Bằng chứng chạy ui-ux-pro-max — Sự kiện lặp (Story 2.7)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0022/0023/0024).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "radio group segmented control accessible"` (đã chạy ở feat-0016/0019/0022) | Chip Lặp lại và chip thứ là nút + `aria-pressed` trong `role="group"` có nhãn. |
| `--domain ux "color not only"` (quy tắc `color-not-only`) | Dấu hiệu lặp là chữ ("Hằng tuần · T2, T4") kèm icon `aria-hidden`; không chỉ dựa vào icon hay màu. |
| `--domain ux "error summary validation form"` (đã chạy ở feat-0010/0022) | Lỗi cụ thể dưới trường, nối `aria-describedby`. |
| `--domain ux "confirmation destructive undo"` (đã chạy ở feat-0022) | Hoàn tác 6 giây thay hộp thoại khi xóa chuỗi. |
| `--domain ux "touch target size form input"` (đã chạy ở feat-0010) | Vùng chạm ≥ 44px cho chip và nút menu. |
Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0022/0023/0024)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-primary / trắng | 14,9:1 | AAA |
| Sáng: ink-secondary (dòng phụ, ghi chú chuỗi) / trắng | 5,29:1 | AA chữ |
| Sáng: viền chip/ô #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Sáng: danger #C8423B / trắng | 4,89:1 | AA chữ |
| Tối: ink-secondary / nền #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền #77736B / nền | 3,65:1 | 3:1 ranh giới |
| Tối: danger #E8736C / #1B1B1A | 5,83:1 | AA chữ |
Task phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Khối Lặp lại trong EventSheet theo mẫu RepeatField của To-do, thêm Hằng tháng và Hằng năm; ghi chú "Áp dụng cho cả chuỗi".
- Danh sách ngày có icon lặp + mô tả; menu ⋯ ghi "Sửa cả chuỗi" và "Xóa cả chuỗi". Không banner, không ảnh.
