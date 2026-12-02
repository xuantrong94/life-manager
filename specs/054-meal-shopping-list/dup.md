| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_shopping_items (planned) | Mục đi chợ | Giống: đã khai tên bảng; khác: chưa có cột | Cần | Mở rộng | Chuyển planned thành active, thêm bảng danh sách | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:toRecipeSearchKey | Chuẩn hóa tên nguyên liệu | Giống hoàn toàn | Cần | Tái sử dụng | Bỏ dấu chữ thường | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:canonicalSpoonUnit, fn:parseQuantity | Chuẩn hóa đơn vị và số | Giống | Cần | Tái sử dụng | Gọi trực tiếp | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:getPlanForWeek, tbl:meal_plan_items, tbl:meal_plans | Lấy bữa của tuần đã duyệt | Giống: đọc plan; khác: nhiều tuần trong khoảng ngày | Cần | Mở rộng | Thêm truy vấn theo khoảng ngày | Danh sách theo ngày chọn |
| fn:notifyUndo, cmp:SegmentedNav | Hoàn tác xóa danh sách | Giống | Cần | Tái sử dụng | Toast 6 giây | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:listCalendarItems@meals (planned) | Buổi đi chợ trên Lịch | Giống tên; người dùng bỏ ngày | Không cần lúc này | Tạo mới | Để lại planned trong task này, làm sau; ghi deferred-work | Không có ngày, chỉ có danh sách |
| cmp:MealPlanView, cmp:RecipeLibrary | Lối vào danh sách | Giống | Cần | Mở rộng | Nút trên trang sẵn có | Trang /meals/shopping liệt kê các danh sách, tối đa 10 (Recommended) |
