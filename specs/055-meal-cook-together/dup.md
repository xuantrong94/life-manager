| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_plans, tbl:meal_plan_items | Thực đơn tuần của Phòng | Giống: cùng cấu trúc; khác: thuộc Phòng thay vì một người | Cần | Mở rộng | Thêm room_id, đổi ràng buộc duy nhất | Chuyển sang chế độ: Riêng tư hoặc Phòng, mỗi tuần một thực đơn mỗi bên (Recommended) |
| tbl:meal_shopping_lists, tbl:meal_shopping_items | Danh sách đi chợ của Phòng, nhận mua | Giống; khác: room_id và người nhận | Cần | Mở rộng | Thêm room_id; cột claimed_by | Người nhận mới tick Đã mua; bỏ nhận được (Recommended) |
| fn:getTargetKcal, tbl:meal_health_profiles | Mức calo khuyến nghị của thành viên | Giống: chỉ trả con số | Cần | Mở rộng | Thêm truy vấn theo thành viên Phòng, vẫn chỉ trả target_kcal | Thẻ từng thành viên: tên + mức khuyến nghị, so với calo ngày (Recommended) |
| fn:ownedBy, fn:ownedById (ownership.ts) | Kiểm quyền theo Phòng | Giống mục đích; khác: tư cách thành viên | Cần | Mở rộng | Thêm hàm kiểm quyền Phòng một chỗ trong features/meals | Công tắc Riêng tư / Phòng ở đầu Thực đơn tuần và Đi chợ (Recommended) |
| cmp:MealPlanView, cmp:ShoppingListView, cmp:ShoppingListsView, route:/meals/plan, route:/meals/shopping | Công tắc Phòng | Giống | Cần | Mở rộng | Thêm SegmentedNav phạm vi | Công tắc Riêng tư / Phòng ở đầu Thực đơn tuần và Đi chợ (Recommended) |
| fn:notifyUndo, cmp:SegmentedNav | Toast, công tắc | Giống | Cần | Tái sử dụng | Dùng nguyên | Công tắc Riêng tư / Phòng ở đầu Thực đơn tuần và Đi chợ (Recommended) |
