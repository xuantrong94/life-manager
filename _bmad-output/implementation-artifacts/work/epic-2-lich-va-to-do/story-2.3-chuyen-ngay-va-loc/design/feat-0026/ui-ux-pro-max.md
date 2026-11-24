# Bằng chứng chạy ui-ux-pro-max — Sắp xếp thủ công Việc (Story 2.3, phần còn lại)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0019/0021/0022).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "drag and drop alternative"` (quy tắc `dragging-alternative`, `keyboard-shortcuts`) | Mọi hành động kéo có thay thế một ngón và bàn phím: menu "Chuyển lên/xuống" và kéo bằng bàn phím của dnd-kit. |
| `--domain ux "drag threshold gesture conflict"` (quy tắc `drag-threshold`, `gesture-conflicts`) | Chỉ kéo từ tay cầm riêng, có ngưỡng kéo; cảm ứng không kéo để không xung đột cuộn. |
| `--domain ux "touch target size"` (quy tắc `touch-target-size`) | Tay cầm và mục menu cao ≥ 44px. |
| `--domain ux "undo feedback optimistic"` (quy tắc `undo-support`, `error-recovery`) | Đổi ngay, lưu lỗi thì hoàn lại và toast. |
| `--domain ux "screen reader live announcement"` (quy tắc `voiceover-sr`, `contextual-live-badge-updates`) | Thông báo vị trí qua vùng aria-live, câu tiếng Việt đầy đủ ("Đã chuyển … lên vị trí 2/5"). |
Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0019/0022/0023)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-primary / trắng | 14,9:1 | AAA |
| Sáng: ink-secondary (dòng phụ, tay cầm) / trắng | 5,29:1 | AA chữ |
| Sáng: viền #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền #77736B / nền | 3,65:1 | 3:1 ranh giới |
Tay cầm dùng `ink-secondary` (≥ 3:1 cho thành phần giao diện); viền accent của hàng đang kéo phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Desktop: tay cầm ⋮⋮ ở đầu hàng; điện thoại: menu ⋯ có Chuyển lên/Chuyển xuống.
- Chỉ danh sách theo ngày; thứ tự thủ công đè lên giờ; Việc mới xếp cuối. Không banner, không ảnh.
