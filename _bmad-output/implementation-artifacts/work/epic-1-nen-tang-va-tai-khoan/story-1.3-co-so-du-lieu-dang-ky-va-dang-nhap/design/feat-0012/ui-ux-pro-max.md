# Bằng chứng chạy ui-ux-pro-max — form đăng nhập / đăng ký

Ngày: 2026-11-23. Skill: `.claude/skills/ui-ux-pro-max` (`scripts/search.py`). Nguồn phong cách đã chốt: `design-system/life-manager/MASTER.md` (token dự án thắng khi lệch); mockup tham chiếu: Stitch (`stitch/`) + `mockup.html` (bổ sung).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "error summary validation form"` | Khối tóm tắt lỗi `role="alert"` đặt đầu form, mỗi dòng là link tới ô sai, giữ lỗi inline dưới ô, focus vào khối tóm tắt sau khi gửi lỗi (Forms / Focusable Error Summary; Accessibility / Error Messages). |
| `--domain ux "accessible authentication password toggle autofill"` | Cho phép dán và trình quản lý mật khẩu, `autocomplete` đúng (`email`, `current-password`, `new-password`, `name`), nút hiện/ẩn mật khẩu (Forms / Password Visibility; Security / Accessible Authentication WCAG 2.2). |
| `--domain ux "touch target size form input"` | Web: tối thiểu 24 CSS px theo WCAG 2.2; dự án chọn cao hơn: ô và nút 48px, vùng chạm nút mắt 48px (MASTER: ≥ 44px). |
| `--domain ux "focus not obscured sticky"` | Không dùng nút dính đáy; nút chính nằm ngay dưới ô cuối để bàn phím điện thoại và thanh dính không che vùng focus. |
| `--domain icons "icon button accessible label password"` | Nút icon có tên truy cập (`aria-label`) và trạng thái (`aria-pressed`); icon trang trí cạnh chữ có `aria-hidden`. Thư viện icon: Lucide (MASTER) thay Phosphor mặc định của skill; một họ icon, nét 1.75. |
| `--stack nextjs "form input"` | Server Actions cho form (`action={serverAction}`) — giữ cách hiện có của feat-0010. |

## Đo tương phản (WCAG, tính bằng script)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: chữ trắng / nút #3F7D58 | 4,90:1 | AA chữ |
| Sáng: link #3F7D58 / trắng | 4,90:1 | AA chữ |
| Sáng: ink-secondary #6F6B65 / ô #F7F7F5 | 4,94:1 | AA chữ |
| Sáng: danger #C8423B / trắng | 4,89:1 | AA chữ |
| Sáng: viền ô #928D85 / trắng | 3,30:1 (so với ô nền #F7F7F5: 3,07:1) | 3:1 ranh giới |
| Sáng: viền hairline #EAE8E4 / trắng | 1,22:1 | không đạt, không dùng cho ô nhập |
| Tối: chữ #10231A / nút #7CC096 | 7,70:1 | AAA |
| Tối: link #7CC096 / #1B1B1A | 8,07:1 | AAA |
| Tối: ink-secondary #A8A39B / ô #242423 | 6,20:1 | AA chữ |
| Tối: danger #E8736C / #1B1B1A | 5,83:1 | AA chữ |
| Tối: viền ô #77736B / #1B1B1A (so với ô #242423: 3,29:1) | 3,65:1 | 3:1 ranh giới |

Lưu ý: viền hairline mờ (#EAE8E4 sáng, #34332F tối) không đạt 3:1 cho ranh giới ô nhập nên ô nhập dùng viền đậm hơn (#928D85 / #77736B); hairline giữ cho thẻ/đường kẻ không mang chức năng nhận diện.

## Quyết định thiết kế chính (từ phỏng vấn)
- Token dự án giữ nguyên (nút #3F7D58 sáng / #7CC096 tối; nền trắng / #1B1B1A); không dùng #256441 và nền kem của Stitch.
- Ô nhập nền đặc (surface-subtle) + viền, cao 48px, focus: nền trắng + viền accent + vòng 2px.
- Banner: ảnh người dùng gửi; mobile tràn viền 180px; ≥768px nửa trái `object-cover` phần phải; tối giảm sáng bằng CSS; không bóng, không gradient, không chữ đè.
- 2 trang riêng, nút ngay dưới ô cuối, hiện/ẩn mật khẩu, ô nhập lại mật khẩu, tóm tắt lỗi, theo cài đặt hệ thống sáng/tối.
