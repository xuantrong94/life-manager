| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:SideNav | Thanh bên thu gọn, Tiện ích, Sáng/Tối, tài khoản | Giống: thanh bên; khác: thu gọn được, thêm khối | Cần | Mở rộng | Giữ tên, dựng trên shadcn sidebar | shadcn sidebar, mở rộng cũ (Recommended) |
| cmp:AppShell | Thanh trên mới, thanh đầu điện thoại | Giống: khung trang | Cần | Mở rộng | Vẫn là khung duy nhất | shadcn sidebar, mở rộng cũ (Recommended) |
| const:NAV_ITEMS | Thêm nhóm Tiện ích | Giống: dữ liệu điều hướng một nơi | Cần | Mở rộng | Thêm nhóm, không tạo danh sách thứ hai | shadcn sidebar, mở rộng cũ (Recommended) |
| cmp:UserBadge | Thẻ tài khoản có email | Giống: avatar chữ cái và tên | Cần | Mở rộng | Thêm email tùy chọn | Nút thu gọn 240↔72px, Nút Sáng / Tối, Nhóm Tiện ích, Thẻ tài khoản có email |
| cmp:QuickAddButton, cmp:TabBar | Nút "Thêm nhanh", tab bar, nút tròn | Giống hoàn toàn về chức năng | Cần | Tái sử dụng | Chỉnh nhãn và vị trí nếu cần | Thanh đầu, giữ nút tròn |
| act:updateThemeAction, const:THEME_COOKIE, cmp:ThemeScript | Nút Sáng/Tối trên khung | Giống: lưu giao diện | Cần | Tái sử dụng | Không tạo action mới | Bật/tắt Sáng ↔ Tối (Recommended) |
| cmp:ThemePicker | Áp giao diện lên DOM và cookie | Giống: hàm applyDomTheme đang nằm riêng trong ThemePicker | Cần | Mở rộng | Tách applyDomTheme ra dùng chung | Bật/tắt Sáng ↔ Tối (Recommended) |
| fn:formatLongDate | Ngày dạng "Thứ Tư, 02/12/2026" và "Thứ 4, 02/12/2026" | Giống: định dạng ngày tiếng Việt; khác: dạng số | Cần | Tạo mới | Hai dạng mới trong lib/dates, giữ hàm cũ | Đồng ý (Recommended) |
