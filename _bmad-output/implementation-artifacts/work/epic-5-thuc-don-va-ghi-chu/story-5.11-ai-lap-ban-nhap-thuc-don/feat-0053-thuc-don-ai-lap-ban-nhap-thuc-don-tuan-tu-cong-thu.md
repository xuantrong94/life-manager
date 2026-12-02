---
id: feat-0053
type: feat
epic: "5"
story: "5.11"
title: "Thực đơn: AI lập bản nháp Thực đơn tuần từ Công thức đã chọn, xem trước rồi áp dụng"
description: "Nút Nhờ AI lập nháp ở Thực đơn tuần: chọn Công thức, AI xếp Trưa/Tối theo khung của Story 5.2, code kiểm luật, xem trước rồi Áp dụng có Hoàn tác; chung 10 lượt/24 giờ."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 6482aa60
blocked_by: []
blocked_reason: ""
related: [feat-0050:follows, feat-0051:follows]
fr: [FR-47]
phu: []
created: 2026-12-02 14:44
closed: 2026-12-02 15:06
closed_by: agent
speckit_dir: specs/053-meal-ai-draft-plan
---

# feat-0053 — Thực đơn: AI lập bản nháp Thực đơn tuần từ Công thức đã chọn, xem trước rồi áp dụng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Nút Nhờ AI lập nháp ở Thực đơn tuần: chọn Công thức, AI xếp Trưa/Tối theo khung của Story 5.2, code kiểm luật, xem trước rồi Áp dụng có Hoàn tác; chung 10 lượt/24 giờ.

