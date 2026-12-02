| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:planWeek (plan.ts) | Dựng khung bữa và luật xếp | Giống: khung Trưa/Tối, khuôn, Bận/Rảnh, chia sẻ, suất; khác: người chọn món là AI | Cần | Mở rộng | Tách phần dựng khung và phần kiểm luật dùng chung, thêm bộ chọn theo AI | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| act:createPlanAction | Ghi bản nháp vào tuần | Giống: transaction, khóa tuần, ghi đè; khác: món do AI | Cần | Mở rộng | Thêm Server Action áp dụng nháp AI, dùng lại các bước ghi | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| fn:suggestDishes, fn:isAiEnabled, const:AI_MODEL (ai.ts) | Gọi Gemini | Giống: máy khách, timeout 30 giây, phân loại lỗi; khác: lược đồ JSON và prompt | Cần | Mở rộng | Dùng chung máy khách; thêm hàm riêng cho lập nháp | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| tbl:meal_ai_attempts, fn:getAiQuota | Đếm lượt 10/24 giờ | Giống hoàn toàn | Cần | Mở rộng | Thêm cột loại lượt; chung hạn mức | Chung bộ đếm 10 lượt (Recommended) |
| cmp:PlanCreateSheet | Tùy chọn phương án, người, Bận/Rảnh | Giống | Cần | Tái sử dụng | Nhúng phần tùy chọn vào bước 1 | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| fn:notifyUndo | Hoàn tác sau Áp dụng | Giống | Cần | Tái sử dụng | Toast 6 giây | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| cmp:MealPlanView | Thêm nút vào trang tuần | Giống | Cần | Mở rộng | Lối vào ở trang sẵn có | Trong /meals/plan, chọn tay (Recommended) |
