# Bằng chứng chạy ui-ux-pro-max — Hóa đơn định kỳ (Story 3.5)

Ngày: 2026-11-25. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0030).

## Truy vấn và cách áp dụng
Dùng lại kết quả đã chạy ở feat-0027/0028/0029/0030 (Number Formatting, Date Formatting, `undo-support`, `color-not-only`, `touch-target-size`, `chip-collection-reflow`): số tiền phân cách nghìn; ngày dạng ngắn; xóa có Hoàn tác 6 giây; trạng thái trễ có chữ "Trễ n ngày" kèm màu `danger`; vùng chạm 44px; hàng tab cuộn ngang. Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (cùng cặp đã đo ở feat-0030)
Sáng: ink-primary/trắng 14,9:1; ink-secondary/trắng 5,29:1; viền #928D85/trắng 3,30:1. Tối: ink-secondary/nền 6,88:1; viền #77736B/nền 3,65:1. Cặp `danger` (chữ "Trễ n ngày") phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính
Tab Hóa đơn riêng, 3 nhóm (Quá hạn đứng đầu), nhãn trạng thái bằng chữ, sheet thêm/sửa một cột, chu kỳ chọn bằng 3 chip radio. Không banner, không ảnh; icon Lucide.
