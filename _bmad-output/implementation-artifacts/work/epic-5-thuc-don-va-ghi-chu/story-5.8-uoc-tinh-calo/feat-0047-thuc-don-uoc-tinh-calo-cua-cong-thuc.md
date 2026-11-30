---
id: feat-0047
type: feat
epic: "5"
story: "5.8"
title: "Thực đơn: ước tính calo của Công thức"
description: "Tính calo cả món và mỗi suất từ Bảng thành phần thực phẩm Việt Nam, nêu phần chưa tính; người tạo chọn nguyên liệu tương ứng và sửa số gam."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: a273b26c
blocked_by: []
blocked_reason: ""
related: [feat-0044:follows, feat-0046:relates]
fr: [FR-44]
phu: []
created: 2026-11-30 20:59
closed: 2026-11-30 21:13
closed_by: agent
speckit_dir: specs/047-meal-calories
---

# feat-0047 — Thực đơn: ước tính calo của Công thức

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Tính calo cả món và mỗi suất từ Bảng thành phần thực phẩm Việt Nam, nêu phần chưa tính; người tạo chọn nguyên liệu tương ứng và sửa số gam.

## 2. Yêu cầu thô
"làm 5.8"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phụ thuộc và rủi ro | Lấy số calo của nguyên liệu từ đâu? | Bảng Việt Nam |
| 1 | Lỗi và ca biên | Nguyên liệu app không nhận ra thì xử lý thế nào? | Cho người tạo chọn (Recommended) |
| 1 | Phạm vi và loại trừ | Lấy calo của nguồn thế nào? | Chỉ tự tính |
| 2 | Phụ thuộc và rủi ro | Cho phép tải VTN_FCT_2007.pdf (4,7 MB) từ www.fao.org để trích số? | Cho phép tải |
| 2 | Lỗi và ca biên | Đơn vị đếm (quả, củ) đổi ra gam thế nào? | Bảng ước lượng sẵn |
| 2 | Dữ liệu và cách ly người dùng | Phần nào của bảng được đưa vào app? | Nguyên liệu hay gặp (Recommended) |
| 2 | Lỗi và ca biên | Có trừ tỷ lệ thải bỏ không? | Có trừ (Recommended) |
| 3 | Bố cục | Calo của công thức hiện ở đâu? | Chi tiết + biểu mẫu (Recommended) |
| 3 | Lỗi và ca biên | Khi một số nguyên liệu chưa tính được thì hiện thế nào? | hiện số gần đúng, bỏ qua gia vị |
| 3 | Dữ liệu và cách ly người dùng | Lưu gì vào công thức? | Lựa chọn, tính khi xem (Recommended) |
| 3 | Kiểm thử | Kiểm dữ liệu trích và tính năng tới mức nào? | Đối chiếu + test (Recommended) |
| 3 | Phạm vi và loại trừ | "Bỏ qua gia vị" nghĩa là gì? | Bỏ gia vị, trừ dầu mỡ đường |
| 4 | Tái sử dụng registry | Dùng lại hàm chuẩn hóa tên, nhận diện gia vị, đọc số lượng và hai màn Công thức sẵn có; phần tính calo và bảng dữ liệu ở file mới trong src/features/meals; lưu lựa chọn vào cột nguyên liệu, không migration. Đồng ý? | Đồng ý (Recommended) |
| 4 | Duyệt thiết kế | Mockup Story 5.8 (7 trạng thái) đạt chưa? | Đạt cả bộ |
| 4 | Trạng thái lỗi, rỗng, tải | Quy ước đi kèm (1): tính ngay khi mở trang, không màn chờ; các màn thiếu dữ liệu, không tính được, lỗi số gam theo mockup. Đạt? | Đạt cả bộ |
| 4 | Truy cập | Quy ước đi kèm (2): bàn phím dùng được, vùng chạm 44px, chữ 200% không cuộn ngang. Đạt? | Đạt cả bộ |
| 4 | Chế độ sáng tối | Quy ước đi kèm (3) và mockup: token màu sẵn có, bản sáng và tối. Đạt? | Đạt cả bộ |
| 4 | Nội dung chữ | Chữ theo mockup; quy ước đi kèm (4): tổng và mỗi suất làm tròn đến 10 kcal. Đạt? | Đạt cả bộ |
| 4 | Tài nguyên và banner | Quy ước đi kèm (3): không thêm ảnh, banner, thư viện. Đạt? | Đạt cả bộ |
| 4 | Lỗi và ca biên | Quy ước đi kèm (5)–(7): gia vị chỉ tính dầu, mỡ, bơ, đường, mật ong; đổi tên, số lượng hoặc đơn vị thì xóa gam nhập tay; Cá nục không ghi thải bỏ nên không trừ. Đạt? | Đạt cả bộ |
| 4 | Phạm vi và loại trừ | Quy ước đi kèm (8): sửa FR-44 và Story 5.8 theo hướng chỉ tự tính. Đạt? | Đạt cả bộ |
| 4 | Dữ liệu và cách ly người dùng | Bảng 181 nguyên liệu: hai cột gam và g/ml là ước lượng không có nguồn, xử lý thế nào? | Dùng bảng này (Recommended) |

