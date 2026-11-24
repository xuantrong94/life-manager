# Bằng chứng chạy ui-ux-pro-max — Lịch tháng và tuần (Story 2.6)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0023).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "keyboard nav grid focus"` (quy tắc `keyboard-nav`, `focus-states`) | Lưới `role="grid"`, roving tabindex, khung focus 2px accent, thứ tự Tab theo thị giác. |
| `--domain ux "touch target size"` (quy tắc `touch-target-size`) | Nút ‹ ›, Hôm nay, chip, ô ngày điện thoại cao ≥ 44px; khoảng cách ≥ 8px. |
| `--domain ux "color not only"` (quy tắc `color-not-only`) | Chấm/nhãn màu không là kênh duy nhất: tên màu ở dòng phụ danh sách ngày; `aria-label` ô có số sự kiện. |
| `--domain ux "content jumping layout shift"` (quy tắc `content-jumping`) | Luôn 6 hàng, skeleton cùng kích thước, thanh công cụ cao cố định. |
| `--domain ux "responsive breakpoint mobile first"` (quy tắc `mobile-first`) | Điện thoại chấm màu; từ 768px nhãn chữ; dải 7 ô cho tuần trên điện thoại. |
Task phải chạy lại các truy vấn trên khi dựng thật và ghi kết quả vào report.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0016/0019/0022/0023)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-primary / trắng | 14,9:1 | AAA |
| Sáng: ink-secondary (ô ngoài tháng, dòng phụ) / trắng | 5,29:1 | AA chữ |
| Sáng: viền ô/chip #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Sáng: on-accent / accent (số hôm nay) | đạt AA theo token đã dùng ở nút chính | AA chữ |
| Tối: ink-secondary / nền #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền #77736B / nền | 3,65:1 | 3:1 ranh giới |
Ô ngoài tháng làm mờ bằng màu `ink-secondary`, không giảm opacity dưới ngưỡng 4,5:1 (mockup dùng opacity chỉ để minh họa, bản dựng phải đo lại). Nền 6 màu pastel chỉ dùng làm chấm/viền nhãn; chữ nhãn dùng `ink-primary`. Task phải đo lại từng nền màu trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Lưới tháng 6×7 từ Thứ Hai; tuần 7 ô; URL giữ `view`, `date`, `types`.
- Điện thoại chấm màu + danh sách ngày bên dưới; desktop nhãn có viền màu; ô ngoài tháng mờ nhưng chạm được.
- Chip lọc một loại (Sự kiện) lúc này, mở rộng khi nguồn khác có mặt. Không banner, không ảnh.
