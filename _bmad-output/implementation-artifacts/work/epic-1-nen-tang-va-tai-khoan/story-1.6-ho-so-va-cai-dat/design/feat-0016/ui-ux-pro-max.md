# Bằng chứng chạy ui-ux-pro-max — Hồ sơ và cài đặt (Story 1.6)

Ngày: 2026-11-23. Skill: `.claude/skills/ui-ux-pro-max` (`scripts/search.py`). Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng tay, đã đo tương phản).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "radio group segmented control accessible"` | Compact Control Semantics: chip tương tác dùng `button` với `aria-pressed` khớp nhãn nhìn thấy; ARIA Labels: điều khiển phải có tên truy cập. Áp dụng: ThemePicker dùng `Chip` có sẵn (button + `aria-pressed`) trong `role="group"` có nhãn "Giao diện", thay vì radiogroup nêu ở phỏng vấn (ghi rõ khi duyệt). |
| `--domain ux "settings page profile form save feedback"` | Submit Feedback: hiện đang lưu rồi thành công/lỗi; Form Labels: ô nhập có nhãn gắn `for`. Áp dụng: nút "Đang lưu…", toast "Đã lưu", nhãn "Tên hiển thị", lỗi dưới ô. |
| `--domain ux "theme toggle light dark system preference"` | Kết quả lệch chủ đề (Gesture Conflicts), không có quy tắc riêng; dựa vào MASTER.md (sáng/tối theo token) và quy tắc `dark-mode-pairing` trong checklist skill. |
| `--domain ux "dark mode persistence flash"` | Không có kết quả; nêu rõ: không có quy tắc DB. Dựa vào kỹ thuật chuẩn (script nội tuyến đặt `data-theme` trước lần sơn đầu) và kiểm bằng trình duyệt. |

## Đo tương phản (WCAG, script, từ token thật)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: chữ ink-primary / chip chọn card-green | 12,49:1 | AAA |
| Sáng: viền accent / nền trắng | 4,90:1 | 3:1 ranh giới |
| Sáng: viền chip chưa chọn #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Sáng: email ink-secondary / trắng | 5,29:1 | AA chữ |
| Sáng: lỗi danger / trắng | 4,89:1 | AA chữ |
| Sáng: chữ trắng / nút Lưu #3F7D58 | 4,90:1 | AA chữ |
| Tối: chữ / chip chọn card-green | 12,39:1 | AAA |
| Tối: viền accent #7CC096 / nền #1B1B1A | 8,07:1 | AAA |
| Tối: viền chip chưa chọn #77736B / nền | 3,65:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền | 6,88:1 | AA chữ |
| Tối: danger #E8736C / nền | 5,83:1 | AA chữ |
| Tối: chữ #10231A / nút Lưu #7CC096 | 7,70:1 | AAA |
| Tối: toast chữ #1B1B1A / nền đảo #F1EFEB | 15,01:1 | AAA |

## Quyết định thiết kế chính (từ phỏng vấn)
- Một cột, 2 khối (Hồ sơ, Giao diện), Đăng xuất cuối; không múi giờ, không banner, không ảnh đại diện (hình tròn chữ cái đầu).
- Chip giao diện cao 44px, icon + chữ + dấu tích khi chọn (không dựa vào màu); đổi áp dụng ngay.
- Tên hiển thị ở chân thanh bên và đầu /more; toast "Đã lưu" 4 giây, tối đa 1 toast.
