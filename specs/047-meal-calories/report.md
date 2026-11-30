**Đã làm**
- `nutrition-data.ts`: 181 mục theo review-table (sinh bằng script). `calories.ts` (thuần): ghép tên, đổi ra gam, tính cả món và mỗi suất, lý do dòng chưa tính, `compareDayCalories` (chưa có nơi dùng).
- Công thức lưu thêm `foodId`, `grams` trong cột nguyên liệu, không migration; schema từ chối mục lạ và gam sai.
- Thẻ "Calo ước tính" ở trang chi tiết; trạng thái calo và phần "Đổi" trong biểu mẫu.
- Sửa FR-44 (PRD) và Story 5.8 (epics.md) sang chỉ tự tính; ghi deferred-work; cập nhật registry.

**Kiểm thử**
- Vitest 258/258, test:db 124/124 (thêm 3: lưu và đọc lại, từ chối mục lạ và gam sai, người khác không sửa được), tsc, eslint, next build đạt.
- Đối chiếu số trong `nutrition-data.ts` với từng trang PDF bằng script đọc thẳng file TS: 181 mục, 0 lệch kcal và thải bỏ. Soi bằng mắt 20 trang ngẫu nhiên ở bước chuẩn bị: khớp.
- Trình duyệt (Cốc Cốc, tài khoản tạm đã xóa): công thức mẫu ≈ 2.240 và ≈ 560 kcal, từng dòng 1.274, 680, 63, 124, 101; thiếu dữ liệu; không tính được; chọn mục, không tính, nhập gam, lỗi gam, lưu và mở lại, xóa gam khi đổi số lượng; mở "Đổi" và đi tới ô gam bằng bàn phím; vùng chạm nhỏ nhất 44px; không có lỗi trang.
- Ảnh trong `design/feat-0047/screens/` (390, 768, 1280 × light, dark; 375 chữ 200%; trạng thái chưa tính được). Trang không cuộn ngang. Chữ 200% thử bằng cách đặt cỡ chữ gốc 200%, không phải cài đặt chữ của thiết bị.

**Lệch so với kế hoạch**
- Tên hiện theo đúng bảng gốc (ví dụ "Dầu thảo mộc (Lạc, vừng, cám...)"), mockup viết gọn.
- "thìa canh", "thìa cà phê" được tính như muỗng.
- Ở chữ 200%, chữ "kcal" của hai số lớn xuống dòng.
- Phần "Đổi" không đóng được khi ô gam đang lỗi.
- Mockup không có chữ cho lý do "chưa biết gam của đơn vị" và "người tạo chọn không tính"; đã thêm hai câu ở vi.ts.
- Xuất thêm ngoài danh sách dự kiến: INGREDIENT_GRAMS_MAX, findNutritionFood, estimateIngredientCalories, canAdjustCalories và bốn kiểu.

**Còn lại:** xem deferred-work mục feat-0047. Ô gam đọc "1.500" là 1,5 (giống ô số lượng sẵn có).

Rà soát: tự rà diff, không dùng agent phụ.
