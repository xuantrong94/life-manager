| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:ensureFinanceDefaults | Gieo mặc định chỉ khi thiếu, không chạy giao dịch mỗi lần render | Giống: gieo Ví + 11 Danh mục, idempotent; khác: kiểm tồn tại 1 truy vấn trước khi mở giao dịch, khử trùng trong request | Cần | Mở rộng | Giữ một nguồn gieo duy nhất, chỉ đổi đường nóng | Fallback khi rỗng (Recommended) |
| fn:requireUser | Khử 5–6 lần gọi trùng mỗi request | Giống chữ ký và hành vi; khác: bọc React.cache | Cần | Mở rộng | Không tạo hàm mới, mọi nơi gọi tự hưởng lợi | Loại P1/P2 + cookieCache (Recommended) |
| fn:listHabits, fn:listActiveWallets, fn:listActiveCategories | Chạy 1 lần mỗi request dù AppShell gọi ở 2 slot | Giống chữ ký; khác: bọc React.cache | Cần | Mở rộng | Gom QuickAddSlot bar + fab mà không đổi cấu trúc AppShell | React.cache các truy vấn (Recommended) |
| cmp:AppShell | QuickAddSlot dùng bản ensureFinanceDefaults rẻ và đã khử trùng | Giống bố cục và lời gọi; khác: không còn giao dịch mỗi request | Cần | Mở rộng | Không đổi giao diện | React.cache các truy vấn (Recommended) |
| route:/finance | Suspense có key theo tab, tháng, bộ lọc | Giống skeleton FinancePageSkeleton; khác: thêm key | Cần | Mở rộng | Dùng lại skeleton có sẵn, không thêm loading.tsx | Chỉ key Suspense (Recommended) |
