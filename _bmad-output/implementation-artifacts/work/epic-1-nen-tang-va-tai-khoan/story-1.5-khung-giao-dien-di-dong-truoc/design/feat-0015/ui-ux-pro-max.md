# Bằng chứng chạy ui-ux-pro-max — thành phần dùng chung (Story 1.5, task B)

Ngày: 2026-11-23. Skill: `.claude/skills/ui-ux-pro-max` (`scripts/search.py`). Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), `EXPERIENCE.md` (Component Patterns, State Patterns), UX-DR3/5/7/9/10/12. Mockup: `mockup.html` (dựng tay, đã đo tương phản).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "modal escape dismiss swipe"` | Focus States: vòng focus nhìn thấy trên mọi điều khiển, kể cả trong modal. Áp dụng: Sheet và hộp thoại có vòng focus; Esc/Hủy/vuốt xuống theo UX-DR3. |
| `--domain ux "toast polite announce focus"` (sau khi `toast dismiss accessibility aria-live` lệch chủ đề, thu hẹp một lần) | Toast Notifications: tự đóng sau 3–5 giây; Contextual Live: thông báo ngữ cảnh không dời focus. Áp dụng: Toast `aria-live="polite"`, không cướp focus; 4 giây mặc định, có Hoàn tác thì 6 giây (UX-DR9 chốt 6 giây vì cần đủ thời gian bấm Hoàn tác, lệch khoảng 3–5 giây của skill). |
| `--domain ux "skeleton loading progressive"` | Loading Indicators: khớp thời gian chờ, giữ layout, có trạng thái bận cho trợ năng. Áp dụng: Skeleton cùng hình dạng, `aria-busy`, không spinner toàn trang, tắt nhấp nháy khi reduced-motion. |
| `--domain ux "disabled state aria feedback"` | Disabled States: phân biệt rõ phần tử không tương tác. Áp dụng khác một phần: nút ghi khi mất mạng dùng `aria-disabled` (vẫn focus được, bấm hiện toast lý do) thay vì `disabled` thuần. |
| `--domain ux "progress indicator label"` | Progress Indicators: dùng thanh tiến độ. Áp dụng: ProgressBar luôn có nhãn chữ và `role="progressbar"` (UX-DR7). |
| `--domain ux "chip filter horizontal scroll"` | Rút gọn: kết quả khuyên tránh cuộn ngang, mâu thuẫn UX-DR5 (chip lọc cuộn ngang). Giữ UX-DR5: ChipRow cuộn ngang, `scroll-snap`, không cắt chữ; nội dung chính không phụ thuộc cuộn ngang. |
| `--domain ux "sheet dismiss confirm unsaved"`, `"undo delete toast"` | Không có quy tắc riêng cho hỏi lại khi nhập dở hay Hoàn tác (kết quả lệch sang thông báo thành công, toast 3–5 giây). Dùng quy tắc `sheet-dismiss-confirm` trong checklist của skill và EXPERIENCE.md. |
| `--stack react "modal dialog focus"` | Manage focus: quản lý focus trong dialog. Áp dụng: vaul/Radix lo focus trap; kiểm bằng bàn phím thật. |

Không dùng `--design-system` vì phong cách đã chốt trong MASTER.md. Nhiều truy vấn trả về quy tắc chung hoặc lệch chủ đề; những chỗ đó dựa vào EXPERIENCE.md và UX-DR.

## Đo tương phản (WCAG, script, từ token trong mockup)
Phát hiện quan trọng: `MASTER.md` ghi "chữ trên pastel là ink-primary hoặc ink-* (≥ 4,5:1)" nhưng đo thật không đúng với ink-*.

| Cặp (13px) | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-blue #2F6B96 / card-blue | 4,99:1 | AA |
| Sáng: ink-green #3F7D58 / card-green | 4,27:1 | không đạt |
| Sáng: ink-purple #6B53A0 / card-purple | 5,27:1 | AA |
| Sáng: ink-orange #B8611F / card-orange | 3,79:1 | không đạt |
| Sáng: ink-yellow #8A6D12 / card-yellow | 4,42:1 | không đạt |
| Sáng: ink-pink #B5416F / card-pink | 4,59:1 | AA |
| Sáng: ink-secondary / pastel (blue, green, purple, orange, yellow, pink) | 4,61 / 4,61 / 4,48 / 4,55 / 4,77 / 4,57 | purple không đạt |
| Sáng: ink-primary / mọi pastel | từ 12,1:1 | AAA |
| Tối: ink-primary / mọi card-*-dark | từ 12,0:1 | AAA |
| Tối: ink-yellow-dark #E8C75A / card-yellow-dark | 8,34:1 | AAA |
| Sáng: danger #C8423B / card-green (nhãn vượt) | 4,25:1 | không đạt |
| Sáng: danger / trắng | 4,89:1 | AA |
| Tối: danger #E8736C / card-green-dark | 4,81:1 | AA |
| Chip đang chọn: ink-primary / card-green | 12,49:1 | AAA |
| Chip: viền accent / trắng; viền field / trắng | 4,90:1; 3,30:1 | 3:1 ranh giới |
| Toast: surface-base / ink-primary (sáng; tối ngược lại) | 14,34:1; 15,01:1 | AAA |
| Toast: icon wifi #E8C75A / #2B2A28 | 8,70:1 | icon |
| Nút Bỏ: chữ trắng / danger; tối #1B1B1A / #E8736C | 4,89:1; 5,83:1 | AA |
| ProgressBar: fill ink-green / track hairline | 4,00:1 | 3:1 |

Quyết định thiết kế từ phép đo: chữ trong Card luôn `ink-primary`; màu khu vực `ink-*` chỉ ở icon và thanh tiến độ (không dùng cho chữ); nhãn "Vượt…" giữ `ink-primary` đậm (thanh đổi danger) vì danger trên pastel chỉ 4,25:1. Cần sửa lại dòng quy tắc trong MASTER.md cho khớp.
