# Đặc tả: Header trang /todo không nhảy bố cục khi đổi ngày hoặc bộ lọc

**Thư mục spec**: `specs/018-todo-header-layout-shift`
**Tạo ngày**: 2026-11-24
**Loại**: feat (tối ưu giao diện; Story 2.3, FR-15, UX-DR6; `ui: yes`)
**Đầu vào**: "task update layout shift (không liên quan modal) - tôi đánh giá đây là optimize hơn là lỗi; link related task; truy vết vị trí UI khác design ban đầu"

## Phạm vi
- **Có:** header `/todo` (Main Content) có chiều cao và vị trí hàng chip lọc **không đổi** giữa hôm nay, ngày khác và chế độ lọc; áp thiết kế ảnh tham chiếu 04/05 cho Main Content: eyebrow "Kế hoạch ngày", ngày ngắn 1 dòng, badge "Hôm nay" giữ chỗ, cụm ngày giữ chỗ (mờ + vô hiệu khi lọc), chip đang chọn nổi bật, khung trống nét đứt, bỏ nút "Thêm việc" khỏi header, nội dung full width.
- **Không:** khung điều hướng (SideNav, BottomTabBar, TopBar): ghi thành task riêng sau; DB, query, Server Action; thiết kế lại modal (task bug riêng).

## Truy vết
- `related`: `feat-0019:follows` (cụm ngày, chip lọc, `resolveHeading` — nơi thiết kế duyệt đã chứa cấu trúc tiêu đề khác nhau giữa hôm nay/ngày khác), `feat-0017:relates` (trang /todo, TodoList, khung trống).
- Bảng đối chiếu vị trí UI gốc → hiện trạng → mới: `design/truy-vet-thiet-ke.md`.

## Yêu cầu
- **R1**: header cao bằng nhau (và hàng chip cùng tọa độ y) ở hôm nay, ngày khác, lọc, ở 390 và 1280.
- **R2**: hàm thuần `formatWeekdayShort` (vi-VN, "Thứ Ba, 24/11/2026") có test; component `TodoDayHeader` mới.
- **R3**: cụm ngày khi lọc: mờ, `aria-disabled`, không nhận tiêu điểm; mọi điều khiển ≥ 44px.
- **R4**: khung trống ngày khác: tiêu đề "Việc ngày này" + mô tả theo ngày; chuỗi qua `vi.ts`; màu qua token.

## Clarifications

### Session 2026-11-24 (4 vòng, bảng đầy đủ ở qa.md)
- Phạm vi: chỉ Main Content theo ảnh 04/05; khung điều hướng thành task riêng sau.
- Bố cục: giữ chỗ cụm ngày (vô hiệu khi lọc); bỏ nút Thêm khỏi header (dùng nút + nổi và TopBar có sẵn); badge giữ chỗ.
- Nội dung/trạng thái: "Việc ngày này" + mô tả theo ngày; header đứng yên khi tải, chỉ skeleton danh sách.
- Tái sử dụng: tạo mới `formatWeekdayShort`, `TodoDayHeader`; còn lại tái sử dụng.
- Truy cập, dữ liệu, rủi ro: như qa.md; người dùng duyệt mockup ở vòng 4.
