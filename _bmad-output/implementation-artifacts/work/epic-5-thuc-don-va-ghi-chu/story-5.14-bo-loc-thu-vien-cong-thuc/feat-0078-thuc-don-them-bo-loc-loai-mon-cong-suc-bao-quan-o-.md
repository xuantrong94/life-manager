---
id: feat-0078
type: feat
epic: "5"
story: "5.14"
title: "Thực đơn: thêm bộ lọc loại món, công sức, bảo quản ở thư viện"
description: "Nút Bộ lọc ở thư viện Công thức: chọn nhiều loại món, công sức, bảo quản; lọc ở máy chủ, giữ trên địa chỉ trang, có chip bỏ nhanh."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: a142f1d9
blocked_by: []
blocked_reason: ""
related: [feat-0073:follows, feat-0076:relates]
fr: [FR-34]
phu: []
created: 2026-12-03 22:55
closed: 2026-12-04 01:24
closed_by: agent
speckit_dir: specs/076-meals-library-filters
---

# feat-0078 — Thực đơn: thêm bộ lọc loại món, công sức, bảo quản ở thư viện

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Nút Bộ lọc ở thư viện Công thức: chọn nhiều loại món, công sức, bảo quản; lọc ở máy chủ, giữ trên địa chỉ trang, có chip bỏ nhanh.