## 4. Phân tích và gợi ý
- Phụ thuộc: feat-0044 (Công thức), feat-0046 (lấy từ link: bản nháp đi qua cùng biểu mẫu).
- Rủi ro độ chính xác: gam của đơn vị đếm và khối lượng 1 ml là ước lượng; 38 tên ghép gần đúng. Giao diện ghi rõ "ước lượng", "gần đúng", người tạo sửa được.
- Rủi ro dữ liệu: kcal là của 100 g phần ăn được, thường là thực phẩm sống; không tính hao hụt hay dầu ngấm khi nấu.
- Rủi ro quyền sử dụng: bản PDF không thấy dòng cho phép hay cấm sao chép; chỉ lấy số liệu của 181 mục và ghi nguồn; cần xem lại trước khi mở cho người ngoài.
- Công thức cũ: hai trường mới đều tùy chọn, không cần migration.
- FR-44 và Story 5.8 đang ghi ưu tiên calo của nguồn và tính mọi gia vị có số: sửa trong task này theo quyết định mới; không đổi hiến chương.
- Đối chiếu nhất quán: FR-001…010 đều có việc trong tasks.md; không có mục CRITICAL.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:normalizeRecipeText | Chuẩn hóa tên trước khi ghép | Giống: chuẩn hóa chữ | Cần | Tái sử dụng | Một cách chuẩn hóa | Đồng ý (Recommended) |
| fn:isSeasoningName | Biết dòng nào là gia vị | Khác: calo dựa vào loại đã lưu của dòng; hàm này chỉ gợi ý loại khi nhập | Cần giữ nguyên | Tái sử dụng | Không tạo hàm gợi ý thứ hai | Đồng ý (Recommended) |
| fn:parseQuantity | Đọc số gam người tạo nhập | Giống: đọc số có dấu phẩy | Cần | Tái sử dụng | Một cách đọc số | Đồng ý (Recommended) |
| cmp:RecipeDetail | Thêm thẻ calo | Giống: trang chi tiết | Cần | Mở rộng | Thẻ nằm trong trang sẵn có | Đồng ý (Recommended) |
| cmp:RecipeSheet | Thêm dòng calo mỗi nguyên liệu | Giống: biểu mẫu công thức | Cần | Mở rộng | Một biểu mẫu duy nhất | Đồng ý (Recommended) |
| tbl:meal_recipes | Lưu lựa chọn của người tạo | Giống: cột nguyên liệu jsonb | Cần | Mở rộng | Không thêm cột hay bảng | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `features/meals/nutrition-data.ts`: dữ liệu sinh từ review-table (mã mục là STT trong bảng gốc), gồm tên, kcal/100 g, thải bỏ, tên khớp (đánh dấu gần đúng), gam theo đơn vị, g/ml, cờ dầu mỡ đường. Đầu file ghi nguồn và phần nào là ước lượng. Hằng `NUTRITION_FOODS`.
- `features/meals/calories.ts` (thuần, AD-6): `matchFood`, `gramsForIngredient`, `estimateRecipeCalories` (tổng, mỗi suất, từng dòng, dòng chưa tính kèm lý do), `compareDayCalories`; kiểu `NutritionFood`, `CalorieEstimate`.
- `RecipeIngredient` thêm hai trường tùy chọn `foodId` (số mục, hoặc 0 là không tính) và `grams`. Zod trong `schema.ts` kiểm mục có trong bảng và giới hạn gam; không migration, không đổi action hay quyền (AD-1: công thức dùng chung, chỉ người tạo ghi).
- Giao diện: `CalorieCard` (thẻ ở trang chi tiết, `details` gốc), `IngredientCalorie` (dòng trong biểu mẫu, `details` và `select` gốc, xếp A–Z); lỗi gam vào khối tóm tắt lỗi và mở phần đang đóng. Chữ ở `vi.ts`, token màu sẵn có.
- Tính lúc hiển thị, không lưu kết quả.
- Sửa tài liệu: FR-44 trong PRD, Story 5.8 trong epics.md; ghi nợ vào deferred-work.
- Kiểm thử: Vitest cho phần thuần và tính nguyên vẹn dữ liệu (không trùng mã, không trùng tên khớp, số hợp lệ); test:db lưu và đọc lại lựa chọn, từ chối mục lạ, người khác không sửa được; script đối chiếu dữ liệu trong app với bản PDF (chạy ở thư mục tạm, kết quả ghi vào report); trình duyệt các trạng thái mockup. Đã soi bằng mắt 20 trang ngẫu nhiên ở bước chuẩn bị.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0047/](design/feat-0047/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0047/ui-ux-pro-max.md](design/feat-0047/ui-ux-pro-max.md)
- Mã duyệt: `a273b26c` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0047/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt a273b26c — nguyên văn người dùng: «duyệt a273b26c» (2026-11-30 20:59)

