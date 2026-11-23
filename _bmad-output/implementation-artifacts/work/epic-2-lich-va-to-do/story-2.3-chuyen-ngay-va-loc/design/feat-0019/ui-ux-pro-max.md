# Bằng chứng chạy ui-ux-pro-max — Việc: chuyển ngày và lọc (Story 2.3)

Ngày: 2026-11-23. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), EXPERIENCE.md (UX-DR5, UX-DR6), mockup `mockup.html` (dựng tay).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "chip filter horizontal scroll"` (đã chạy ở feat-0015) | Kết quả khuyên tránh cuộn ngang, mâu thuẫn UX-DR5; giữ UX-DR5: chip cuộn ngang, `scroll-snap`, không cắt chữ, nội dung chính không phụ thuộc cuộn ngang. |
| `--domain ux "radio group segmented control accessible"` (đã chạy ở feat-0016) | Compact Control Semantics: chip dùng button + `aria-pressed`. Áp dụng: chip lọc dùng `Chip` sẵn trong `role="group"` nhãn "Bộ lọc". |
| `--domain ux "touch target size form input"` (đã chạy ở feat-0010) | Vùng chạm ≥44px (MASTER), khoảng cách ≥8px. Áp dụng: ‹ › và Hôm nay 44px, cách nhau 8px. |
Không có quy tắc DB riêng cho chuyển kỳ ngày; dựa vào UX-DR6 và EXPERIENCE.md (Chuyển kỳ ‹ Hôm nay ›). Task phải chạy lại truy vấn nếu thêm mẫu mới.

## Đo tương phản (WCAG, từ token thật; cặp đã đo cho cùng token ở feat-0016)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: chữ chip chọn ink-primary / card-green | 12,49:1 | AAA |
| Sáng: viền chip/nút ‹ › #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Sáng: Hôm nay mờ (ink-secondary) / trắng | 5,29:1 | AA chữ |
| Tối: chữ chip chọn / card-green | 12,39:1 | AAA |
| Tối: viền #77736B / nền #1B1B1A | 3,65:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền | 6,88:1 | AA chữ |
Task phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Không lọc: ‹ Hôm nay › + ngày dài + x/y. Có lọc: ẩn ‹ ›, ngày và x/y; tiêu đề theo lọc + "n việc"; chạm lại chip bỏ lọc.
- Chip lọc cuộn ngang, đang chọn có dấu tích; rỗng riêng từng lọc + Xem việc hôm nay; tải = skeleton; không banner, không ảnh.
