# Bằng chứng chạy ui-ux-pro-max — khung điều hướng (Story 1.5, task A)

Ngày: 2026-11-23. Skill: `.claude/skills/ui-ux-pro-max` (`scripts/search.py`). Phong cách đã chốt: `design-system/life-manager/MASTER.md` (token dự án thắng) và `EXPERIENCE.md` (điều hướng, trạng thái, trợ năng). Mockup: `mockup.html` (dựng tay, đã đo tương phản).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "bottom nav limit label icon"` | Kết quả gần nhất: Sticky Navigation (nav cố định không che nội dung, thêm padding). Áp dụng: nội dung có padding dưới đủ chỗ cho tab bar 64px + safe-area và nút "+". |
| `--domain ux "fixed element offset safe area"` | Fixed Positioning: tính safe-area, không chồng nhiều phần tử cố định ẩu. Áp dụng: tab bar + safe-area iPhone, nút "+" nằm trên tab bar có khoảng cách. |
| `--domain ux "skip links keyboard main content"` | Skip Links: có link "Bỏ qua tới nội dung" trên trang nhiều điều hướng. Áp dụng: link hiện khi focus, landmark `nav` và `main`. |
| `--domain ux "nav state active current location"` | Active State: mục hiện tại phải nổi bật. Áp dụng: `aria-current="page"` và màu accent, không chỉ dựa vào nền. |
| `--domain ux "offline network fallback"` (truy vấn `offline state messaging banner` lần đầu lệch chủ đề, đã thu hẹp lại một lần) | Bottom Tabs: tối đa 5 mục chính, phần còn lại vào "Thêm". Không có quy tắc riêng cho banner mất mạng: dùng EXPERIENCE.md (banner "Không có kết nối" kèm icon và chữ). |
| `--domain web "bottom navigation"` | Back Behavior: quay lại dự đoán được, giữ trạng thái. Áp dụng: "Thêm" là trang `/more` có URL (không lớp phủ). |
| `--stack nextjs "layout route group"` | Dùng route group `(site)` cho khung, không đổi URL. |

Không dùng `--design-system` vì phong cách đã chốt trong MASTER.md.

## Đo tương phản (WCAG, script, từ token trong mockup)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: nhãn tab đang chọn #3F7D58 / trắng | 4,90:1 | AA chữ |
| Sáng: #3F7D58 / nền nhạt #E7F2EA (đã bỏ khỏi nhãn) | 4,27:1 | không đạt, chỉ dùng sau icon |
| Sáng: ink-secondary / trắng | 5,29:1 | AA chữ |
| Sáng: ink-secondary / thanh bên #F7F7F5 | 4,94:1 | AA chữ |
| Sáng: ink-primary / banner #FBF3D8 | 12,91:1 | AAA chữ |
| Sáng: icon wifi #8A6D12 / #FBF3D8 | 4,42:1 | 3:1 icon |
| Sáng: chữ trắng / nút + #3F7D58 | 4,90:1 | AA chữ |
| Sáng: danger #C8423B / trắng | 4,89:1 | AA chữ |
| Sáng: viền ô tìm kiếm #928D85 / #F7F7F5 | 3,07:1 | 3:1 ranh giới |
| Tối: tab đang chọn #7CC096 / #1B1B1A | 8,07:1 | AAA chữ |
| Tối: ink-secondary / #1B1B1A | 6,88:1 | AA chữ |
| Tối: ink-secondary / thanh bên #242423 | 6,20:1 | AA chữ |
| Tối: ink-primary / banner #332D18 | 11,96:1 | AAA chữ |
| Tối: icon wifi #E8C75A / #332D18 | 8,34:1 | 3:1 icon |
| Tối: chữ #10231A / nút + #7CC096 | 7,70:1 | AAA chữ |
| Tối: danger #E8736C / #1B1B1A | 5,83:1 | AA chữ |

Phát hiện khi tự kiểm: bản mockup đầu tô nền nhạt sau nhãn tab đang chọn (4,27:1, không đạt AA cho chữ 13px); đã sửa: nhãn đặt trên nền trắng, viên nền nhạt chỉ sau icon; thanh bên/rail dùng chữ ink-primary trên nền nhạt.
Token mới cần thêm vào DESIGN.md/MASTER.md cho khung: `ink-yellow-dark` `#E8C75A` (icon banner tối) và `accent-soft` (`#E7F2EA` sáng = card-green, `#1F2E25` tối = card-green-dark, đã có sẵn nên dùng lại, không thêm).
