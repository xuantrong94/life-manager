| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_plans (planned) | Thực đơn của một người cho một tuần | Giống: đã khai kế hoạch bữa ăn; khác: chưa có cột chi tiết | Cần | Mở rộng | Chuyển planned thành active, thêm cột phương án, số người, ngày bận, trạng thái | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| fn:buildWeekDays, fn:startOfWeek, fn:formatWeekRange | Dựng 7 ngày, đầu tuần, nhãn khoảng tuần | Giống hoàn toàn | Cần | Tái sử dụng | Cùng quy ước tuần bắt đầu Thứ Hai | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:CalendarToolbar | Chuyển tuần ‹ Hôm nay › | Giống: chuyển kỳ theo URL; khác: Lịch có Tháng/Tuần | Cần | Tái sử dụng | Dùng lại mẫu, không viết bộ chuyển riêng | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:SegmentedNav | Tab Hôm nay / Cả tuần | Giống: tabs theo URL | Cần | Tái sử dụng | Như HabitTabs | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:TodoSortableList (@dnd-kit) | Kéo món giữa các bữa | Giống: dùng @dnd-kit; khác: kéo giữa nhiều vùng | Cần | Tái sử dụng | Cùng thư viện, announcements tiếng Việt, thêm nút Chuyển sang | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| fn:notifyUndo | Hoàn tác khi bỏ món | Giống hoàn toàn | Cần | Tái sử dụng | Toast 6 giây | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| fn:estimateRecipeCalories, fn:compareDayCalories | Calo ngày của thực đơn | Giống: đã làm ở 5.8 cho ngày | Cần | Tái sử dụng | Gọi trực tiếp | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:RecipeLibrary | Thêm nút "Thực đơn tuần" | Giống: trang Thực đơn | Cần | Mở rộng | Lối vào nằm trên trang sẵn có | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
