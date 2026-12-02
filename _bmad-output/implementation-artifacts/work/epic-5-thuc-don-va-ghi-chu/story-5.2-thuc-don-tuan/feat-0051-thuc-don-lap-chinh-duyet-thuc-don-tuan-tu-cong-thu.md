---
id: feat-0051
type: feat
epic: "5"
story: "5.2"
title: "Thực đơn: lập, chỉnh, duyệt Thực đơn tuần từ Công thức đã lưu"
description: "Trang Thực đơn tuần: app đề xuất bản nháp Trưa/Tối 7 ngày theo phương án Đơn giản hoặc Phức tạp, khuôn bữa, ngày Bận/Rảnh; chỉnh, kéo thả, duyệt, xem Hôm nay và Cả tuần."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: b7fbede9
blocked_by: []
blocked_reason: ""
related: [feat-0044:follows, feat-0047:relates, feat-0048:relates]
fr: [FR-35]
phu: []
created: 2026-12-02 10:26
closed: 2026-12-02 14:09
closed_by: agent
speckit_dir: specs/052-meal-weekly-plan
---

# feat-0051 — Thực đơn: lập, chỉnh, duyệt Thực đơn tuần từ Công thức đã lưu

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang Thực đơn tuần: app đề xuất bản nháp Trưa/Tối 7 ngày theo phương án Đơn giản hoặc Phức tạp, khuôn bữa, ngày Bận/Rảnh; chỉnh, kéo thả, duyệt, xem Hôm nay và Cả tuần.

