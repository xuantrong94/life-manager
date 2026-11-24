# Bằng chứng chạy ui-ux-pro-max — Ghi Giao dịch (Story 3.2)

Ngày: 2026-11-24. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), mockup `mockup.html` (dựng từ mẫu feat-0027).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "number input keyboard numeric"` (nhóm Mobile Keyboards, Input Types) | Ô Số tiền dùng `inputMode="numeric"` để mở bàn phím số; tự focus khi mở sheet. |
| `--domain ux "undo delete soft toast"` (nhóm Toast Notifications, `undo-support`) | Xóa mềm kèm toast "Hoàn tác" 6 giây; toast lưu xong 4 giây kèm nút "Xem". |
| `--domain ux "form error inline"` (nhóm Error Placement, Focusable Error Summary) | Lỗi cụ thể dưới từng trường, nối `aria-describedby`; có tóm tắt lỗi ở đầu biểu mẫu khi gửi hỏng. |
| `--domain ux "icon color picker radio group"` (đã chạy ở feat-0027, `color-not-only`) | Số tiền có dấu +/-, không chỉ dựa vào màu; chip Chi/Thu/Danh mục là radio có nhãn. |
Task phải chạy lại các truy vấn khi dựng thật và ghi kết quả vào report.

## Đo tương phản (WCAG, token thật, cùng cặp đã đo ở feat-0027)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: ink-primary / trắng | 14,9:1 | AAA |
| Sáng: ink-secondary / trắng | 5,29:1 | AA chữ |
| Sáng: viền #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Tối: ink-secondary / nền #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền #77736B / nền | 3,65:1 | 3:1 ranh giới |
Số tiền chi dùng `danger` hoặc `ink-primary` kèm dấu trừ; phải đo lại cặp `danger` trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Sheet: số tiền ở đầu, chip Chi/Thu, chip Danh mục, phần "Thêm chi tiết" (Ví, ngày, ghi chú); tab Giao dịch nhóm theo ngày; xóa mềm + Hoàn tác. Không banner, không ảnh; icon Lucide.
