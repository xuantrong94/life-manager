**Đã làm:** mục "Ghi nhận thói quen" của menu "+" mở `HabitPickerSheet` (đang tải, rỗng, lỗi + "Thử lại", "Đã xong hôm nay"), chọn một dòng mở `HabitLogSheet`; ghi xong ở nguyên trang, có toast Hoàn tác (`notifyHabitLogSaved`, tab Hôm nay dùng chung phần dựng toast); `listHabitsTodayAction`; ngày mặc định gom vào `resolveQuickAddDate`; Server Action thói quen làm mới thêm trang chủ. Không bảng, không migration.

**Kiểm thử:** vitest 370/370; test:db 175/175 trên Postgres local; tsc, eslint, build đạt. Playwright (Cốc Cốc, localhost, 390 và 1280): cả 5 mục menu, Hoàn tác, Back, Escape, trả tiêu điểm, bàn phím, tab Hôm nay, trang chi tiết, trang chủ, đang tải, tải lỗi, mất mạng, chữ 200%, dòng cao ≥ 44px đều đạt, không lỗi console. Ảnh ở `design/feat-0085/screens/` (390, 768, 1280 × light, dark).

**Lỗi hydration (FR-005):** không tái hiện được trên bản dev và bản build (`specs/083-quick-add-habit/evidence/hydration.md`). Thấy lỗi khác: sheet "+" mở khi dữ liệu chưa tải xong bị tự đóng (1280), ở 390 nút "+" chưa phản hồi trong lúc chờ. Chưa sửa vì phải đổi khung `AppShell`; đã ghi vào `deferred-work.md`, cần task bug riêng khi người dùng duyệt.

**Lệch so với kế hoạch:** không sửa `QuickAddButton`/`AppShell`; thêm prop `fallbackFocus` cho `HabitLogSheet`; mục 10 của task đổi `~ cmp:QuickAddButton` thành `~ cmp:HabitLogSheet` cho đúng mã đã sửa.

**Việc còn lại:** chưa commit.