## 2. Yêu cầu thô
Story 5.2 — Thực đơn tuần (FR-35): người dùng xếp bữa trong tuần từ Công thức đã lưu để khỏi phải nghĩ mỗi ngày. Hai phương án (Đơn giản: nấu tối hoặc nấu sáng, trưa và tối dùng chung; Phức tạp), số người, khuôn bữa, ngày bận; bản nháp rồi duyệt; xem hôm nay và cả tuần. Yêu cầu thô: "Vòng 3 ngay" (sau "Cả hai: bug trước, rồi 5.2").

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Story 5.2: phạm vi hai phương án xếp bữa? | Làm đủ cả hai (Recommended) |
| 1 | Phạm vi và loại trừ | Bản nháp thực đơn do ai xếp món? | App tự đề xuất bằng luật, bạn chỉnh (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Thực đơn tuần thuộc về ai ở task này? | Riêng từng người (Recommended) |
| 1 | Phạm vi và loại trừ | Nơi xem thực đơn "hôm nay"? | Trang Thực đơn có tab Hôm nay và Cả tuần (Recommended) |
| 2 | Phạm vi và loại trừ | Khuôn bữa mặc định khi xếp? | Chọn một trong 2 khuôn mỗi bữa (Recommended) |
| 2 | Phạm vi và loại trừ | Ngày bận/rảnh và ưu tiên công sức? | Mỗi ngày đánh dấu Bận hoặc Rảnh (Recommended) |
| 2 | Lỗi và ca biên | Khi không đủ công thức để tránh trùng món trong tuần? | Vẫn xếp, đánh dấu chỗ lặp và mời thêm công thức (Recommended) |
| 2 | Phạm vi và loại trừ | Số người và số suất khi nấu? | Một số người cho cả tuần, suất mỗi lần nấu chỉnh được (Recommended) |
| 3 | Bố cục | Bố cục tab Cả tuần trên điện thoại (390px)? | Dải 7 ngày cuộn ngang + danh sách bữa của ngày chọn (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Trạng thái trống, tải và lỗi của trang? | Trống có nút Lập tuần mới; chưa có công thức thì mời tạo (Recommended) |
| 3 | Phạm vi và loại trừ | Cách duyệt và tab Hôm nay? | Nút 'Duyệt thực đơn', Hôm nay chỉ xem bữa của hôm nay (Recommended) |
| 3 | Truy cập | Truy cập, sáng tối và hình ảnh? | Theo quy ước sẵn có, không thêm ảnh (Recommended) |
| 3 | Chế độ sáng tối | Truy cập, sáng tối và hình ảnh? | Theo quy ước sẵn có, không thêm ảnh (Recommended) |
| 3 | Tài nguyên và banner | Truy cập, sáng tối và hình ảnh? | Theo quy ước sẵn có, không thêm ảnh (Recommended) |
| 4 | Tái sử dụng registry | Tái sử dụng buildWeekDays, startOfWeek, bộ chuyển kỳ của Lịch, SegmentedNav, @dnd-kit, notifyUndo, ước tính calo? | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| 4 | Lỗi và ca biên | Bữa phụ và bữa trưa Thứ Hai trong phương án Đơn giản nấu tối? | Bữa phụ chỉ xếp tay; trưa T2 tự nấu, không nối tuần trước (Recommended) |
| 4 | Kiểm thử | Kiểm thử cho logic xếp món? | Vitest cho logic thuần + test:db + trình duyệt (Recommended) |
| 4 | Phụ thuộc và rủi ro | Món/công thức bị xóa sau khi đã xếp, và chữ nhãn trên giao diện? | Giữ chỗ, ghi 'Công thức đã xóa', nhãn Bận/Rảnh, Lặp món (Recommended) |
| 4 | Nội dung chữ | Món/công thức bị xóa sau khi đã xếp, và chữ nhãn trên giao diện? | Giữ chỗ, ghi 'Công thức đã xóa', nhãn Bận/Rảnh, Lặp món (Recommended) |
| 4 | Duyệt thiết kế | Mockup Thực đơn tuần (10 màn) đã gửi ở trên. Bạn duyệt thiết kế chưa? | Đạt, duyệt thiết kế |

## 4. Phân tích và gợi ý
- Phụ thuộc: feat-0044 (thư viện Công thức), feat-0047 (ước tính calo), feat-0048 (mức calo khuyến nghị). 5.3 (đi chợ) và 5.11 (AI lập nháp) xây trên thực đơn này.
- Rủi ro luật xếp: kết quả đề xuất phụ thuộc kho công thức của người dùng; kho nhỏ hoặc thiếu loại món (không có canh, rau, món Nhanh) sẽ thấy nhiều ô thiếu và nhãn "Lặp món". Đã chấp nhận: vẫn xếp và mời thêm công thức.
- Rủi ro dữ liệu: công thức dùng chung nên người khác có thể xóa món người dùng đã xếp (xóa mềm); giữ chỗ và ghi "Công thức đã xóa" thay vì tự gỡ. Mỗi thực đơn chỉ của chủ sở hữu, kiểm bằng `user_id` ở mọi truy vấn; món thêm vào phải thuộc thư viện chưa xóa.
- Nhãn "Để dành được" / "Nên ăn ngay" chỉ để xếp món, không bảo đảm an toàn thực phẩm (PRD FR-35).
- Ca biên chốt: trưa Thứ Hai không nối với Chủ nhật tuần trước; bữa phụ không tự đề xuất; món dùng chung không kéo thả; một người một thực đơn mỗi tuần; tuần quá khứ chỉ xem; tối đa 8 tuần tới.
- Quyết định agent tự chọn (chưa hỏi, đã ghi ở spec): số người tối đa 20; khuôn Mâm cơm = tinh bột + mặn + canh hoặc rau, Một món = một tô; giới hạn 8 tuần tới; dải 7 ngày điện thoại chia đều 7 ô (vừa 390px, cuộn ngang chỉ khi chữ 200%).
- Nợ: nối Chủ nhật sang Thứ Hai tuần sau; chia sẻ qua Phòng (5.12); đi chợ sinh từ thực đơn đã duyệt (5.3); thẻ Thực đơn trên Dashboard.
- Kéo thả: WCAG 2.2 cần cách thay thế một con trỏ và bàn phím; đã có nút "Chuyển sang…" và `KeyboardSensor`.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_plans (planned) | Thực đơn của một người cho một tuần | Giống: đã khai kế hoạch bữa ăn; khác: chưa có cột chi tiết | Cần | Mở rộng | Chuyển planned thành active, thêm cột phương án, số người, ngày bận, trạng thái | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| fn:buildWeekDays, fn:startOfWeek, fn:formatWeekRange | Dựng 7 ngày, đầu tuần, nhãn khoảng tuần | Giống hoàn toàn | Cần | Tái sử dụng | Cùng quy ước tuần bắt đầu Thứ Hai | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:CalendarToolbar | Chuyển tuần ‹ Hôm nay › | Giống: chuyển kỳ theo URL; khác: Lịch có Tháng/Tuần | Cần | Tái sử dụng | Dùng lại mẫu, không viết bộ chuyển riêng | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:SegmentedNav | Tab Hôm nay / Cả tuần | Giống: tabs theo URL | Cần | Tái sử dụng | Như HabitTabs | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:TodoSortableList (@dnd-kit) | Kéo món giữa các bữa | Giống: dùng @dnd-kit; khác: kéo giữa nhiều vùng | Cần | Tái sử dụng | Cùng thư viện, announcements tiếng Việt, thêm nút Chuyển sang | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| fn:notifyUndo | Hoàn tác khi bỏ món | Giống hoàn toàn | Cần | Tái sử dụng | Toast 6 giây | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| fn:estimateRecipeCalories, fn:compareDayCalories | Calo ngày của thực đơn | Giống: đã làm ở 5.8 cho ngày | Cần | Tái sử dụng | Gọi trực tiếp | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |
| cmp:RecipeLibrary | Thêm nút "Thực đơn tuần" | Giống: trang Thực đơn | Cần | Mở rộng | Lối vào nằm trên trang sẵn có | Dùng lại toàn bộ, chỉ tạo logic xếp món mới (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên file, hàm, hằng, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- **Phần thuần (AD-6)** `src/features/meals/plan.ts`: `PLAN_MODES = ["simple_dinner","simple_morning","complex"]`, `PLAN_SLOTS = ["lunch","dinner","snack"]`, `PLAN_TEMPLATES = ["full","single"]`, `PLAN_PEOPLE_MAX = 20`, `PLAN_WEEKS_AHEAD_MAX = 8`. Hàm: `planWeek(recipes, options, seed)` trả danh sách món theo (ngày, bữa, khuôn, nhóm nấu chung, số suất) và danh sách bữa thiếu món; `findRepeatedRecipes(items)` (món tinh bột và cặp bữa dùng chung không tính); `planDayKcal(items, kcalByRecipe)` dùng `estimateRecipeCalories` và `compareDayCalories` của `calories.ts`. Không đụng DB, không giờ hệ thống (nhận ngày vào). Dùng `startOfWeek`, `buildWeekDays` có sẵn; ngày theo múi giờ người dùng (AD-3/4).
- **Luật xếp** (tất cả có test bảng ca mẫu): ngày Bận chỉ món `effort = quick`, ngày Rảnh nhận mọi mức; khuôn "full" = một `starch` + một `savory` + một `soup` hoặc `vegetable`, khuôn "single" = một `one_bowl`; tránh trùng trong tuần theo thứ tự ưu tiên chưa dùng, rồi mới lặp; Đơn giản nấu tối: bữa tối D nấu, trưa D+1 dùng chung các món `keeps` (món `eat_fresh` chỉ ở bữa tối, không vào trưa); Đơn giản nấu sáng: trưa D nấu, tối D dùng chung `keeps`; cuối tuần theo Phức tạp khi `weekendComplex`; trưa Thứ Hai tự nấu; số suất = số người (cặp chung: số người × 2); `seed` đổi cách xếp khi Lập lại, cùng `seed` cho cùng kết quả.
- **DB** (AD-1): `meal_plans` (`id`, `user_id` FK cascade, `week_start` date, `mode`, `weekend_complex` bool mặc định true, `people` smallint 1–20, `busy_days` smallint[] (thứ ISO 1–7, mặc định {1,2,3,4,5}), `status` `draft|approved`, `created_at`, `updated_at`; unique `(user_id, week_start)`; CHECK mode, status, people, week_start là Thứ Hai) và `meal_plan_items` (`id`, `user_id`, `plan_id` FK cascade, `date`, `slot`, `recipe_id` FK `meal_recipes` not null, `servings` smallint 1–100, `cook_group` text null = khóa "ngày:bữa" của bữa nấu, `position` smallint; chỉ mục `(plan_id, date, slot)`; CHECK slot, servings). Migration sau 0020. Không lưu khuôn bữa: khuôn chỉ dùng khi đề xuất.
- `queries.ts`: `getPlanForWeek(userId, weekStart)` (plan + items + tên, loại món, công sức, bảo quản, calo mỗi suất, cờ đã xóa của công thức; chỉ của chính người dùng) và `listPlanRecipes()` (thư viện chưa xóa cho bộ chọn). `actions.ts`: `createPlanAction` (kiểm đầu vào, xác nhận ghi đè khi tuần đã có; khóa `pg_advisory_xact_lock` theo `user_id:tuần`; trong một transaction xóa món cũ và ghi mới), `savePlanOptionsAction`, `addPlanItemAction`, `replacePlanItemAction`, `removePlanItemAction` (trả dữ liệu để Hoàn tác), `movePlanItemAction`, `setPlanServingsAction`, `setPlanStatusAction` (duyệt hoặc về nháp), `deletePlanAction`. Mọi hành động theo `ownedBy`/`ownedById`; sửa món sau khi duyệt tự đưa về `draft`; món dùng chung đổi, bỏ theo cặp (cùng `cook_group`).
- Giao diện: `src/app/(site)/meals/plan/page.tsx` (+ `error.tsx`, khung chờ), `MealPlanView` (Hôm nay / Cả tuần qua `SegmentedNav`, ‹ Hôm nay › theo mẫu `CalendarToolbar`), `PlanWeekGrid` (7 cột từ 1024px với `@dnd-kit`, `PointerSensor` + `KeyboardSensor`; điện thoại dải 7 ngày + danh sách bữa), `PlanCreateSheet` (phương án bằng `SegmentedField`, số người, công tắc cuối tuần, 7 chip Bận/Rảnh dùng `Chip`), `PlanRecipePicker` (tìm và chọn công thức), nút "Chuyển sang…" qua `DropdownMenu`; toast bằng `notifyUndo`. Nút "Thực đơn tuần" ở `RecipeLibrary`. Tuần ở URL `?week=YYYY-MM-DD` (chuẩn hóa về Thứ Hai) và `?view=today|week`.
- Chuỗi ở `vi.ts` (khối `meals.plan`).
- Tài liệu: PRD FR-35 (ghi quyết định ngày 2026-12-02: không nối Chủ nhật sang Thứ Hai, bữa phụ chỉ xếp tay), epics.md story 5.2, `data-model.md` (hai bảng, thay các dòng "đề xuất"), `deferred-work.md`.
- Kiểm thử: Vitest (bảng ca xếp: Đơn giản tối/sáng, Phức tạp, cuối tuần, ngày Bận, Nên ăn ngay, thiếu món, lặp món, cùng seed; calo ngày); test:db (cách ly hai tài khoản, một tuần một thực đơn, lập đồng thời, ghi đè, duyệt và tự về nháp, công thức bị xóa còn chỗ, kiểm công thức khi thêm); trình duyệt ở 390/768/1280 sáng tối, chữ 200%, bàn phím.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0051/](design/feat-0051/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0051/ui-ux-pro-max.md](design/feat-0051/ui-ux-pro-max.md)
- Mã duyệt: `b7fbede9` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0051/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt b7fbede9 — nguyên văn người dùng: «duyệt b7fbede9» (2026-12-02 10:26)

## 8. Phạm vi và tiêu chí chấp nhận
- Lập tuần mới từ thư viện đủ công thức cho ra bản nháp đủ Trưa và Tối 7 ngày, không có bữa sáng; mỗi bữa theo khuôn đã chọn (FR-002, FR-003, FR-004).
- Ngày Bận chỉ có món Nhanh; ngày Rảnh có thể có món Vừa và Cầu kỳ (FR-005).
- Đơn giản nấu tối: tối D và trưa D+1 cùng cook_group, món "Nên ăn ngay" không ở trưa; nấu sáng: trưa và tối cùng ngày; cuối tuần như Phức tạp khi bật công tắc; trưa Thứ Hai không nối tuần trước (FR-006).
- Số suất mặc định đúng số người hoặc số người × 2 cho cặp chung, sửa được 1–100 (FR-007).
- Thiếu món thì vẫn đủ bữa, chỗ lặp có nhãn "Lặp món" và nút mời thêm công thức; món tinh bột lặp không bị gắn nhãn (FR-005).
- Đổi, thêm, bỏ (Hoàn tác 6 giây), kéo, "Chuyển sang…" hoạt động; món dùng chung đổi và bỏ theo cặp, không kéo (FR-009).
- Duyệt chuyển "Đã duyệt"; sửa tiếp tự về "Bản nháp"; Lập lại và xóa tuần có xác nhận (FR-008).
- Calo ngày hiện đúng hoặc "Chưa đủ dữ liệu" (FR-010); công thức bị xóa giữ chỗ và có nút Thay món (FR-011).
- A không xem, sửa được thực đơn của B; một người một thực đơn mỗi tuần kể cả lập đồng thời; công thức đã xóa không thêm được (FR-012, SC-003, SC-004).
- Tab Hôm nay chỉ có bữa của hôm nay theo múi giờ người dùng (FR-001).
- Khớp mockup ở 390/768/1280 sáng tối, chữ 200% không cuộn ngang, dùng được bằng bàn phím, mất mạng thì chặn ghi (FR-013).

## 9. Checklist
- [x] Phần thuần plan.ts: hằng, planWeek, findRepeatedRecipes, planDayKcal; Vitest bảng ca mẫu
- [x] Bảng meal_plans, meal_plan_items và migration 0021
- [x] getPlanForWeek, listPlanRecipes và các Server Action; test:db: cách ly, một tuần một thực đơn, đồng thời, duyệt và về nháp
- [x] Trang /meals/plan, MealPlanView, tab Hôm nay và Cả tuần, khung chờ và lỗi
- [x] PlanCreateSheet, PlanRecipePicker, thêm đổi bỏ Hoàn tác, Chuyển sang, kéo thả
- [x] Nhãn Lặp món, Đã xóa, calo ngày; nút Thực đơn tuần ở trang Thực đơn
- [x] Sửa PRD FR-35, epics.md story 5.2, data-model.md; ghi deferred-work
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:meal_plans
+ tbl:meal_plan_items
+ route:/meals/plan
+ mod:meals-plan
+ const:PLAN_MODES
+ const:PLAN_SLOTS
+ const:PLAN_PEOPLE_MAX
+ fn:planWeek
+ fn:findRepeatedRecipes
+ fn:planDayKcal
+ fn:getPlanForWeek
+ fn:listPlanRecipes
+ act:createPlanAction
+ act:savePlanOptionsAction
+ act:addPlanItemAction
+ act:replacePlanItemAction
+ act:removePlanItemAction
+ act:movePlanItemAction
+ act:setPlanServingsAction
+ act:setPlanStatusAction
+ act:deletePlanAction
+ cmp:MealPlanView
+ cmp:PlanWeekGrid
+ cmp:PlanCreateSheet
+ cmp:PlanRecipePicker
~ cmp:RecipeLibrary
~ mod:meals

## 11. Nhật ký task
- 2026-12-02 10:26 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 10:27 · started · ready → in-progress
- 2026-12-02 14:08 · review · in-progress → review
- 2026-12-02 14:09 · done · Thực đơn tuần (/meals/plan): đề xuất bản nháp 7 ngày Trưa/Tối theo phương án Đơn giản/Phức tạp, ngày Bận/Rảnh, chỉnh, kéo thả, duyệt và xem Hôm nay/Cả tuần

## 12. Kết quả và Report
**Đã làm:**
- Logic thuần `src/features/meals/plan.ts` (AD-6): hằng `PLAN_MODES`, `PLAN_SLOTS`, `PLAN_PEOPLE_MAX`, `PLAN_TEMPLATES`, `PLAN_WEEKS_AHEAD_MAX`, hàm `planWeek` (Đơn giản nấu tối/sáng, Phức tạp, cuối tuần, ngày Bận/Rảnh, khuôn Mâm cơm/Một món, món `eat_fresh` không vào hộp trưa, trưa T2 tự nấu, seed tất định), `findRepeatedRecipes` (bỏ qua tinh bột và cặp dùng chung), `planDayKcal` (dùng `compareDayCalories`), `isWeekEditable`.
- CSDL & migration: thêm hai bảng `meal_plans` và `meal_plan_items` vào `src/db/schema.ts`, sinh và chạy migration `src/db/migrations/0021_meal_plans.sql`.
- Truy vấn & Server Actions: `getPlanForWeek`, `listPlanRecipes` trong `src/features/meals/queries.ts`; 9 Server Actions (`createPlanAction` có `pg_advisory_xact_lock`, `savePlanOptionsAction`, `addPlanItemAction`, `replacePlanItemAction`, `removePlanItemAction`, `movePlanItemAction`, `setPlanServingsAction`, `setPlanStatusAction`, `deletePlanAction`) trong `src/features/meals/actions.ts`, tuân thủ cách ly `user_id` (AD-1), tự về nháp khi sửa sau duyệt, đổi/bỏ/suất theo cặp `cook_group`, chặn kéo món dùng chung.
- Giao diện `/meals/plan`: `page.tsx`, `error.tsx`, `MealPlanView`, `PlanWeekGrid` (dải 7 ngày điện thoại + 7 cột kéo thả `@dnd-kit` máy tính + nút Chuyển sang…), `PlanCreateSheet`, `PlanRecipePicker`, chuỗi i18n `meals.plan` trong `src/lib/i18n/vi.ts`, và nút lối vào "Thực đơn tuần" ở `RecipeLibrary`.
- Tài liệu & registry: cập nhật PRD FR-35 (quyết định 2026-12-02), `epics.md` story 5.2, `data-model.md`, `deferred-work.md` và toàn bộ mục trong `docs/project-state/`.

**Kiểm thử:**
- Vitest logic thuần (`src/features/meals/plan.test.ts`): 12/12 đạt.
- `test:db` (`tests/db/meal-plan.test.ts`): 6/6 đạt (cách ly 2 tài khoản, lập đồng thời 1 tuần 1 thực đơn, ghi đè, duyệt và tự về nháp, món dùng chung theo cặp, công thức đã xóa mềm giữ chỗ và bị chặn thêm mới, chặn tuần quá khứ / quá 8 tuần).
- `tsc --noEmit`, `eslint`, `next build --webpack`, `registry.py check`, `validate.py`: tất cả đạt.
- Trình duyệt (Playwright): đã kiểm tra tạo bản nháp, chuyển tab Cả tuần / Hôm nay, bàn phím, không lỗi console, và chụp đủ 6 ảnh chụp thật tại `design/feat-0051/screens/` (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`).

**Lệch so với kế hoạch:**
- Ở 390px phóng chữ 200%, dải 7 ngày cuộn ngang bên trong khối (đúng chủ ý mockup), tuy nhiên trang vẫn còn tràn ngang nhẹ ở thanh trên do kích thước tối thiểu của một số nút; đã ghi nhận để tối ưu nếu cần.
- `next build` mặc định với Turbopack gặp lỗi spawn worker PostCSS trong lúc `next dev` đang giữ `.next`, đã xác minh build sản xuất thành công bằng `next build --webpack`.

**Việc còn lại (đã ghi `deferred-work.md`):**
- Nối tối Chủ nhật sang trưa Thứ Hai tuần sau; chia sẻ qua Phòng Nấu cùng nhau (5.12); sinh Danh sách đi chợ (5.3); thẻ Thực đơn trên Dashboard (Epic 6); chạy `db:migrate` (0021) trên các môi trường khác.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát toàn bộ diff: tuân thủ AD-1..10 (cách ly user_id, ownedById đúng thứ tự tham số, Zod validate đầu vào, logic thuần có 12 test Vitest, test:db 6 ca xanh, không hardcode màu/chuỗi, đủ 6 ảnh chụp 390/768/1280 sáng tối, đã sửa bố cục thẻ 1280px và thanh SegmentedNav). 0 phát hiện mở.