## 8. Phạm vi và tiêu chí chấp nhận
- Công thức mẫu ra đúng tổng và mỗi suất theo công thức ở FR-001, FR-002; có trừ thải bỏ (SC-001 cho dữ liệu).
- Gia vị chỉ tính dầu, mỡ, bơ, đường, mật ong; "vừa đủ" của nhóm này được nêu (FR-004).
- Dòng chưa tính được nêu đúng lý do; không dòng nào tính được thì không hiện số (FR-005, SC-002).
- Lựa chọn và gam lưu, đọc lại đúng; đổi tên, lượng, đơn vị thì mất gam; mục lạ và gam sai bị từ chối; người khác không sửa được (FR-007, FR-008).
- compareDayCalories đúng ở biên 90% và 110%, trả "không kết luận" khi thiếu (FR-009).
- Công thức cũ mở và tính được (SC-003).
- Khớp mockup ở 390/768/1280 sáng và tối, 375px và chữ 200%, dùng được bằng bàn phím.

## 9. Checklist
- [x] nutrition-data.ts 181 mục; script đối chiếu với bản PDF không lệch
- [x] calories.ts: matchFood, gramsForIngredient, estimateRecipeCalories, compareDayCalories, có Vitest
- [x] RecipeIngredient và Zod thêm foodId, grams; test:db lưu, từ chối, quyền
- [x] CalorieCard ở trang chi tiết
- [x] IngredientCalorie trong biểu mẫu, xóa gam khi đổi dòng, lỗi gam
- [x] Sửa FR-44 trong PRD và Story 5.8 trong epics.md; ghi deferred-work
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-44 (planned→active)
+ mod:meals-calories
+ const:NUTRITION_FOODS
+ type:NutritionFood
+ type:CalorieEstimate
+ fn:matchFood
+ fn:gramsForIngredient
+ fn:estimateRecipeCalories
+ fn:compareDayCalories
+ cmp:CalorieCard
+ cmp:IngredientCalorie
~ cmp:RecipeDetail
~ cmp:RecipeSheet
~ mod:meals
~ mod:meals-logic
+ const:INGREDIENT_GRAMS_MAX
+ fn:findNutritionFood
+ fn:estimateIngredientCalories
+ fn:canAdjustCalories
+ type:GramsResult
+ type:IngredientCalorieResult
+ type:MissingReason
+ type:DayCalorieVerdict

## 11. Nhật ký task
- 2026-11-30 20:59 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 21:02 · started · ready → in-progress
- 2026-11-30 21:12 · review · in-progress → review
- 2026-11-30 21:13 · done · Thực đơn: ước tính calo cả món và mỗi suất theo Bảng thành phần thực phẩm Việt Nam, nêu phần chưa tính, người tạo chọn nguyên liệu tương ứng hoặc nhập số gam

## 12. Kết quả và Report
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

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà diff, không dùng agent phụ: sửa phần Đổi không tự mở lại khi lỗi, lời báo sai đơn vị lúc chưa nhập số lượng, và số lớn lấn lề ở chữ 200%.

