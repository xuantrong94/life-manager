# Bằng chứng chạy ui-ux-pro-max — Việc: tick và tiến độ (Story 2.2)

Ngày: 2026-11-23. Skill: `.claude/skills/ui-ux-pro-max`. Phong cách: `design-system/life-manager/MASTER.md` (token dự án thắng), EXPERIENCE.md (UX-DR7, UX-DR11), mockup `mockup.html` (dựng tay).

## Truy vấn đã chạy và cách áp dụng
| Truy vấn | Kết quả dùng |
|---|---|
| `--domain ux "checkbox touch target label"` | Touch Target Size: web theo WCAG Target Size, dự án chọn ≥44px (MASTER); Touch Spacing: khoảng cách ≥8px. Áp dụng: hộp kiểm 24px trong vùng chạm 44px, cách nút ⋯ ≥8px. |
| `--domain ux "progress indicator label"` | Progress Indicators: dùng thanh tiến độ; Focus States: vòng focus rõ trên mọi điều khiển. Áp dụng: ProgressBar kèm nhãn chữ x/y (UX-DR7), vòng focus ở hộp kiểm. |
| `--domain ux "optimistic update feedback"` | Content Jumping: giữ chỗ để nội dung không nhảy khi cập nhật. Áp dụng: hàng xong đứng nguyên vị trí, nhãn x/y dùng số tabular, không toast khi thành công. Không có quy tắc riêng cho cập nhật lạc quan; nêu rõ: dựa vào AR7 và NFR-2. |

## Đo tương phản (WCAG, từ token thật; cặp đã đo cho cùng token ở feat-0016/feat-0017)
| Cặp | Tỉ lệ | Đạt |
|---|---|---|
| Sáng: tiêu đề gạch ngang ink-secondary / trắng | 5,29:1 | AA chữ |
| Sáng: viền hộp kiểm #928D85 / trắng | 3,30:1 | 3:1 ranh giới |
| Sáng: dấu tích trắng / nền hộp kiểm accent #3F7D58 | 4,90:1 | 3:1 đồ họa |
| Tối: ink-secondary / #1B1B1A | 6,88:1 | AA chữ |
| Tối: viền hộp kiểm #77736B / nền | 3,65:1 | 3:1 ranh giới |
| Tối: dấu tích #10231A / accent #7CC096 | 7,70:1 | AAA |
| Thanh tiến độ accent / track hairline | đo lại trên bản dựng thật | cần 3:1 |
Task phải đo lại trên bản dựng thật.

## Quyết định thiết kế chính (từ phỏng vấn)
- Khối tiến độ dưới ngày: nhãn x/y + ProgressBar 6px (aria-live polite); 0 việc thì ẩn; xong hết thanh đầy, không pháo hoa.
- Hộp kiểm bên trái, vùng chạm 44px; hàng xong đứng nguyên, dấu tích + gạch ngang + chữ ink-secondary; chạm chữ mở Sửa.
- Lưu lỗi: hoàn lại + toast "Không lưu được, thử lại"; thành công không toast.
