# Bằng chứng chạy ui-ux-pro-max — Sự kiện (Story 2.5)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng tay từ mẫu feat-0019/0022).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "radio group segmented control accessible"` (đã chạy ở feat-0016/0019) | Chip là nút + `aria-pressed` trong `role="group"` có nhãn; áp dụng cho chip màu. |
| `--domain ux "color not only"` (quy tắc `color-not-only`) | Màu không là kênh duy nhất: chip có tên màu và dấu tích, hàng ghi tên màu ở dòng phụ. |
| `--domain ux "error summary validation form"` (đã chạy ở feat-0010) | Lỗi cụ thể dưới trường, nối `aria-describedby`. |
| `--domain ux "touch target size form input"` (đã chạy ở feat-0010) | Vùng chạm ≥ 44px, khoảng cách ≥ 8px; công tắc Cả ngày, chip, nút menu 44px. |
| `--domain ux "confirmation destructive undo"` (đã chạy ở feat-0022) | Hoàn tác thay hộp thoại khi xóa. |
Task phải chạy lại truy vấn nếu thêm mẫu mới.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0016/0019/0022)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: chữ chip chọn ink-primary / card-green | 12,49:1 | AAA |
| Sáng: viền chip/ô #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Sáng: ink-secondary (dòng phụ) / trắng | 5,29:1 | AA chữ |
| Sáng: danger #C8423B / trắng | 4,89:1 | AA chữ |
| Tối: chữ chip chọn / card-green | 12,39:1 | AAA |
| Tối: viền #77736B / nền #1B1B1A | 3,65:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền | 6,88:1 | AA chữ |
| Tối: danger #E8736C / #1B1B1A | 5,83:1 | AA chữ |
Nền 6 màu pastel (card-*) chỉ dùng làm dải/chấm màu có viền, không chứa chữ cần tương phản; task phải đo lại từng nền màu với ink-primary và viền trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- /calendar: danh sách Sự kiện theo ngày với ‹ Hôm nay ›; hàng có dải màu + tên màu; "Ngày k/n" cho Sự kiện nhiều ngày; cả ngày xếp trước.
- Sheet: tiêu đề, công tắc Cả ngày, Bắt đầu, Kết thúc, 6 chip màu có tên và dấu tích, ghi chú; xóa = toast Hoàn tác 6 giây. Không banner, không ảnh.
