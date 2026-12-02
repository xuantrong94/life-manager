---
id: feat-0054
type: feat
epic: "5"
story: "5.3"
title: "Thực đơn: Danh sách đi chợ sinh từ các bữa đã duyệt trong khoảng ngày chọn"
description: "Trang /meals/shopping: tạo danh sách theo khoảng ngày (tối đa 14) từ tuần đã duyệt, nhân suất, gộp g/kg ml/l, nhóm có icon, tick đã mua, sửa tay, cập nhật giữ mục tay, sao chép."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: e01bda39
blocked_by: []
blocked_reason: ""
related: [feat-0044:follows, feat-0051:follows]
fr: [FR-36]
phu: []
created: 2026-12-02 15:48
closed: 2026-12-02 16:16
closed_by: agent
speckit_dir: specs/054-meal-shopping-list
---

# feat-0054 — Thực đơn: Danh sách đi chợ sinh từ các bữa đã duyệt trong khoảng ngày chọn

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang /meals/shopping: tạo danh sách theo khoảng ngày (tối đa 14) từ tuần đã duyệt, nhân suất, gộp g/kg ml/l, nhóm có icon, tick đã mua, sửa tay, cập nhật giữ mục tay, sao chép.

## 2. Yêu cầu thô
Story 5.3 — Danh sách đi chợ (FR-36): người dùng có danh sách đi chợ tự sinh từ các bữa đã duyệt trong một khoảng ngày chọn; nhân theo số suất, gộp theo tên và đơn vị, sửa tay, tick đã mua, cập nhật khi thực đơn đổi. Yêu cầu thô: "đã hoàn thành và commit, task tiếp theo" (sau feat-0053; thứ tự Epic 5: 5.11 → 5.3 → 5.12).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Danh sách đi chợ gắn với gì và sinh khi nào? | Danh sách theo ngày chọn |
| 1 | Phạm vi và loại trừ | Buổi đi chợ (hiện trên Lịch) có ngày thế nào? | Không có ngày, chỉ có danh sách |
| 1 | Lỗi và ca biên | Gộp nguyên liệu khác đơn vị cùng loại (g và kg, ml và l) xử lý thế nào? | Đổi g↔kg, ml↔l rồi gộp; đơn vị đếm giữ nguyên (Recommended) |
| 1 | Phạm vi và loại trừ | Nguyên liệu có sẵn trong nhà ("đã có") có nằm trong phạm vi không? | Không; chỉ tick Đã mua và xóa dòng (Recommended) |
| 2 | Phạm vi và loại trừ | Danh sách theo khoảng ngày: lấy món từ những tuần nào và khoảng tối đa bao lâu? | Chỉ bữa thuộc tuần đã duyệt, tối đa 14 ngày (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Danh sách đã lưu có tự cập nhật khi thực đơn đổi không? | Không tự cập nhật; nút "Cập nhật từ thực đơn" (Recommended) |
| 2 | Lỗi và ca biên | Món dùng chung hai bữa và Công thức đã bị xóa xử lý thế nào? | Tính một lần cho cặp; món đã xóa bị bỏ và báo (Recommended) |
| 2 | Kiểm thử | Kiểm thử 5.3 theo cách nào? | Vitest bảng ca + test:db + trình duyệt (Recommended) |
| 3 | Bố cục | Danh sách đi chợ hiển thị trên điện thoại thế nào? | Danh sách phẳng, tick, nhóm Cần mua / Đã mua (Recommended) |
| 3 | Phạm vi và loại trừ | Danh sách đã lưu quản lý thế nào (vì chọn theo khoảng ngày)? | Trang /meals/shopping liệt kê các danh sách, tối đa 10 (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Trạng thái rỗng, lỗi và cảnh báo hiển thị thế nào? | Rỗng có CTA, cảnh báo dạng khung ghi chú (Recommended) |
| 3 | Phạm vi và loại trừ | Có cần nút Sao chép danh sách (dán vào Zalo, Ghi chú)? | Có, Sao chép dạng chữ (Recommended) |
| 4 | Lỗi và ca biên | Quy tắc gộp, nhân, làm tròn đúng như epic: có bổ sung gì không? | Theo epic + gộp tên bỏ dấu, chữ thường (Recommended) |
| 4 | Tái sử dụng registry | 5.3 tái sử dụng những gì đã có? | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| 4 | Tài nguyên và banner | Icon phân loại thực phẩm lấy theo cách nào? | Tạo prompt để người dùng tự tạo icon bằng công cụ khác rồi cung cấp |
| 4 | Truy cập | Truy cập, sáng tối, chữ và hình ảnh của danh sách đi chợ? | Thêm icon phân loại thực phẩm (do người dùng cung cấp) |
| 4 | Chế độ sáng tối | Truy cập, sáng tối, chữ và hình ảnh của danh sách đi chợ? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: icon một màu theo token nên đổi theo sáng tối |
| 4 | Nội dung chữ | Chữ nhãn trên giao diện? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: tiếng Việt ở vi.ts (Cần mua, Đã mua, Còn thiếu, Cập nhật từ thực đơn, Sao chép) |
| 4 | Phụ thuộc và rủi ro | Rủi ro và phụ thuộc? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: cần Thực đơn tuần đã duyệt (feat-0051); phân loại nhóm bằng bảng từ khóa trong code |
| 5 | Duyệt thiết kế | Mockup Danh sách đi chợ (7 màn) đã gửi. Bạn duyệt thiết kế chưa? | duyệt, icon cung cấp ở /Users/trong/Downloads/icons |

## 4. Phân tích và gợi ý
- Lệch epic có chủ ý: epic 5.3 viết "Thực đơn đã duyệt" và "Buổi đi chợ" xem trên Lịch; người dùng chọn danh sách theo khoảng ngày và bỏ ngày. Cần sửa epics.md story 5.3 và PRD FR-36/FR-11, ghi phần Buổi đi chợ vào deferred-work (mục `fn:listCalendarItems@meals` giữ trạng thái planned).
- Đối chiếu AD-1…10: truy vấn qua `queries.ts`/`actions.ts` theo `user_id` (AD-1); gộp, nhân, đổi đơn vị, phân nhóm là hàm thuần có Vitest (AD-5/6); ngày không chạm múi giờ (khoảng ngày là chuỗi YYYY-MM-DD, AD-3); chuỗi ở `vi.ts` (AD-8); màu bằng token (AD-7); migration thêm hai bảng (AD-9).
- Rủi ro chính xác của gộp: tên nguyên liệu người dùng nhập tự do (ví dụ "thịt ba chỉ", "ba rọi") sẽ không gộp; chấp nhận, người dùng sửa tay. Đơn vị đếm khác nhau cho cùng tên ("1 củ", "200 g") không gộp.
- Phân nhóm bằng từ khóa sẽ có sai lệch; nhóm Khác là chỗ rơi và người dùng sửa được.
- Icon đã được người dùng cung cấp (6 SVG, có đường nét phức tạp nên kích thước tệp 5–12 KB mỗi tệp); cần xem kỹ ở 24px sáng/tối khi làm.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_shopping_items (planned) | Mục đi chợ | Giống: đã khai tên bảng; khác: chưa có cột | Cần | Mở rộng | Chuyển planned thành active, thêm bảng danh sách | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:toRecipeSearchKey | Chuẩn hóa tên nguyên liệu | Giống hoàn toàn | Cần | Tái sử dụng | Bỏ dấu chữ thường | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:canonicalSpoonUnit, fn:parseQuantity | Chuẩn hóa đơn vị và số | Giống | Cần | Tái sử dụng | Gọi trực tiếp | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:getPlanForWeek, tbl:meal_plan_items, tbl:meal_plans | Lấy bữa của tuần đã duyệt | Giống: đọc plan; khác: nhiều tuần trong khoảng ngày | Cần | Mở rộng | Thêm truy vấn theo khoảng ngày | Danh sách theo ngày chọn |
| fn:notifyUndo, cmp:SegmentedNav | Hoàn tác xóa danh sách | Giống | Cần | Tái sử dụng | Toast 6 giây | Dùng lại hết, chỉ thêm hàm gộp và bảng danh sách (Recommended) |
| fn:listCalendarItems@meals (planned) | Buổi đi chợ trên Lịch | Giống tên; người dùng bỏ ngày | Không cần lúc này | Tạo mới | Để lại planned trong task này, làm sau; ghi deferred-work | Không có ngày, chỉ có danh sách |
| cmp:MealPlanView, cmp:RecipeLibrary | Lối vào danh sách | Giống | Cần | Mở rộng | Nút trên trang sẵn có | Trang /meals/shopping liệt kê các danh sách, tối đa 10 (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên file, hàm, hằng, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- **Phần thuần (AD-6)** `src/features/meals/shopping.ts`: `SHOPPING_GROUPS = ["vegetable","meat","seafood","egg_dairy","staple","other"]`, `SHOPPING_MAX_DAYS = 14`, `SHOPPING_MAX_LISTS = 10`. Hàm: `buildShoppingItems(planItems, recipes)` (nhân lượng = số suất cần nấu ÷ số suất Công thức, bỏ gia vị, tính một lần cho cặp cùng recipe và `cook_group`, bỏ món đã xóa và trả số món bỏ), `mergeShoppingItems(rows)` (gộp theo `toRecipeSearchKey(name)` + đơn vị, đổi g↔kg và ml↔l về gốc, "vừa đủ" bị nuốt nếu cùng tên có số, đơn vị khác nhóm không gộp), `roundShoppingQty(qty, unit)` (đơn vị đếm làm tròn lên nguyên; khối lượng và thể tích 1 chữ số thập phân), `formatShoppingQty(qty, unit)` (1200 g → "1,2 kg"), `shoppingGroup(name)` (bảng từ khóa, mặc định other), `diffShoppingItems(existing, fresh)` (giữ thêm tay và đã mua, tính phần còn thiếu, liệt kê dòng tự sinh sẽ bị xóa), `shoppingToText(items)`. Dùng lại `toRecipeSearchKey`, `parseQuantity`, `canonicalSpoonUnit`. Không DB, không giờ hệ thống.
- **DB** (AD-1, AD-9): `meal_shopping_lists` (`id`, `user_id` FK cascade, `name`, `date_from` date, `date_to` date, `created_at`, `updated_at`; CHECK `date_to >= date_from` và tối đa 14 ngày; chỉ mục `(user_id, created_at)`) và `meal_shopping_items` (`id`, `user_id`, `list_id` FK cascade, `name`, `name_key`, `qty` numeric null, `unit` text, `group` text, `source` `auto|manual`, `bought` bool, `bought_qty` numeric null, `position`; CHECK group, source). Migration 0023. Chuyển `tbl:meal_shopping_items` từ planned sang active.
- `queries.ts`: `listShoppingLists()`, `getShoppingList(id)` (kèm mục, đếm đã mua), `listApprovedPlanItemsInRange(from, to)` (chỉ tuần đã duyệt của chính người dùng, trả cả số bữa bị bỏ do tuần chưa duyệt). `actions.ts`: `createShoppingListAction` (kiểm khoảng, tối đa 10 danh sách, khóa advisory theo người dùng, một transaction), `refreshShoppingListAction` (dùng `diffShoppingItems`, hỏi xóa dòng qua tham số `removeStale`), `renameShoppingListAction`, `deleteShoppingListAction` (+ `restoreShoppingListAction` cho Hoàn tác), `toggleShoppingItemAction`, `saveShoppingItemAction` (thêm, sửa), `deleteShoppingItemAction`. Mọi hành động theo `ownedBy`.
- **Giao diện**: `src/app/(site)/meals/shopping/page.tsx` (+ `[id]/page.tsx`, `error.tsx`, khung chờ), `ShoppingListsView`, `ShoppingListSheet` (tạo: từ ngày – đến ngày), `ShoppingListView` (nhóm Cần mua / Đã mua, sắp theo nhóm, icon nhóm, cảnh báo, Sao chép, Cập nhật), `ShoppingItemSheet`; icon: chép 6 tệp SVG từ `specs/054-meal-shopping-list/design/icons/` vào `public/icons/shopping/<nhóm>.svg` (fill currentColor, tô theo token); nút lối vào ở `MealPlanView` và `RecipeLibrary`. Chuỗi ở `vi.ts` khối `meals.shopping`.
- Tài liệu: PRD FR-36 và FR-11 (ghi lệch), epics.md story 5.3, `data-model.md`, `deferred-work.md` (Buổi đi chợ trên Lịch), `design/icon-prompts.md`.
- Kiểm thử: Vitest bảng ca (nhân suất, gộp g/kg, ml/l, đơn vị đếm, "vừa đủ", đơn vị khác nhóm, cặp dùng chung, món đã xóa, phân nhóm, diff giữ mục tay, còn thiếu, sao chép); test:db (cách ly, tối đa 10, đồng thời, cập nhật giữ mục tay, chỉ tuần đã duyệt, khoảng quá 14 ngày); trình duyệt 390/768/1280 sáng tối.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0054/](design/feat-0054/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0054/ui-ux-pro-max.md](design/feat-0054/ui-ux-pro-max.md)
- Mã duyệt: `e01bda39` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0054/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt e01bda39 — nguyên văn người dùng: «duyệt e01bda39» (2026-12-02 15:48)

## 8. Phạm vi và tiêu chí chấp nhận
- Khoảng ngày tối đa 14, chỉ bữa thuộc tuần đã duyệt; bữa của tuần chưa duyệt bị bỏ và báo; khoảng không có bữa thì báo, không tạo (FR-002).
- Chỉ nguyên liệu chính; nhân theo suất; món dùng chung tính một lần; Công thức đã xóa bị bỏ và báo (FR-003).
- Gộp đúng g/kg, ml/l; đơn vị đếm làm tròn lên; "vừa đủ" bị nuốt khi cùng tên có số; đơn vị khác nhóm không gộp; Vitest bảng ca (FR-004, FR-005).
- Mỗi dòng có nhóm và icon kèm chữ; Cần mua sắp theo nhóm; dòng thêm tay chọn nhóm (FR-006).
- Tick, thêm, sửa, xóa dòng; nhãn Thêm tay; Sao chép đúng văn bản (FR-007, FR-009).
- Cập nhật giữ mục tay và đã mua; hiện Còn thiếu khi lượng tăng; hỏi trước khi xóa dòng không còn (FR-008, SC-002).
- Trang danh sách tối đa 10, đổi tên, xóa có Hoàn tác (FR-001).
- Rỗng, tải, lỗi, cảnh báo đúng mockup (FR-010).
- A không xem, sửa được danh sách của B (FR-011, SC-003).
- Khớp mockup ở 390/768/1280 sáng tối, chữ 200%, bàn phím (FR-012).

## 9. Checklist
- [x] Phần thuần shopping.ts: build, merge, round, format, group, diff, toText; Vitest bảng ca
- [x] Bảng meal_shopping_lists, meal_shopping_items và migration 0023
- [x] Queries và Server Action; test:db: cách ly, tối đa 10, đồng thời, cập nhật giữ mục tay, chỉ tuần đã duyệt
- [x] Trang /meals/shopping và chi tiết, khung chờ và lỗi, trạng thái rỗng
- [x] Sheet tạo danh sách, sheet thêm/sửa dòng, tick, xóa, Hoàn tác xóa danh sách
- [x] Nhóm, icon (chép 6 SVG từ design/icons vào public/icons/shopping), cảnh báo, Còn thiếu, Sao chép
- [x] Lối vào ở Thực đơn tuần và trang Thực đơn; chuỗi vi.ts
- [x] Sửa PRD FR-36 và FR-11, epics 5.3, data-model, deferred-work (Buổi đi chợ trên Lịch)
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:meal_shopping_items
+ tbl:meal_shopping_lists
+ route:/meals/shopping
+ route:/meals/shopping/[id]
+ mod:meals-shopping
+ const:SHOPPING_GROUPS
+ const:SHOPPING_MAX_DAYS
+ const:SHOPPING_MAX_LISTS
+ fn:buildShoppingItems
+ fn:mergeShoppingItems
+ fn:roundShoppingQty
+ fn:formatShoppingQty
+ fn:shoppingGroup
+ fn:diffShoppingItems
+ fn:shoppingToText
+ fn:listShoppingLists
+ fn:getShoppingList
+ fn:listApprovedPlanItemsInRange
+ act:createShoppingListAction
+ act:refreshShoppingListAction
+ act:renameShoppingListAction
+ act:deleteShoppingListAction
+ act:restoreShoppingListAction
+ act:toggleShoppingItemAction
+ act:saveShoppingItemAction
+ act:deleteShoppingItemAction
+ cmp:ShoppingListsView
+ cmp:ShoppingListView
+ cmp:ShoppingListSheet
+ cmp:ShoppingItemSheet
~ cmp:MealPlanView
~ cmp:RecipeLibrary
~ mod:meals

## 11. Nhật ký task
- 2026-12-02 15:48 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 15:49 · started · ready → in-progress
- 2026-12-02 16:16 · review · in-progress → review
- 2026-12-02 16:16 · done · Danh sách đi chợ (/meals/shopping): sinh theo khoảng ngày tối đa 14 ngày từ tuần đã duyệt, nhân suất, gộp g/kg ml/l, 6 nhóm có icon SVG, tick đã mua, sửa tay, cập nhật giữ mục tay, sao chép và Hoàn tác xóa danh sách (migration 0023)

## 12. Kết quả và Report
**Đã làm:**
- Phần thuần `src/features/meals/shopping.ts` (AD-6): hằng `SHOPPING_GROUPS`, `SHOPPING_MAX_DAYS = 14`, `SHOPPING_MAX_LISTS = 10`; hàm `buildShoppingItems` (chỉ nguyên liệu chính, nhân theo suất, tính một lần cho cặp `cook_group`, bỏ và đếm món đã xóa mềm), `mergeShoppingItems` (gộp theo `toRecipeSearchKey` + đơn vị, đổi `g↔kg` và `ml↔l`, chuẩn hóa thìa/muỗng qua `canonicalSpoonUnit`, nuốt "vừa đủ" khi có số, không gộp đơn vị khác nhóm), `roundShoppingQty` (đơn vị đếm làm tròn lên nguyên, khối lượng/thể tích 1 chữ số thập phân), `formatShoppingQty` (`1200 g → 1,2 kg`), `shoppingGroup` (bảng từ khóa 6 nhóm có ranh giới từ), `diffShoppingItems` (giữ mục tay và đã mua, tính `boughtQty` cho phần Còn thiếu, liệt kê `staleItems`), `shoppingToText`.
- CSDL & migration: thêm `meal_shopping_lists` và `meal_shopping_items` trong `src/db/schema.ts`, sinh và áp dụng `src/db/migrations/0023_meal_shopping_lists.sql`; chuyển `tbl:meal_shopping_items` từ `planned` sang `active`.
- Truy vấn & Server Actions: `listShoppingLists`, `getShoppingList`, `listApprovedPlanItemsInRange` trong `queries.ts`; 8 Server Actions (`createShoppingListAction` có khóa advisory & trần 10 danh sách, `refreshShoppingListAction` hỗ trợ `removeStale`, `renameShoppingListAction`, `deleteShoppingListAction`, `restoreShoppingListAction`, `toggleShoppingItemAction`, `saveShoppingItemAction`, `deleteShoppingItemAction`) trong `actions.ts`, tuân thủ cách ly `user_id` (AD-1).
- Giao diện `/meals/shopping` & `/meals/shopping/[id]`: `ShoppingListsView`, `ShoppingListView` (nhóm Cần mua có 6 icon SVG từ `public/icons/shopping/<nhóm>.svg` tô theo token bằng CSS mask, nhóm Đã mua gập được, Còn thiếu, Sao chép, Cập nhật từ thực đơn kèm hộp xác nhận dòng thừa), `ShoppingListSheet` (dùng `useSheetNavigate` tránh xung đột `history.back()`), `ShoppingItemSheet`, khung chờ & `error.tsx`, lối vào "Đi chợ" ở `MealPlanView` và `RecipeLibrary`, chuỗi `meals.shopping` trong `src/lib/i18n/vi.ts`.
- Tài liệu & registry: cập nhật PRD FR-36 & FR-11, `epics.md` Story 5.3, `data-model.md`, `deferred-work.md` (hoãn Buổi đi chợ trên Lịch / `listCalendarItems@meals`), và đủ 32 mục registry.

**Kiểm thử:**
- Vitest (`src/features/meals/shopping.test.ts`): 8/8 đạt.
- `test:db` (`tests/db/meal-shopping.test.ts`): 3/3 đạt (cách ly 2 tài khoản, chỉ tuần đã duyệt, quá 14 ngày bị chặn, tối đa 10 danh sách và tạo đồng thời, cập nhật giữ mục tay/đã mua + tính `boughtQty` + xóa dòng thừa, xóa danh sách + Hoàn tác).
- `tsc --noEmit`, `eslint`, `next build --webpack`, `registry.py check`, `validate.py`: tất cả đạt.
- Trình duyệt (Playwright): đã kiểm toàn luồng lập + duyệt tuần → tạo danh sách đi chợ → thêm mục tay → tick đã mua, bàn phím, 0 lỗi console, và chụp đủ 6 ảnh chụp thật tại `design/feat-0054/screens/` (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`).

**Lệch so với kế hoạch:**
- Không có (lệch bỏ ngày Buổi đi chợ trên Lịch đã được duyệt trước khi lập task và ghi rõ vào PRD, epics, deferred-work).

**Việc còn lại (đã ghi `deferred-work.md`):**
- Buổi đi chợ trên Lịch (`fn:listCalendarItems@meals`, FR-11); chia sẻ danh sách và `claimed_by` ("Để mình mua") ở Story 5.12; chạy `db:migrate` (0023) trên các môi trường khác.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát toàn bộ diff: tuân thủ AD-1..10 (cách ly user_id, khóa advisory trần 10 danh sách, chỉ lấy tuần đã duyệt tối đa 14 ngày, gộp g/kg ml/l và phân nhóm có ranh giới từ, cập nhật giữ mục tay & đã mua + Còn thiếu + hỏi xóa dòng thừa, 6 icon SVG đổi theo token sáng tối, đã sửa điều hướng từ Sheet bằng useSheetNavigate; 8/8 Vitest, 3/3 test:db, tsc, eslint, next build --webpack, đủ 6 ảnh chụp 390/768/1280 sáng tối). 0 phát hiện mở.

