## Phân tích

- **Nguồn gốc**: nhảy bố cục nằm trong thiết kế đã duyệt của feat-0019 (hôm nay: `h1` + dòng phụ; ngày khác: chỉ `h1`; lọc: ẩn TodoDateNav); mã `resolveHeading()` cài đúng thiết kế. Không phải lỗi cài đặt, nên là task tối ưu, không phải bug. Chi tiết: `design/truy-vet-thiet-ke.md`.
- **Vì sao không bị phát hiện**: tiêu chí feat-0019/0017 không có yêu cầu "header giữ chiều cao"; ảnh đóng task chụp từng trạng thái riêng, không so cạnh nhau.
- **Giải pháp**: mọi biến thể dùng cùng một cấu trúc (eyebrow + ngày + badge giữ chỗ + cụm ngày giữ chỗ); đo bằng JS trong mockup: 11 khung, 0 lệch (mobile 88px/145px, desktop 56px/125px).
- **Rủi ro**: (1) chip wrap lệch nhẹ UX-DR5 "cuộn ngang" → chỉ wrap khi thiếu chỗ; (2) ảnh tham chiếu có khung điều hướng khác EXPERIENCE.md → ngoài phạm vi, task riêng; (3) màu ảnh tham chiếu ≠ token → dùng token (AD-7); (4) bỏ nút Thêm khỏi header: mobile còn nút + nổi, desktop còn "+ Thêm" TopBar, khung trống giữ nút riêng; (5) chuỗi mới vào `vi.ts` (AD-8); (6) hàm ngày nhận `date` chuỗi, múi giờ theo `dates.ts` (AD-4).
