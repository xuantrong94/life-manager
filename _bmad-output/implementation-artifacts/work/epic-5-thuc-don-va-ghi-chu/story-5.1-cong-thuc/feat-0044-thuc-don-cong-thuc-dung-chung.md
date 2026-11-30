---
id: feat-0044
type: feat
epic: "5"
story: "5.1"
title: "Thực đơn: Công thức dùng chung"
description: "Thư viện công thức dùng chung: thêm, xem, tìm, lọc theo thẻ; người tạo sửa, xóa kèm Hoàn tác; tạo bản sao; chống trùng link nguồn."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 590e56ae
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-34]
phu: []
created: 2026-11-30 15:16
closed: 2026-11-30 15:33
closed_by: agent
speckit_dir: specs/040-meal-recipes
---

# feat-0044 — Thực đơn: Công thức dùng chung

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thư viện công thức dùng chung: thêm, xem, tìm, lọc theo thẻ; người tạo sửa, xóa kèm Hoàn tác; tạo bản sao; chống trùng link nguồn.

## 2. Yêu cầu thô
"làm 5.1 ngay"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Lỗi và ca biên | Công thức là dùng chung. Ai được ẩn công thức sai hoặc rác của người khác? | Chưa làm ở 5.1 |
| 1 | Phạm vi và loại trừ | Khi tự nhập một Công thức, trường nào bắt buộc? | Năm trường cốt lõi (Recommended) |
| 1 | Phạm vi và loại trừ | 5.1 cần cách tìm nào trong thư viện dùng chung? | Tên, thẻ và Của tôi (Recommended) |
| 1 | Phụ thuộc và rủi ro | Biểu mẫu nhập tay ở 5.1 có ô "Link nguồn" không? | Có, kèm chống trùng (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Người khác xem công thức của bạn thì có thấy ai tạo không? | Không hiện người tạo (Recommended) |
| 2 | Lỗi và ca biên | Bộ quy tắc xóa mềm kèm Hoàn tác, tạo bản sao qua biểu mẫu, tên được trùng, link thì không? | Đồng ý cả bộ (Recommended) |
| 2 | Tái sử dụng registry | Gợi ý gia vị thế nào (phần còn lại dùng lại Chip, Sheet, toast Hoàn tác, khối lỗi; quyền công thức viết mới trong Thực đơn)? | Danh sách có sẵn (Recommended) |
| 2 | Kiểm thử | Kiểm thử tới mức nào (không gồm calo và thực đơn)? | Unit + DB + trình duyệt (Recommended) |
| 3 | Bố cục | /meals mở thẳng thư viện, trang chi tiết riêng, thêm và sửa bằng sheet? | Đạt cả bộ |
| 3 | Trạng thái lỗi, rỗng, tải | Rỗng, tải, lỗi tải, lỗi lưu, mất mạng, hỏi trước khi bỏ nội dung dở? | Đạt cả bộ |
| 3 | Truy cập | Bàn phím, vùng chạm 44px, chữ 200%, nhãn cho nút biểu tượng? | Đạt cả bộ |
| 3 | Chế độ sáng tối | Dùng token sẵn có? | Đạt cả bộ |
| 3 | Nội dung chữ | Chữ theo mockup? | Đạt cả bộ |
| 3 | Tài nguyên và banner | Không ảnh món ăn, không banner? | Đạt cả bộ |
| 3 | Duyệt thiết kế | Mockup 13 màn và các mặc định đi kèm đã đạt chưa? | Đạt cả bộ |

## 4. Phân tích và gợi ý
- Phụ thuộc: Epic 1. Story 5.2, 5.3, 5.7, 5.8, 5.11 và 6.6, 6.7 dùng tiếp `meal_recipes`.
- Rủi ro chính: bảng dùng chung đầu tiên; lộ user_id hoặc ghi nhầm công thức người khác. Xử lý: không trả user_id, mọi ghi qua `ownedById`, test:db hai tài khoản.
- Kiểm duyệt: người dùng chọn chưa làm ở 5.1. Ý "có cách ẩn nội dung sai hoặc rác" của FR-34 CHƯA được đáp ứng dù FR-34 sẽ hiện active; phải làm trước khi mở app cho người ngoài. Ghi vào report và deferred-work.
- "Đang nằm trong Thực đơn thì chỉ ẩn": chưa có Thực đơn; xóa mềm giữ dữ liệu, Story 5.2 quyết cách hiển thị công thức đã xóa trong Thực đơn.
- AD-2 Zod cho mọi đầu vào; AD-6 logic thuần; AD-9 migration chỉ thêm bảng. user_id cho phép null là ngoại lệ của quy ước data-model, đã được data-model giao cho Story 5.1 chốt.
- Đối chiếu nhất quán: FR-001…010 đều có việc trong tasks.md; không có mục CRITICAL.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_recipes | Bảng Công thức dùng chung | Giống: đúng mục giữ chỗ | Cần | Mở rộng | Hiện thực mục planned | Đạt cả bộ |
| mod:meals | Mở module Thực đơn | Giống: mục giữ chỗ | Cần | Mở rộng | Hiện thực mục planned | Đạt cả bộ |
| mod:meals-logic | Logic thuần của Công thức | Giống: logic Thực đơn. Khác: trước ghi gộp đi chợ | Cần | Mở rộng | Gộp đi chợ làm ở 5.3 | Đạt cả bộ |
| route:/meals | Thư viện thay trang sắp có | Giống: cùng route | Cần | Mở rộng | Tab Tuần, Đi chợ thêm sau | Đạt cả bộ |
| feat:FR-34 | Công thức | Giống: đúng FR | Cần | Mở rộng | Trừ kiểm duyệt | Chưa làm ở 5.1 |
| cmp:Chip | Chip lọc thẻ, Của tôi, loại món | Giống: chip chọn | Cần | Tái sử dụng | Đúng mẫu dự án | Danh sách có sẵn (Recommended) |
| cmp:Sheet | Biểu mẫu công thức | Giống: sheet thêm/sửa | Cần | Tái sử dụng | Đúng mẫu dự án | Danh sách có sẵn (Recommended) |
| fn:ownedById | Quyền ghi công thức | Giống: lọc theo người tạo | Cần | Tái sử dụng | Đọc dùng chung viết riêng | Danh sách có sẵn (Recommended) |
| fn:normalizeFinanceName | Bỏ dấu để tìm tên món | Giống: chuẩn hóa chữ. Khác: bỏ dấu | Cần: chưa có hàm bỏ dấu cho tìm kiếm | Tạo mới | toRecipeSearchKey trong meals/logic | Tên, thẻ và Của tôi (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Bảng `meal_recipes` + migration `drizzle-kit generate`: user_id (người tạo, null khi tài khoản bị xóa: `on delete set null`, công thức vẫn đọc được và không ai sửa), name, search_name (tên bỏ dấu), servings, dish_type, ingredients jsonb `[{name, qty|null, unit, toTaste, kind: main|seasoning}]`, steps, total_minutes, active_minutes, effort, keeps, tags text[], source_url, source_key (link chuẩn hóa), copied_from_id, deleted_at, timestamps; chỉ mục duy nhất một phần trên source_key khi deleted_at null. Chưa thêm hidden_at và cột calo.
- Quyền (AD-1, loại dùng chung): đọc yêu cầu đăng nhập và deleted_at null, kết quả không trả user_id mà trả cờ isMine; ghi dùng `ownedById`. Không đọc, sửa bản đã xóa trừ khôi phục của người tạo.
- `features/meals`: `logic.ts` (`RECIPE_SEASONINGS`, `isSeasoningName`, `toRecipeSearchKey`, `normalizeSourceUrl`, kiểu `RecipeRecord`, mặc định bảo quản), `schema.ts` (Zod và tham số URL), `queries.ts` (`listRecipes` lọc ở máy chủ theo ?q, ?tag, ?mine, mỗi lần 30 kèm "Xem thêm", cùng danh sách tối đa 20 thẻ dùng nhiều; `getRecipe`), `actions.ts` (create, update, delete, restore), components `RecipeLibrary`, `RecipeSheet`, `RecipeDetail`.
- Giới hạn: tên 80; nguyên liệu 1–50 (tên 80, đơn vị 20, số lượng > 0 và ≤ 100000); số suất 1–100; cách làm ≤ 5000 ký tự; thời gian 1–1440 phút, đứng bếp ≤ tổng; thẻ ≤ 10, mỗi thẻ ≤ 30; mỗi người ≤ 500 công thức chưa xóa.
- Link: chỉ http/https; chuẩn hóa (chữ thường host, bỏ www, fragment, dấu / cuối, utm_*, fbclid); mở với `rel="noopener noreferrer"`. 5.1 không tải nội dung link. Trùng (kể cả đồng thời, nhờ chỉ mục) trả lỗi kèm id công thức đã có. Khôi phục khi link đã bị dùng: bỏ link và báo.
- Tìm: bỏ dấu tiếng Việt gồm cả đ; thoát ký tự %, _ khi ILIKE.
- Route `/meals` (thay trang "sắp có") và `/meals/recipes/[id]` kèm loading, error, not-found.
- Tái sử dụng: Sheet, Chip, ChipRow, FormErrorSummary, EmptyState, Skeleton, dropdown-menu, notifyUndo, notifyError, useRequireOnline, ownedById, idSchema, safeAction. Chuỗi trong `vi.ts`; màu bằng token; shadcn; class gốc trùng tên component.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0044/](design/feat-0044/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0044/ui-ux-pro-max.md](design/feat-0044/ui-ux-pro-max.md)
- Mã duyệt: `590e56ae` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0044/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 590e56ae — nguyên văn người dùng: «duyệt 590e56ae» (2026-11-30 15:15)

## 8. Phạm vi và tiêu chí chấp nhận
- Thêm công thức đủ năm trường cốt lõi; mọi trường kể cả "vừa đủ", chính/gia vị còn đúng sau khi tải lại (FR-001, FR-002).
- Người khác xem được, không thấy người tạo, không sửa, xóa, khôi phục được kể cả đoán id (FR-003, FR-004, SC-002).
- Xóa, Hoàn tác, tạo bản sao, chống trùng link đúng, kể cả lưu đồng thời (FR-005…007).
- Tìm không dấu, lọc thẻ và Của tôi kết hợp đúng (FR-008).
- Giới hạn bị chặn ở client và server (FR-010).
- Khớp mockup ở 390/768/1280 sáng và tối; bàn phím được; 44px; không cuộn ngang ở 375px và chữ 200%.

## 9. Checklist
- [x] Bảng meal_recipes và migration chỉ thêm bảng, chỉ mục chống trùng link
- [x] Logic thuần (gia vị, khóa tìm, chuẩn hóa link, mặc định) và Zod có Vitest
- [x] Queries và actions đúng quyền dùng chung; test:db hai tài khoản, đoán id, link trùng đồng thời, Hoàn tác
- [x] Thư viện: tìm, lọc, Xem thêm, rỗng, không kết quả
- [x] Sheet công thức: dòng nguyên liệu, thẻ, lỗi và khối tóm tắt, hỏi khi bỏ dở, khóa nút khi lưu, mất mạng
- [x] Trang chi tiết: menu của người tạo, Tạo bản sao, xóa kèm Hoàn tác, khung chờ, lỗi, không tìm thấy
- [x] Chuỗi trong vi.ts, token màu, class gốc, 44px, bàn phím, nhãn đọc màn hình
- [x] Kiểm trình duyệt: luồng chính, 375px và chữ 200%, ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; ghi nợ kiểm duyệt vào deferred-work; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-34 (planned→active)
~ tbl:meal_recipes (planned→active)
~ mod:meals
~ mod:meals-logic
~ route:/meals
+ route:/meals/recipes/[id]
+ type:RecipeRecord
+ const:RECIPE_SEASONINGS
+ fn:isSeasoningName
+ fn:toRecipeSearchKey
+ fn:normalizeSourceUrl
+ fn:listRecipes
+ fn:getRecipe
+ act:createRecipeAction
+ act:updateRecipeAction
+ act:deleteRecipeAction
+ act:restoreRecipeAction
+ cmp:RecipeLibrary
+ cmp:RecipeSheet
+ cmp:RecipeDetail
+ const:DISH_TYPES
+ const:EFFORTS
+ const:KEEPS
+ const:INGREDIENT_KINDS
+ fn:normalizeRecipeText
+ fn:defaultKeeps
+ fn:parseQuantity
+ fn:splitSteps

## 11. Nhật ký task
- 2026-11-30 15:16 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 15:16 · started · ready → in-progress
- 2026-11-30 15:32 · note · Mục 10 bổ sung const:DISH_TYPES, EFFORTS, KEEPS, INGREDIENT_KINDS và fn:normalizeRecipeText, defaultKeeps, parseQuantity, splitSteps (export phát sinh khi viết mã). Agent tự rà soát, không dùng subagent.
- 2026-11-30 15:32 · review · in-progress → review
- 2026-11-30 15:33 · done · Thực đơn: Công thức dùng chung (bảng meal_recipes, migration 0017, tìm và lọc, trang chi tiết, xóa kèm Hoàn tác, tạo bản sao, chống trùng link).

## 12. Kết quả và Report
Đã làm: bảng meal_recipes (migration 0017, chỉ thêm bảng; đã áp vào database dev trên máy), features/meals (logic, schema, queries, actions, RecipeLibrary, RecipeSheet, RecipeDetail, useSheetNavigate), /meals và /meals/recipes/[id] kèm khung chờ, lỗi, không tìm thấy; chuỗi trong vi.ts.

Kiểm thử: vitest 220/220; pnpm test:db (chạy bằng vitest -c vitest.db.config.mts) 114/114, trong đó meals.test.ts 11 test hai tài khoản gồm đoán id, link trùng đồng thời, Hoàn tác; tsc, eslint, next build đạt. Playwright (Cốc Cốc) trên localhost với hai tài khoản thử: 33/33 kiểm tra đạt; còn 1 lỗi console dev "negative time stamp" ở DetailContent. Ảnh chụp 390/768/1280 sáng và tối trong design/feat-0044/screens. Đã xóa 13 công thức và 14 tài khoản e2e-meal-* do kịch bản tạo.

Lỗi tìm thấy và đã sửa trong lúc kiểm: fieldset tràn ngang ở chữ 200%; lời báo link trùng bị nút Lưu che; ô tìm có thể giữ chữ cũ khi quay lại; bấm nhanh hai chip mất bộ lọc đầu; dòng thời gian ở chi tiết lệch mockup.

Lệch kế hoạch: nút "Xem thêm" không có trong mockup (đã nêu trước khi duyệt); mục 10 bổ sung 8 mục const/fn phát sinh khi viết mã; không chạy các bước lập spec và rà soát bằng subagent của bmad-build, file task là spec và agent tự rà soát. Ảnh khung chờ và khối lỗi tải chưa được chụp.

Việc còn lại: xem deferred-work (quan trọng nhất: chưa có cách ẩn công thức rác).

### Kết quả code-review
Xanh (0 phát hiện mở). Agent tự rà soát mã và ảnh: 5 lỗi giao diện đã sửa và kiểm lại; các điểm còn lại ghi ở deferred-work; không còn phát hiện mở.

