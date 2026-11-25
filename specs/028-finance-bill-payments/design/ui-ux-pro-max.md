# Bằng chứng chạy ui-ux-pro-max — Trả hóa đơn (Story 3.6)

Ngày: 2026-11-25. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0031).

## Truy vấn và cách áp dụng
Dùng lại kết quả đã chạy ở feat-0027..0031 (`undo-support`, `color-not-only`, `touch-target-size`, `confirmation-dialogs`, `success-feedback`, `contextual-live-badge-updates`): nút Đã trả ≥ 44px có tên nêu hóa đơn; kết quả thông báo bằng vùng aria-live; Hoàn tác 6 giây; dòng Đã trả có chữ "đã ghi chi" / "bỏ qua ghi chi" không chỉ dựa vào màu. Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (cùng cặp đã đo ở feat-0030/0031)
Sáng: ink-primary/trắng 14,9:1; ink-secondary/trắng 5,29:1; viền #928D85/trắng 3,30:1. Tối: ink-secondary/nền 6,88:1; viền #77736B/nền 3,65:1. Viền nút Đã trả (accent) và chữ `danger` phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính
Nút "Đã trả" viền accent trên dòng hóa đơn; sheet ghi chi một cột, hai nút xếp dọc ("Ghi giao dịch" chính, "Bỏ qua" phụ); nhóm Đã trả dùng dấu tích trong vòng card-green. Không banner, không ảnh; icon Lucide.
