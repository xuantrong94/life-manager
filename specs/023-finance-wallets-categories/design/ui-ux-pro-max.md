# Bằng chứng chạy ui-ux-pro-max — Ví và Danh mục (Story 3.1)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng; gợi ý "Glassmorphism + Dark Mode" của loại sản phẩm Personal Finance Tracker không dùng vì trái DESIGN.md: không bóng/gradient), mockup `mockup.html` (dựng từ mẫu feat-0021/0022).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "icon color picker radio group"` (quy tắc `color-not-only`) | Màu Danh mục luôn kèm icon và tên; chọn màu/icon bằng nhóm radio có nhãn, không chỉ dựa vào màu. |
| `--domain ux "tabs segmented navigation"` (nhóm Navigation) | Hai tab là liên kết theo URL (`?tab=`), có `aria-current`, thanh không đè nội dung. |
| `--domain ux "empty state"` (quy tắc `empty-states`) | Tab rỗng có câu mời và nút hành động, không để trống. |
| `--domain ux "archive hide restore list"` | Không có kết quả trong cơ sở dữ liệu (đã thử); dùng quy tắc chung `undo-support`, `error-recovery`: ẩn/hiện đặt tuyệt đối, báo toast, Hiện lại một chạm. |
| `--domain product "finance wallet"` | Loại Personal Finance Tracker; phong cách gợi ý không áp dụng (xem trên). |
Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0019/0022/0023)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-primary / trắng | 14,9:1 | AAA |
| Sáng: ink-secondary / trắng | 5,29:1 | AA chữ |
| Sáng: viền #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền #77736B / nền | 3,65:1 | 3:1 ranh giới |
Icon Danh mục đặt trong ô nền `card-*` với chữ/icon `ink-primary`; phải đo lại từng cặp card-* trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- /finance hai tab Ví / Danh mục; thêm/sửa bằng sheet; ẩn/hiện, không xóa; Danh mục nhóm Chi / Thu; mục ẩn gom "Đã ẩn".
- Chưa có số dư. Không banner, không ảnh; icon Lucide.
