# Bằng chứng chạy ui-ux-pro-max — Việc lặp (Story 2.4)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng tay từ mockup feat-0019).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "radio group segmented control accessible"` (đã chạy ở feat-0016/0019) | Chip là nút + `aria-pressed` trong `role="group"` có nhãn; áp dụng cho "Lặp lại" và "Các thứ trong tuần". |
| `--domain ux "error summary validation form"` (đã chạy ở feat-0010) | Lỗi cụ thể dưới trường, nối `aria-describedby`; áp dụng cho "Chọn ít nhất một thứ". |
| `--domain ux "touch target size form input"` (đã chạy ở feat-0010) | Vùng chạm ≥ 44px, khoảng cách ≥ 8px; chip thứ cao 44px, 7 chip chia đều trên 375px. |
| `--domain ux "confirmation destructive undo"` | Hoàn tác thay hộp thoại khi xóa (undo-support); toast nêu rõ phạm vi "toàn bộ chuỗi". |
Task phải chạy lại truy vấn nếu thêm mẫu mới.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0016/0019)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: chữ chip chọn ink-primary / card-green | 12,49:1 | AAA |
| Sáng: viền chip #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Sáng: ink-secondary (dòng phụ, ghi chú) / trắng | 5,29:1 | AA chữ |
| Sáng: danger #C8423B / trắng | 4,89:1 | AA chữ |
| Tối: chữ chip chọn / card-green | 12,39:1 | AAA |
| Tối: viền #77736B / nền #1B1B1A | 3,65:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền | 6,88:1 | AA chữ |
| Tối: danger #E8736C / #1B1B1A | 5,83:1 | AA chữ |
Task phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Chip Không / Hằng ngày / Hằng tuần; Hằng tuần mở 7 chip T2…CN (chọn nhiều); "Đến ngày" tùy chọn; sheet sửa có ghi chú "áp dụng cho tất cả các ngày lặp".
- Dòng phụ: icon `repeat` (aria-hidden) + chữ tóm tắt; không chỉ dựa vào màu. Xóa: toast Hoàn tác 6 giây, không hộp thoại. Không banner, không ảnh.
