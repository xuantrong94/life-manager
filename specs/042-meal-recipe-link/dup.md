| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:RecipeSheet | Thêm tab Lấy từ link | Giống: biểu mẫu công thức | Cần | Mở rộng | Một biểu mẫu kiểm tra duy nhất | Một nút, Tabs trong sheet (Recommended) |
| cmp:RecipeLibrary | Truyền số lượt còn | Giống: lối vào thêm | Cần | Mở rộng | Giữ một nút | Một nút, Tabs trong sheet (Recommended) |
| act:createRecipeAction | Lưu công thức lấy từ link | Giống: đường lưu | Cần | Tái sử dụng | Không thêm đường lưu mới | Code trước, AI dự phòng (Recommended) |
| fn:normalizeSourceUrl | Kiểm và chống trùng link | Giống: cùng quy tắc link | Cần | Tái sử dụng | Một cách chuẩn hóa | Code trước, AI dự phòng (Recommended) |
| fn:isSeasoningName | Gợi ý gia vị cho nguyên liệu lấy về | Giống: cùng gợi ý | Cần | Tái sử dụng | Một danh sách | Để trống bắt kiểm tra (Recommended) |
| fn:parseQuantity | Đọc số trong dòng nguyên liệu | Giống: đọc số. Khác: dòng có đơn vị, tên, phân số | Cần: chưa có hàm tách cả dòng | Tạo mới | parseIngredientLine dùng lại parseQuantity | Để trống bắt kiểm tra (Recommended) |
| const:SEGMENT_TRACK | Tabs bo tròn | Giống: khung tabs | Cần | Mở rộng | Lưới vẫn bo như cũ | Chỉ tabs |
| cmp:SegmentedField | Tabs có nội dung trong sheet | Giống: kiểu dáng. Khác: có panel, role tab | Cần: SegmentedField là radio | Tạo mới | ui/tabs của shadcn, dùng chung kiểu dáng | Một nút, Tabs trong sheet (Recommended) |