## 2. Yêu cầu thô
"thêm các filter ở trang thực đơn".

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Trang Thực đơn (thư viện công thức) đang có ô tìm tên, "Tất cả", "Của tôi" và chip thẻ. Bạn muốn thêm những bộ lọc nào? | Loại món, Công sức, Bảo quản |
| 1 | Phạm vi và loại trừ | Các bộ lọc mới kết hợp với nhau thế nào? | Chọn nhiều (Recommended) |
| 1 | Bố cục | Các bộ lọc mới đặt ở đâu trên trang Thực đơn? | Nút "Bộ lọc" (Recommended) |
| 1 | Phạm vi và loại trừ | Bộ lọc mới áp dụng ở những đâu? | Chỉ thư viện (Recommended) |
| 2 | Tái sử dụng registry | Bộ lọc Loại món, Công sức, Bảo quản: mở rộng thư viện, hàm đọc địa chỉ và hàm truy vấn đang có, dùng Sheet và Chip sẵn; lọc ở máy chủ; lựa chọn nằm trên địa chỉ trang, không lưu theo tài khoản; không bảng mới, không migration. Đồng ý? | Đồng ý (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Bộ lọc Loại món, Công sức, Bảo quản: mở rộng thư viện, hàm đọc địa chỉ và hàm truy vấn đang có, dùng Sheet và Chip sẵn; lọc ở máy chủ; lựa chọn nằm trên địa chỉ trang, không lưu theo tài khoản; không bảng mới, không migration. Đồng ý? | Đồng ý (Recommended) |
| 2 | Lỗi và ca biên | Trong bảng Bộ lọc: chọn xong bấm Áp dụng mới lọc; chip đang lọc ngoài trang bấm là bỏ ngay; đổi lọc thì về trang đầu; giá trị lạ trên địa chỉ bị bỏ qua; không có kết quả thì Xóa bộ lọc xóa hết, kể cả chữ tìm. Đồng ý? | Đồng ý (Recommended) |
| 2 | Kiểm thử | Kiểm thử: Vitest cho đọc/ghi địa chỉ lọc, test:db cho truy vấn kết hợp, tsc/lint/build, ảnh thật 390/768/1280 sáng và tối. Rủi ro thấp, dựa trên feat-0073 và feat-0076 đã xong, không thêm thư viện. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phụ thuộc và rủi ro | Kiểm thử: Vitest cho đọc/ghi địa chỉ lọc, test:db cho truy vấn kết hợp, tsc/lint/build, ảnh thật 390/768/1280 sáng và tối. Rủi ro thấp, dựa trên feat-0073 và feat-0076 đã xong, không thêm thư viện. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phạm vi và loại trừ | Task bộ lọc công thức ghi vào story nào? | Story 5.14 mới (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Khi đang tải giữ danh sách cũ mờ đi; không kết quả có nút Xóa bộ lọc; mất mạng theo dải báo sẵn có. Truy cập: chip có trạng thái nhấn và dấu tick, dùng được bằng bàn phím, nút Back đóng bảng. Đồng ý? | Đồng ý (Recommended) |
| 3 | Truy cập | Khi đang tải giữ danh sách cũ mờ đi; không kết quả có nút Xóa bộ lọc; mất mạng theo dải báo sẵn có. Truy cập: chip có trạng thái nhấn và dấu tick, dùng được bằng bàn phím, nút Back đóng bảng. Đồng ý? | Đồng ý (Recommended) |
| 3 | Chế độ sáng tối | Dùng token màu dự án cho sáng và tối; chữ giao diện ở vi.ts; tên nhóm và giá trị theo app; không thêm banner, ảnh hay tài nguyên mới. Đồng ý? | Đồng ý (Recommended) |
| 3 | Nội dung chữ | Dùng token màu dự án cho sáng và tối; chữ giao diện ở vi.ts; tên nhóm và giá trị theo app; không thêm banner, ảnh hay tài nguyên mới. Đồng ý? | Đồng ý (Recommended) |
| 3 | Tài nguyên và banner | Dùng token màu dự án cho sáng và tối; chữ giao diện ở vi.ts; tên nhóm và giá trị theo app; không thêm banner, ảnh hay tài nguyên mới. Đồng ý? | Đồng ý (Recommended) |
| 3 | Duyệt thiết kế | Xem mockup-bo-loc-thu-vien.html: nút Bộ lọc cạnh ô tìm (điện thoại chỉ còn icon), bảng chọn 3 nhóm, chip đang lọc và Xóa lọc bên dưới. Bạn duyệt thiết kế này chưa? | Đúng, đã duyệt |

## 4. Phân tích và gợi ý
- Phụ thuộc: feat-0073 (giao diện thư viện), feat-0076 (ảnh thu nhỏ trên thẻ), feat-0077 (cỡ control gọn); tất cả đã done.
- Không đổi dữ liệu. `dish_type`, `effort`, `keeps` đã có trên `meal_recipes`; thư viện tối đa vài nghìn dòng nên chưa thêm chỉ mục.
- Rủi ro điều hướng: `Sheet` dùng chung tự đẩy mục lịch sử để Back đóng bảng; bấm Áp dụng vừa đóng bảng vừa đổi địa chỉ phải không bị `history.back()` hoàn tác (xem `useSheetNavigate`).
- Bộ lọc lạc quan hiện có (`useOptimistic`) phải gồm ba nhóm mới để bấm nhanh hai chip không mất cái trước.
- Cờ "đang lọc" (phân biệt thư viện rỗng với không có kết quả) phải tính cả ba nhóm mới.
- Đối chiếu AD-1: công thức dùng chung, chỉ "Của tôi" dùng userId; AD-6 token màu; AD-7 chuỗi ở vi.ts.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:listRecipes | Lọc thêm loại món, công sức, bảo quản | Giống: truy vấn thư viện; khác: thêm điều kiện | Cần | Mở rộng | Một truy vấn | Đồng ý (Recommended) |
| cmp:RecipeLibrary | Nút Bộ lọc và chip đang lọc | Giống: thanh lọc hiện có | Cần | Mở rộng | Một thư viện | Đồng ý (Recommended) |
| cmp:FinanceFilters | Bộ lọc công thức | Giống: bộ lọc; khác: miền và kiểu chọn nhiều trong bảng | Cần | Tạo mới | Khác bố cục đã chốt | Nút "Bộ lọc" (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `features/meals/schema.ts`: `RecipeView` thêm `types`, `efforts`, `keeps` (mảng); `parseRecipeView`, `recipeListHref` đọc/ghi `?type=soup,vegetable&effort=quick&keeps=keeps`, bỏ giá trị lạ và lặp, thứ tự theo hằng.
- Dùng lại `DISH_TYPES`, `EFFORTS`, `KEEPS` và nhãn `meals.dishTypes/efforts/keeps`.
- `features/meals/queries.ts` `listRecipes`: thêm `inArray` cho từng nhóm có giá trị.
- `features/meals/components/RecipeFilterSheet.tsx` (mới): `components/shared/Sheet`, `Chip`; trạng thái nháp cục bộ, chỉ Áp dụng mới gọi `go`.
- `RecipeLibrary.tsx`: nút Bộ lọc, chip đang lọc, Xóa lọc, cờ `filtered`, `clear()`.
- `app/(site)/meals/page.tsx`: chỉnh khung chờ nếu cần.
- Chuỗi mới ở `src/lib/i18n/vi.ts`.
- Tài liệu: epics.md story 5.14; EXPERIENCE hoặc đặc tả userflow `docs/dac-ta-ui-thuc-don.md` mục thư viện.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0078/](design/feat-0078/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0078/ui-ux-pro-max.md](design/feat-0078/ui-ux-pro-max.md)
- Mã duyệt: `a142f1d9` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0078/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt a142f1d9 — nguyên văn người dùng: «duyệt a142f1d9» (2026-12-03 22:55)

## 8. Phạm vi và tiêu chí chấp nhận
- Mở Bộ lọc, chọn nhiều giá trị, Áp dụng: danh sách đúng "hoặc" trong nhóm, "và" giữa các nhóm cùng chữ tìm, thẻ, Của tôi (FR-001..003, SC-001).
- Đóng bảng không Áp dụng thì không đổi; Bỏ chọn hết rồi Áp dụng thì hết lọc nhóm (FR-002).
- Địa chỉ giữ bộ lọc; mở link và Back cho kết quả đúng; giá trị lạ bị bỏ (FR-004).
- Chip đang lọc bỏ được ngay; Xóa lọc chỉ bỏ ba nhóm; Xóa bộ lọc ở trạng thái rỗng bỏ hết (FR-005, FR-007).
- Đổi lọc về trang đầu; Xem thêm giữ lọc (FR-006).
- Khớp mockup ở 390/768/1280 sáng và tối, không cuộn ngang, dùng được bằng bàn phím, Back đóng bảng (FR-008, SC-002).

## 9. Checklist
- [x] Đọc và ghi địa chỉ lọc (RecipeView) kèm Vitest
- [x] Truy vấn listRecipes lọc ba nhóm kèm test:db
- [x] Bảng Bộ lọc, nút, chip đang lọc, Xóa lọc trong thư viện; chuỗi ở vi.ts
- [x] Sửa epics và đặc tả userflow mục thư viện
- [x] Kiểm trình duyệt, bàn phím, Back; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:RecipeFilterSheet
~ cmp:RecipeLibrary
~ fn:listRecipes

## 11. Nhật ký task
- 2026-12-03 22:55 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-04 01:12 · started · ready → in-progress
- 2026-12-04 01:23 · review · in-progress → review
- 2026-12-04 01:24 · done · Thực đơn: thêm bộ lọc Loại món, Công sức, Bảo quản ở thư viện Công thức (/meals)

## 12. Kết quả và Report
Đã cài đặt bộ lọc thư viện Công thức 3 nhóm (Loại món, Công sức, Bảo quản): parseRecipeView + recipeListHref đọc/ghi URL ?type=...&effort=...&keeps=... (bỏ qua giá trị lạ/trùng, chuẩn thứ tự), listRecipes lọc OR trong nhóm và AND giữa các nhóm kết hợp q/tag/mine, tạo RecipeFilterSheet + nút Bộ lọc kèm số tiêu chí + hàng chip đang lọc (bấm gỡ ngay + Xóa lọc) + làm mờ danh sách khi tải, cập nhật epics.md và docs/dac-ta-ui-thuc-don.md. Đã chụp ảnh thực tế trên 390/768/1280 × sáng/tối tại design/feat-0078/screens/, kiểm tra Back đóng bảng không áp dụng, 0 lỗi console, 0 tràn ngang. Đã chạy tsc --noEmit, eslint, vitest (36 file, 337 test), test:db meals (15/15), playwright (3/3), next build --webpack, registry.py check.

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát code & giao diện thực tế: phát hiện và sửa lỗi trùng key giữa RecipeFilterSheet và RecipeSheet, đổi hàng chip đang lọc sang flex-wrap để không bị cắt trên 390px, xác nhận 0 lỗi console, đúng đặc tả Story 5.14 và không đụng quy ước AD-1..10.

