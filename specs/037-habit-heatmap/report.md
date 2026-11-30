**Đã làm:** thẻ "12 tuần gần nhất" ở `/habits/[id]` (bảy cột theo thứ, ba hoặc hai mức phân biệt bằng hình, dòng chi tiết, chú giải, đi bằng bàn phím), skeleton; hàm `buildHabitHeatmap`, `describeHeatmapDay`. Không đổi schema, không thêm truy vấn hay thư viện.

**Lệch kế hoạch:** ở chữ 200% số trong ô co theo bề rộng ô (khoảng 13px) vì cỡ gấp đôi lấn sang ô bên. `buildHabitHeatmap` trả thêm cờ `daily` để component dựng chú giải mà không xuất thêm hàm. Tái sử dụng thêm chuỗi thứ trong tuần của Lịch.

**Kiểm thử:** Vitest 203 đạt, test:db 96 đạt, tsc, eslint, build đạt. Playwright (Cốc Cốc) trên localhost, tài khoản thử đã xóa: ba loại Thói quen và trạng thái chưa ghi, một điểm dừng Tab, mũi tên, Home, End, không tới ngày tương lai, không chặn Alt/Ctrl/Cmd + mũi tên, vòng focus khác vòng chọn, chạm khi mất mạng, không lỗi console. Bề rộng ô: 41,3px (375) và 43,4px (390), cao 44px; chữ 200% không tràn ngang, không ô nào tràn chữ. Ảnh chụp ở `design/feat-0041/screens/` (390, 768, 1280 × light, dark), thêm forced-colors, chữ 200% và skeleton (light). Chưa kiểm bằng trình đọc màn hình thật và trên bản production.

**Việc còn lại:** xem `deferred-work.md`, mục self review of feat-0041.
