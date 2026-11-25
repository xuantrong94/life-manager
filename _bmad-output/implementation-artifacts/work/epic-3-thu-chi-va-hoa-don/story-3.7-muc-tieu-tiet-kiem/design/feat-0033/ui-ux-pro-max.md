# Bằng chứng chạy ui-ux-pro-max — Mục tiêu tiết kiệm (Story 3.7)

Ngày: 2026-11-25. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0030/0031/0032).

## Truy vấn và cách áp dụng
Dùng lại kết quả đã chạy ở feat-0027..0032 (progress bar có nhãn chữ, `undo-support`, `color-not-only`, `touch-target-size`, `success-feedback`, `contextual-live-badge-updates`, `chip-collection-reflow`): thanh tiến độ luôn kèm nhãn chữ và phần trăm; đạt mục tiêu có chữ "Đã đạt mục tiêu" không chỉ dựa vào màu; quá hạn có chữ kèm `danger`; nút Góp thêm ≥ 44px nêu tên mục tiêu; kết quả góp qua aria-live; không ăn mừng gây áp lực (UX-DR14). Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (cùng cặp đã đo ở feat-0030..0032)
Sáng: ink-primary/trắng 14,9:1; ink-secondary/trắng 5,29:1; viền #928D85/trắng 3,30:1. Tối: ink-secondary/nền 6,88:1; viền #77736B/nền 3,65:1. Chữ `danger` và nhãn "Đã đạt mục tiêu" (accent) phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính
Tab Tiết kiệm riêng, 2 nhóm; mỗi mục tiêu một khối có nhãn tiến độ, thanh, nhãn hạn và nút "Góp thêm" viền accent; sheet thêm/sửa hai cột cho Số tiền đích và Đã tích lũy; Góp thêm có xem trước. Không banner, không ảnh; icon Lucide.
