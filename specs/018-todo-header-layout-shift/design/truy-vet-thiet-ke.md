# Truy vết thiết kế: header trang `/todo` (Main Content)

Mục đích: ghi vị trí UI được đổi so với **thiết kế ban đầu đã duyệt** và nguồn của từng chỗ lệch, để task sau không lặp lại.

## Task đã sinh ra hiện trạng
- `feat-0017` (Story 2.1): trang `/todo`, TodoList, nút Thêm việc, khung trống. Thiết kế: `.../story-2.1-tao-sua-xoa-viec/design/feat-0017/`.
- `feat-0019` (Story 2.3): cụm ‹ Hôm nay ›, chip lọc, `resolveHeading()`. Thiết kế: `.../story-2.3-chuyen-ngay-va-loc/design/feat-0019/`.

## Nguồn gốc layout shift (đã kiểm mockup gốc)
Mockup đã duyệt của feat-0019 vẽ **hai cấu trúc tiêu đề khác nhau**: hôm nay = `h1` "Việc hôm nay" + dòng phụ ngày dài; ngày khác = `h1` là ngày dài, không dòng phụ (khung `frame m` thứ hai và ảnh `screens/todo-other-date-390-light.png`). Mã hiện tại (`resolveHeading` trong `TodoList.tsx`) cài đúng như mockup, nên **sự nhảy bố cục đã nằm trong thiết kế duyệt**, không phải sai khác khi cài đặt; tiêu chí của feat-0019 không có yêu cầu "header giữ chiều cao khi chuyển ngày".

## Bảng đối chiếu theo vị trí UI
| Vị trí UI | Thiết kế gốc (task, nguồn) | Hiện trạng | Thiết kế mới (nguồn) | Ghi chú |
|---|---|---|---|---|
| Tiêu đề trang | feat-0019 mockup: hôm nay "Việc hôm nay" + ngày phụ; ngày khác: ngày là tiêu đề | `resolveHeading()` 2 dòng/1 dòng → nhảy | Eyebrow "Kế hoạch ngày" + ngày ngắn 1 dòng + badge "Hôm nay" giữ chỗ (ảnh 04, 05; mockup.html) | Đổi định dạng ngày: dài → ngắn "Thứ Ba, 24/11/2026" (hàm mới) |
| Cụm ‹ Hôm nay › | feat-0019: ba nút (tròn ‹ ›, pill Hôm nay) ở **hàng riêng** dưới tiêu đề (`screens/todo-filter-1280-light.png`) | Giống gốc; **ẩn hẳn khi chọn bộ lọc** → nhảy | Mobile: cùng hàng eyebrow; desktop: thanh pill liền khối bên phải; luôn giữ chỗ, mờ khi lọc | Thiết kế mới không vẽ chế độ lọc; quyết định người dùng: giữ chỗ + vô hiệu hóa |
| Chip lọc | feat-0019: chip viền, chưa nổi bật mục chọn | Giống gốc | Chip đang chọn nền accent, chữ on-accent (ảnh 04, 05) | Xuống dòng khi chữ 200% (khuyến nghị ui-ux-pro-max, lệch nhẹ UX-DR5) |
| Nút "Thêm việc" | feat-0017/0019: nút pill ở **góc phải header** khi có việc | Giống gốc | **Bỏ khỏi header**; dùng nút + nổi (mobile) và "+ Thêm" TopBar (desktop) có sẵn; nút trong khung trống giữ | Thiết kế mới chỉ vẽ trạng thái rỗng; quyết định người dùng |
| Khung trống | feat-0017: EmptyState liền, `todo-empty-390-light.png` | EmptyState tiêu đề = tiêu đề header | Khung nét đứt bo 24px, icon ClipboardCheck trong khối nền; ngày khác tiêu đề "Việc ngày này" (ảnh 04, 05) | Ảnh 03 phải lấy ngày làm tiêu đề → đổi |
| Độ rộng nội dung | feat-0019 mockup: `.wrap{max-width:640px}` | `max-w-[640px]` lệch trái ở desktop | Full width vùng Main Content (ảnh 05) | Đổi so với mockup gốc |
| Khung điều hướng (SideNav, BottomTabBar, TopBar) | feat-0014 / EXPERIENCE.md: 4 tab + Thêm | Theo gốc | Ảnh 04/05 vẽ tab khác (Trang chủ, Lịch, To-do, Thói quen, Cài đặt), logo LM + chuông, sidebar khác | **Ngoài phạm vi**; người dùng chọn ghi thành task riêng sau; lệch EXPERIENCE.md |
| Màu | Token `--accent` #3F7D58 | Theo token | Ảnh tham chiếu dùng xanh đậm hơn theo cảm quan | Dùng token (AD-7), không lấy mã từ ảnh |

## Sau khi làm xong (điền khi đóng task)
Ảnh chụp thật ở `design/<id>/screens/` và số đo chênh vị trí hàng chip giữa các trạng thái; ghi lại mọi chỗ khác thiết kế mới.
