# Bằng chứng chạy ui-ux-pro-max — Hóa đơn trên Lịch và To-do (Story 3.8)

Ngày: 2026-11-25. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0031/0032 và Lịch/To-do hiện có).

## Truy vấn và cách áp dụng
Dùng lại kết quả đã chạy ở feat-0018..0032 (`color-not-only`, `touch-target-size`, `undo-support`, `contextual-live-badge-updates`, `chip-collection-reflow`, `dragging-alternative`): nhãn "Hóa đơn" và "Trễ n ngày" bằng chữ kèm màu; ô tick ≥ 44px nêu tên hóa đơn; mục chỉ đọc không đưa ra thao tác kéo thả; tiến độ x/y qua aria-live; Hoàn tác 6 giây. Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (cùng cặp đã đo ở feat-0030..0033)
Sáng: ink-primary/trắng 14,9:1; ink-secondary/trắng 5,29:1; viền #928D85/trắng 3,30:1. Tối: ink-secondary/nền 6,88:1; viền #77736B/nền 3,65:1. Chữ và viền `danger` của nhãn "Trễ n ngày" và viền mục Hóa đơn phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính
Mục Hóa đơn nhận diện bằng nhãn chữ "Hóa đơn" (không phụ thuộc màu) và viền trái trung tính trên Lịch; trên To-do là hàng chỉ đọc có ô tick và tiêu đề liên kết; sheet ghi chi tái dùng của Story 3.6. Không banner, không ảnh; icon Lucide.
