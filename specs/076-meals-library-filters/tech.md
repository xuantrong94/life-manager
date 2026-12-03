Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `features/meals/schema.ts`: `RecipeView` thêm `types`, `efforts`, `keeps` (mảng); `parseRecipeView`, `recipeListHref` đọc/ghi `?type=soup,vegetable&effort=quick&keeps=keeps`, bỏ giá trị lạ và lặp, thứ tự theo hằng.
- Dùng lại `DISH_TYPES`, `EFFORTS`, `KEEPS` và nhãn `meals.dishTypes/efforts/keeps`.
- `features/meals/queries.ts` `listRecipes`: thêm `inArray` cho từng nhóm có giá trị.
- `features/meals/components/RecipeFilterSheet.tsx` (mới): `components/shared/Sheet`, `Chip`; trạng thái nháp cục bộ, chỉ Áp dụng mới gọi `go`.
- `RecipeLibrary.tsx`: nút Bộ lọc, chip đang lọc, Xóa lọc, cờ `filtered`, `clear()`.
- `app/(site)/meals/page.tsx`: chỉnh khung chờ nếu cần.
- Chuỗi mới ở `src/lib/i18n/vi.ts`.
- Tài liệu: epics.md story 5.14; EXPERIENCE hoặc đặc tả userflow `docs/dac-ta-ui-thuc-don.md` mục thư viện.
