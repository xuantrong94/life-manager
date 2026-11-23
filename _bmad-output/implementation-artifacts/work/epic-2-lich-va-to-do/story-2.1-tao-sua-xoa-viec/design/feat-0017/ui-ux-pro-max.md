# Bằng chứng chạy ui-ux-pro-max — Việc: tạo, sửa, xóa (Story 2.1)

Ngày: 2026-11-23. Skill: `.claude/skills/ui-ux-pro-max` (`scripts/search.py`). Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), EXPERIENCE.md (UX-DR3, UX-DR4, UX-DR9), mockup `mockup.html` (dựng tay, đã đo tương phản).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "dropdown menu row actions accessible"` | ARIA Labels: nút chỉ có icon cần aria-label. Áp dụng: nút ⋯ có `aria-label` nêu tên việc; Success Feedback: toast ngắn sau lưu. Không có quy tắc riêng cho menu hành động; dựa vào Radix DropdownMenu (mũi tên, Esc, trả focus). |
| `--domain ux "bottom sheet form date time input"` | Input Types: dùng kiểu input phù hợp; Input Labels: nhãn nhìn thấy trên ô; Date Formatting: định dạng theo ngôn ngữ. Áp dụng: `input type=date/time` native có nhãn; hiển thị ngày dài bằng Intl vi-VN. |
| `--domain ux "undo delete soft"` | Không có kết quả; nêu rõ: không có quy tắc DB. Dựa vào UX-DR9 (toast Hoàn tác 6 giây) và quy tắc `undo-support` trong checklist của skill; xóa mềm để khôi phục đúng id. |

## Đo tương phản (WCAG, script, từ token thật; cặp đã đo cho cùng token ở feat-0016)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-secondary (dòng phụ) / trắng | 5,29:1 | AA chữ |
| Sáng: danger (Xóa, lỗi) / trắng | 4,89:1 | AA chữ |
| Sáng: chữ nút Lưu #fff / accent #3F7D58 | 4,90:1 | AA chữ |
| Sáng: viền ô #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Tối: ink-secondary / #1B1B1A | 6,88:1 | AA chữ |
| Tối: danger #E8736C / #1B1B1A | 5,83:1 | AA chữ |
| Tối: chữ nút Lưu #10231A / #7CC096 | 7,70:1 | AAA |
| Tối: viền ô #77736B / nền | 3,65:1 | 3:1 ranh giới |
| Tối: toast chữ #1B1B1A / nền đảo #F1EFEB | 15,01:1 | AAA |
Task phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Danh sách hàng 56px (không thẻ lớn), nút ⋯ 44px; không hộp kiểm (story 2.2); rỗng có nút Thêm việc; tải bằng skeleton hàng.
- Sheet (điện thoại) / hộp thoại (≥768px) dùng Sheet có sẵn; nút Lưu dính đáy; nhập dở thì hỏi Bỏ thay đổi?.
- Xóa: menu ⋯ → Xóa (danger + icon) → toast "Đã xóa · Hoàn tác" 6 giây; không banner, không ảnh.