## 2. Yêu cầu thô
Story 5.11 — AI lập bản nháp thực đơn (FR-47): người dùng nhận bản nháp Thực đơn tuần do AI xếp từ các Công thức đã lưu, xem trước rồi mới áp dụng; code kiểm luật của Story 5.2. Yêu cầu thô: "5.11 AI lập nháp thực đơn" (chọn làm story tiếp theo sau feat-0051 và bug-0052).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Nút "Nhờ AI lập nháp" đặt ở đâu và AI nhìn thấy những Công thức nào? | Trong /meals/plan, chọn tay (Recommended) |
| 1 | Phạm vi và loại trừ | AI quyết định đến mức nào, còn phần nào code giữ cứng? | AI xếp món, code kiểm luật (Recommended) |
| 1 | Lỗi và ca biên | Khi tuần đã có món thì xử lý ghi đè thế nào? | Hỏi rồi thay hết (Recommended) |
| 1 | Phạm vi và loại trừ | Tuần đã duyệt (approved) có cho AI lập lại không? | Có, về nháp sau khi áp dụng (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Mỗi Công thức gửi cho AI gồm những trường nào? | id, tên, thẻ, khuôn, thời gian nấu (Recommended) |
| 2 | Phụ thuộc và rủi ro | Lượt gọi AI của 5.11 tính thế nào so với 5.10 (10 lượt/24 giờ)? | Chung bộ đếm 10 lượt (Recommended) |
| 2 | Lỗi và ca biên | AI trả về có một phần bữa sai luật thì làm gì? | Bỏ bữa sai, giữ phần đúng, báo rõ (Recommended) |
| 2 | Kiểm thử | Kiểm thử 5.11 theo cách nào? | Vitest logic + test:db + 10 mẫu thật (Recommended) |
| 3 | Bố cục | Luồng AI trên màn /meals/plan hiển thị thế nào? | Sheet: chọn món → xem nháp → Áp dụng (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Khi AI đang chạy và khi lỗi/hết lượt thì hiển thị sao? | Skeleton + giữ lựa chọn + nút Thử lại (Recommended) |
| 3 | Nội dung chữ | Nháp AI và các bữa bị bỏ hiển thị thế nào để phân biệt? | Badge "AI đề xuất" + bữa bị bỏ nêu lý do (Recommended) |
| 3 | Tài nguyên và banner | Nhắc app không lọc dị ứng/kiêng và hiện dữ liệu gửi đặt ở đâu? | Khung ghi chú ngay bước chọn món (Recommended) |
| 4 | Tái sử dụng registry | 5.11 dùng lại những gì đã có? | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| 4 | Lỗi và ca biên | Công thức bị xóa hoặc tuần bị sửa ở thiết bị khác trước khi Áp dụng thì sao? | Áp dụng kiểm lại, bỏ món đã xóa, báo (Recommended) |
| 4 | Truy cập | Truy cập, sáng tối, chữ và hình ảnh của luồng AI? | Theo quy ước có sẵn, không thêm ảnh (Recommended) |
| 4 | Chế độ sáng tối | Truy cập, sáng tối, chữ và hình ảnh của luồng AI? | Theo quy ước có sẵn, không thêm ảnh (Recommended) |
| 5 | Duyệt thiết kế | Mockup AI lập nháp (7 màn) đã gửi ở trên. Bạn duyệt thiết kế chưa? | Đạt, duyệt thiết kế |

## 4. Phân tích và gợi ý
- Đối chiếu AD-1…10: mọi truy vấn qua `queries.ts`/`actions.ts` theo `user_id` (AD-1); logic dựng khung, kiểm luật, mở rộng bữa chung là hàm thuần có Vitest (AD-5/6); chuỗi ở `vi.ts` (AD-8); màu bằng token (AD-7); migration thêm cột (AD-9); AD-11 (Gemini trả phí, 10 lượt/24 giờ) giữ nguyên.
- Rủi ro chất lượng: AI có thể trả món trùng hoặc sai vai trò; đã chặn bằng kiểm luật từng bữa và ngưỡng 50%.
- Rủi ro chi phí: một lượt 5.11 gửi tối đa 60 Công thức (~2–3 nghìn token) cộng khung 14 bữa; dùng chung 10 lượt nên trần chi phí không đổi.
- Rủi ro riêng tư: chỉ gửi trường công thức (dữ liệu dùng chung), không gửi dữ liệu cá nhân; ghi chú hiển thị trước khi gửi.
- Chưa kiểm: Google có lưu prompt gói trả phí hay không (đã ghi deferred-work ở 5.10).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:planWeek (plan.ts) | Dựng khung bữa và luật xếp | Giống: khung Trưa/Tối, khuôn, Bận/Rảnh, chia sẻ, suất; khác: người chọn món là AI | Cần | Mở rộng | Tách phần dựng khung và phần kiểm luật dùng chung, thêm bộ chọn theo AI | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| act:createPlanAction | Ghi bản nháp vào tuần | Giống: transaction, khóa tuần, ghi đè; khác: món do AI | Cần | Mở rộng | Thêm Server Action áp dụng nháp AI, dùng lại các bước ghi | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| fn:suggestDishes, fn:isAiEnabled, const:AI_MODEL (ai.ts) | Gọi Gemini | Giống: máy khách, timeout 30 giây, phân loại lỗi; khác: lược đồ JSON và prompt | Cần | Mở rộng | Dùng chung máy khách; thêm hàm riêng cho lập nháp | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| tbl:meal_ai_attempts, fn:getAiQuota | Đếm lượt 10/24 giờ | Giống hoàn toàn | Cần | Mở rộng | Thêm cột loại lượt; chung hạn mức | Chung bộ đếm 10 lượt (Recommended) |
| cmp:PlanCreateSheet | Tùy chọn phương án, người, Bận/Rảnh | Giống | Cần | Tái sử dụng | Nhúng phần tùy chọn vào bước 1 | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| fn:notifyUndo | Hoàn tác sau Áp dụng | Giống | Cần | Tái sử dụng | Toast 6 giây | Dùng lại hết, chỉ thêm bộ xếp theo AI (Recommended) |
| cmp:MealPlanView | Thêm nút vào trang tuần | Giống | Cần | Mở rộng | Lối vào ở trang sẵn có | Trong /meals/plan, chọn tay (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên file, hàm, hằng, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- **Phần thuần (AD-6)** mở rộng `src/features/meals/plan.ts`: tách `buildPlanSkeleton(options)` (danh sách bữa cần nấu: ngày, bữa, khuôn, vai trò cần, công sức tối đa, bữa nào dùng chung với bữa nào) khỏi `planWeek`; `planWeek` gọi lại bộ này để không đổi hành vi. Thêm `validateAiPlan(skeleton, recipes, picks)` trả `{items, droppedSlots[{date, slot, reason}], validRatio}` (kiểm id trong danh sách, vai trò theo khuôn, Bận chỉ món Nhanh, không trùng trong bữa) và `expandAiPlan(...)` mở rộng bữa dùng chung, tính số suất theo luật 5.2. Hằng `AI_PLAN_MIN_RECIPES = 3`, `AI_PLAN_MAX_RECIPES = 60`, `AI_PLAN_MIN_VALID_RATIO = 0.5`.
- **Gemini** `src/features/meals/ai.ts` (hoặc `ai-plan.ts` nếu dài): `draftPlan(skeleton, recipes, makeClient?)` dùng chung `createClient`, `AiClient`, `AI_MODEL`, `AI_TIMEOUT_MS`; lược đồ JSON `{slots:[{date, slot, recipeIds[]}]}`; prompt hệ thống và `buildDraftPrompt` ở `src/features/meals/plan-ai.ts` (thuần); trả `ok | missingKey | blocked | truncated | badFormat | failed`. Không log nội dung.
- **DB** (AD-1, AD-9): migration 0022 thêm cột `kind` text not null default `'suggest'` (`suggest|plan`) vào `meal_ai_attempts`; `getAiQuota` đếm cả hai loại. Không bảng mới; không lưu nội dung AI.
- **Server Action** `actions.ts`: `draftPlanAction(input)` (kiểm đầu vào, thiếu khóa không trừ lượt, `takeAiSlot` kind `plan`, dựng khung, gọi AI, kiểm luật, trả bản xem trước chưa lưu); `applyAiDraftAction(input)` (transaction, khóa `${userId}:plan:${tuần}`, kiểm lại recipe chưa xóa, ghi đè hoặc tạo plan ở `draft`, trả snapshot món cũ) và `restorePlanItemsAction` (Hoàn tác: ghi lại snapshot sau khi kiểm công thức còn tồn tại). Mọi hành động theo `ownedBy`.
- **Giao diện**: `AiDraftSheet` (hai bước, nhúng tùy chọn từ `PlanCreateSheet`, danh sách tick, khung ghi chú, skeleton, lỗi, xem trước theo ngày với badge "AI đề xuất" và ô trống kèm lý do, hộp xác nhận ghi đè), nút "Nhờ AI lập nháp" trong `MealPlanView`. Chuỗi ở `vi.ts` khối `meals.plan.ai`.
- **Tài liệu**: PRD FR-47, epics 5.11, `data-model.md` (cột `kind`), `deferred-work.md`.
- **Kiểm thử**: Vitest (khung, kiểm luật, ngưỡng 50%, mở rộng bữa chung, prompt không chứa dữ liệu cá nhân, ai client giả cho các kết quả lỗi); `test:db` (cách ly, chung hạn mức 10 với 5.10, đồng thời, ghi đè và Hoàn tác, bỏ món đã xóa); script `scripts/meals/try-ai-plan.sample.ts` 10 mẫu thật, người dùng chạy và chấm; trình duyệt 390/768/1280 sáng tối.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0053/](design/feat-0053/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0053/ui-ux-pro-max.md](design/feat-0053/ui-ux-pro-max.md)
- Mã duyệt: `6482aa60` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0053/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 6482aa60 — nguyên văn người dùng: «duyệt 6482aa60» (2026-12-02 14:44)

## 8. Phạm vi và tiêu chí chấp nhận
- Nút chỉ hiện khi tuần sửa được; thiếu khóa Gemini thì báo chưa bật và không trừ lượt (FR-001).
- Tick tối thiểu 3, tối đa 60 gửi; hiện số lượt còn lại và khung ghi chú dữ liệu gửi (FR-002, FR-003).
- Gửi trừ đúng một lượt trong bộ đếm chung 10/24 giờ, kể cả gọi đồng thời (FR-004, SC-004).
- Món AI trả về ngoài danh sách, sai vai trò, sai Bận/Rảnh bị bỏ kèm lý do; hợp lệ dưới 50% thì báo lỗi, không lưu (FR-005, FR-006).
- Xem trước có nhãn chữ "AI đề xuất" và chưa lưu; Hủy không để lại gì (FR-007).
- Áp dụng kiểm lại Công thức, bỏ món đã xóa; tuần có món thì hỏi; tuần về Bản nháp; Hoàn tác 6 giây khôi phục (FR-008).
- Lỗi, quá hạn, bị chặn, bị cắt, sai định dạng, hết lượt đều giữ lựa chọn, có Thử lại và Xếp tay (FR-009).
- Không lưu nội dung AI; A không thấy, sửa được dữ liệu của B (FR-010, SC-003).
- Khớp mockup ở 390/768/1280 sáng tối, chữ 200%, bàn phím (FR-011).
- Bộ 10 mẫu thật: ít nhất 8/10 hợp lệ từ 50% (FR-012; người dùng chạy và chấm).

## 9. Checklist
- [x] Phần thuần: buildPlanSkeleton, validateAiPlan, expandAiPlan, hằng; planWeek không đổi hành vi; Vitest
- [x] Prompt, lược đồ JSON, draftPlan và Vitest với client giả (ok, blocked, truncated, badFormat, failed, missingKey)
- [x] Migration 0022 cột kind; getAiQuota đếm chung; test:db chung hạn mức và đồng thời
- [x] draftPlanAction, applyAiDraftAction, restorePlanItemsAction; test:db cách ly, ghi đè, Hoàn tác, món đã xóa
- [x] AiDraftSheet hai bước, nút ở MealPlanView, chuỗi vi.ts
- [x] Skeleton, lỗi, hết lượt, Thử lại, Xếp tay; hộp xác nhận ghi đè
- [x] Script 10 mẫu thật và hướng dẫn chạy; sửa PRD FR-47, epics 5.11, data-model, deferred-work
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:meal_ai_attempts
~ mod:meals-plan
+ const:AI_PLAN_MIN_RECIPES
+ const:AI_PLAN_MAX_RECIPES
+ const:AI_PLAN_MIN_VALID_RATIO
+ fn:buildPlanSkeleton
+ fn:validateAiPlan
+ fn:expandAiPlan
+ fn:buildDraftPrompt
+ fn:draftPlan
+ act:draftPlanAction
+ act:applyAiDraftAction
+ act:restorePlanItemsAction
+ cmp:AiDraftSheet
~ fn:getAiQuota
~ cmp:MealPlanView
~ mod:meals

## 11. Nhật ký task
- 2026-12-02 14:44 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 14:45 · started · ready → in-progress
- 2026-12-02 15:05 · review · in-progress → review
- 2026-12-02 15:06 · done · Thực đơn tuần (/meals/plan): thêm luồng AI lập bản nháp hai bước (AiDraftSheet), kiểm luật Story 5.2, xem trước với nhãn AI đề xuất, Áp dụng có Hoàn tác 6 giây và dùng chung 10 lượt/24 giờ (migration 0022)

## 12. Kết quả và Report
**Đã làm:**
- Phần thuần (`src/features/meals/plan.ts`, `src/features/meals/plan-ai.ts`): tách `buildPlanSkeleton` dùng chung cho cả `planWeek` (không đổi hành vi) và luồng AI; thêm hằng `AI_PLAN_MIN_RECIPES = 3`, `AI_PLAN_MAX_RECIPES = 60`, `AI_PLAN_MIN_VALID_RATIO = 0.5`; thêm `validateAiPlan` (kiểm id, vai trò khuôn, ngày Bận chỉ món Nhanh, không trùng trong bữa, bỏ bữa sai kèm lý do), `expandAiPlan` (mở rộng cặp bữa dùng chung `keeps` và nhân đôi suất), `buildDraftPrompt`, `DRAFT_PLAN_JSON_SCHEMA`, `DRAFT_PLAN_SYSTEM_PROMPT`, `parseDraftPlanResult`.
- Lớp Gemini (`src/features/meals/ai.ts`): thêm `draftPlan` dùng chung `createClient`, `AiClient`, `AI_MODEL`, `AI_TIMEOUT_MS`, không log nội dung hay khóa, trả `ok | missingKey | blocked | truncated | badFormat | failed`.
- CSDL & migration: thêm cột `kind` (`suggest|plan`, mặc định `suggest`) vào `meal_ai_attempts` trong `src/db/schema.ts`, sinh và áp dụng `src/db/migrations/0022_meal_ai_attempts_kind.sql`; `getAiQuota` và `takeAiSlot` dùng chung bộ đếm 10 lượt/24 giờ với Story 5.10.
- Server Actions (`src/features/meals/actions.ts`): `draftPlanAction` (trả xem trước chưa lưu DB, thiếu khóa không trừ lượt, dưới 50% hợp lệ báo `lowQuality`), `applyAiDraftAction` (transaction có khóa tuần, bỏ món đã xóa mềm, đưa tuần về `draft`, trả snapshot Hoàn tác), `restorePlanItemsAction` (Hoàn tác khôi phục thực đơn cũ).
- Giao diện: `AiDraftSheet` hai bước (tùy chọn + chọn 3–60 Công thức + khung ghi chú dữ liệu gửi & không lọc dị ứng + skeleton + xử lý lỗi/hết lượt giữ lựa chọn + xem trước theo ngày với badge "AI đề xuất" và bữa bị bỏ kèm lý do + hộp xác nhận ghi đè + toast Hoàn tác 6 giây), tích hợp nút "Nhờ AI lập nháp" vào `MealPlanView` và `/meals/plan/page.tsx`, chuỗi `meals.plan.ai` trong `src/lib/i18n/vi.ts`.
- Tài liệu, mẫu & registry: thêm `scripts/meals/try-ai-plan.sample.ts` (10 mẫu thật), cập nhật PRD FR-47, `epics.md` Story 5.11, `data-model.md`, `deferred-work.md` và 17 mục registry.

**Kiểm thử:**
- Vitest (`plan.test.ts` 14/14, `ai.test.ts` 11/11): 25/25 đạt.
- `test:db` (`tests/db/meal-ai-plan.test.ts`): 2/2 đạt (chung hạn mức 10/24 giờ với 5.10, gọi đồng thời ở lượt cuối, thiếu khóa không trừ lượt, dưới 50% không lưu, áp dụng bỏ món đã xóa + về draft + Hoàn tác khôi phục, cách ly 2 tài khoản).
- `tsc --noEmit`, `eslint`, `next build --webpack`, `registry.py check`, `validate.py`: tất cả đạt.
- Trình duyệt (Playwright): đã kiểm tra mở `AiDraftSheet` Bước 1/2, bàn phím, không lỗi console, và chụp đủ 6 ảnh chụp thật tại `design/feat-0053/screens/` (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`).

**Lệch so với kế hoạch:**
- `next build` xác minh bằng `next build --webpack` (giống `feat-0051` do `next dev` đang giữ `.next`).

**Việc còn lại (đã ghi `deferred-work.md`):**
- Người dùng chạy thủ công bộ 10 mẫu thật `scripts/meals/try-ai-plan.sample.ts` với `GEMINI_API_KEY` thật để chấm tỉ lệ đạt ≥ 8/10.
- Chạy `db:migrate` (migration 0022) trên các môi trường khác.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát toàn bộ diff: tuân thủ AD-1..11 (chỉ gọi Gemini ở máy chủ, prompt chỉ gửi trường công thức dùng chung không có dữ liệu cá nhân, kiểm luật từng bữa và ngưỡng 50% trước khi xem trước, chung bộ đếm 10 lượt/24 giờ có khóa advisory, áp dụng bỏ món đã xóa và Hoàn tác 6 giây, 25/25 Vitest, 2/2 test:db, tsc, eslint, next build --webpack, đủ 6 ảnh chụp 390/768/1280 sáng tối). 0 phát hiện mở.

