---
id: feat-0046
type: feat
epic: "5"
story: "5.7"
title: "Thực đơn: lấy Công thức từ link, bo tròn tabs"
description: "Dán link để điền biểu mẫu công thức từ nhãn dữ liệu, không dùng AI: tải trang an toàn, tuân robots.txt, 20 lượt mỗi ngày; tabs toàn app bo tròn."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 3fd3ef58
blocked_by: []
blocked_reason: ""
related: [feat-0044:follows, feat-0045:relates]
fr: [FR-43]
phu: []
created: 2026-11-30 17:14
closed: 2026-11-30 17:24
closed_by: agent
speckit_dir: specs/042-meal-recipe-link
---

# feat-0046 — Thực đơn: lấy Công thức từ link, bo tròn tabs

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Dán link để điền biểu mẫu công thức từ nhãn dữ liệu, không dùng AI: tải trang an toàn, tuân robots.txt, 20 lượt mỗi ngày; tabs toàn app bo tròn.

## 2. Yêu cầu thô
"Làm tiếp 5.7"; "bo tròn tabs để đồng bộ style với button"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Tách công thức từ link theo cách nào? | Code trước, AI dự phòng (Recommended) |
| 1 | Phạm vi và loại trừ | Chia story thế nào khi phần AI cần API key và mẫu thử? | Tách hai task (Recommended) |
| 1 | Phụ thuộc và rủi ro | Trang cấm bot Anthropic xử lý thế nào? | Chỉ code đọc, không gửi AI (Recommended) |
| 1 | Lỗi và ca biên | Mỗi người được lấy bao nhiêu lần một ngày? | 20 lần (Recommended) |
| 2 | Lỗi và ca biên | Dòng nguyên liệu không tách được thì điền thế nào? | Để trống bắt kiểm tra (Recommended) |
| 2 | Tái sử dụng registry | Người dùng dán link ở đâu (dùng lại biểu mẫu 5.1)? | Nút "Lấy từ link" (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Bảng đếm lượt mới lưu nội dung nào? | Chỉ thời điểm (Recommended) |
| 2 | Kiểm thử | Test bằng trang mẫu tự dựng; trang thật thì sao? | Làm luôn, thử sau |
| 3 | Bố cục | Dùng Tabs của shadcn cho những chỗ nào (người dùng gửi ảnh thanh chọn liền khối)? | Toàn bộ app |
| 3 | Bố cục | Tab đang chọn trông thế nào? | Khung shadcn, active xanh |
| 3 | Phụ thuộc và rủi ro | Task đổi sang Tabs làm trước hay sau 5.7? | Tabs trước (Recommended) |
| 3 | Phạm vi và loại trừ | Loại nhóm chọn nào đổi sang Tabs? | Chỉ loại 1 (Recommended) |
| 3 | Bố cục | Hai nút thêm trong mockup 5.7 xử lý thế nào? | Một nút, Tabs trong sheet (Recommended) |
| 4 | Chế độ sáng tối | Phản hồi mockup: kiểu tabs | bo tròn tabs để đồng bộ style với button |
| 5 | Chế độ sáng tối | Ngoài thanh tabs, dropdown và lưới có bo tròn theo không? | Chỉ tabs |
| 5 | Phụ thuộc và rủi ro | Đổi kiểu tabs toàn app làm ở đâu? | Gộp vào task 5.7 (Recommended) |
| 5 | Duyệt thiết kế | Mockup 5.7 đã bo tròn tabs kèm các quy ước đã nêu đạt chưa? | Đạt cả bộ |
| 5 | Trạng thái lỗi, rỗng, tải | Các màn đang lấy, lỗi, link trùng, hết lượt, mất mạng, hỏi trước khi thay (trong mockup)? | Đạt cả bộ |
| 5 | Truy cập | Bàn phím, vùng chạm 44px, chữ 200% như 5.1? | Đạt cả bộ |
| 5 | Nội dung chữ | Chữ theo mockup? | Đạt cả bộ |
| 5 | Tài nguyên và banner | Không tải ảnh món ăn, không banner? | Đạt cả bộ |

## 4. Phân tích và gợi ý
- Phụ thuộc: feat-0044 (Công thức), feat-0045 (Segmented). Phần AI của Story 5.7 cần task sau.
- Rủi ro chính: SSRF. Xử lý ở FR-005 và tech; địa chỉ kiểm ở lúc kết nối; thông báo lỗi không lộ lý do chặn.
- Rủi ro: nội dung trang là dữ liệu không tin cậy (AD-11): chỉ phân tích thành chữ, không hiển thị HTML.
- Rủi ro giá trị: chưa biết trang thật nào có JSON-LD hoặc cho máy chủ tải; người dùng chọn thử sau.
- FR-43 sẽ hiện active dù phần tệp và AI chưa làm: ghi vào report và deferred-work.
- Bản quyền: theo quyết định tạm bỏ qua ngày 2026-11-30; xem lại trước khi mở cho người ngoài.
- Đối chiếu nhất quán: FR-001…009 đều có việc trong tasks.md; không có mục CRITICAL.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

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

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Bảng `meal_import_attempts` (id, user_id cascade, created_at; riêng tư theo AD-1), migration chỉ thêm bảng. Đếm và ghi trong một giao dịch có khóa theo người dùng.
- `src/lib/safe-fetch.ts`: `isPublicAddress` (dùng `node:net` BlockList: loopback, riêng, link-local, CGNAT, multicast, dành riêng, IPv6 tương ứng, IPv4 nhúng trong IPv6) và `fetchPublicPage` dựng trên `node:http`/`node:https`: kiểm địa chỉ ngay trong hàm phân giải tên của kết nối (chống đổi DNS), kiểm cả host là IP; tự xử lý chuyển hướng và kiểm lại từng chặng; giới hạn thời gian tổng, dung lượng; chỉ nhận HTML hoặc văn bản; yêu cầu không nén. Hằng `RECIPE_BOT_AGENT` = LifeManagerRecipeBot/1.0.
- `features/meals/logic.ts`: `robotsAllows` (nhóm của bot, không có thì `*`; luật khớp dài nhất, hỗ trợ * và $), `findRecipeJsonLd` (script ld+json, @graph, mảng; bỏ thẻ HTML và giải mã ký tự; cắt theo giới hạn của biểu mẫu và báo đã cắt), `parseIngredientLine` (số, phân số, dấu phẩy, đơn vị hay gặp, thứ tự "số đơn vị tên" và "tên: số đơn vị"; khoảng "2-3" coi là không tách được), kiểu `RecipeDraft`.
- robots.txt: đọc qua cùng hàm tải; 404 và 4xx khác 401, 403, 429 thì cho phép; 401, 403, 429, 5xx, lỗi mạng thì không lấy; kiểm cho từng host sau chuyển hướng.
- `importRecipeAction`: kiểm link, tra trùng, trừ lượt, kiểm robots, tải, đọc; trả trạng thái (đã đọc, trùng, không có dữ liệu, không tải được, bị cấm, hết lượt) và số lượt còn. Địa chỉ bị chặn trả cùng thông báo "không tải được". `getImportQuota(userId)` cho số lượt còn.
- Giao diện: `components/ui/tabs.tsx` (Tabs của shadcn trên gói radix-ui đã có), `RecipeImportPanel` mới, `RecipeSheet` và `RecipeLibrary` mở rộng. Nội dung trang chỉ hiện dưới dạng chữ trong ô nhập.
- Bo tròn: khung và mục của tabs trong `SegmentedNav`, `SegmentedField`, tabs mới và khung chờ; lưới, dropdown giữ nguyên; sửa DESIGN.md mục "Nhóm chọn một".
- Kiểm thử: Vitest cho phần thuần và cho `fetchPublicPage` với lớp truyền giả; test:db với `safe-fetch` giả (lượt, đồng thời, hai tài khoản). Trình duyệt: link sai, link trùng, địa chỉ nội bộ, example.com (không có dữ liệu). Màn biểu mẫu đã điền được kiểm bằng cách tạm thay hàm tải bằng trang mẫu trên máy dev rồi hoàn nguyên, không commit. Không tải trang công thức của bên thứ ba.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0046/](design/feat-0046/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0046/ui-ux-pro-max.md](design/feat-0046/ui-ux-pro-max.md)
- Mã duyệt: `3fd3ef58` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0046/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 3fd3ef58 — nguyên văn người dùng: «duyệt 3fd3ef58» (2026-11-30 17:14)

## 8. Phạm vi và tiêu chí chấp nhận
- Trang mẫu có JSON-LD điền đúng các trường; không có gì được lưu trước khi bấm Lưu (FR-002…004).
- Địa chỉ nội bộ, chuyển hướng và DNS trỏ vào nội bộ, cổng lạ, quá 3 chặng, quá 15 giây, quá 2 MB đều bị chặn (FR-005, SC-001).
- 20 lượt trong 24 giờ, đúng cả khi gọi đồng thời; link sai hoặc trùng không tính; không thấy lượt của người khác (FR-006, FR-007).
- Mỗi loại lỗi hiện đúng màn và nhập tay được (FR-008).
- Tabs bo tròn ở mọi nơi, lưới và dropdown không đổi (FR-009).
- Khớp mockup ở 390/768/1280 sáng và tối, 375px và chữ 200%, dùng được bằng bàn phím.

## 9. Checklist
- [x] Bảng meal_import_attempts và migration
- [x] safe-fetch chống SSRF, có Vitest
- [x] robotsAllows, findRecipeJsonLd, parseIngredientLine, có Vitest
- [x] importRecipeAction và getImportQuota; test:db lượt, đồng thời, hai tài khoản
- [x] ui/tabs, RecipeImportPanel, RecipeSheet và RecipeLibrary: tabs, điền sẵn, đánh dấu dòng, hỏi trước khi thay, các màn lỗi
- [x] Tabs bo tròn toàn app, khung chờ, DESIGN.md
- [x] Kiểm trình duyệt theo tech, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; ghi phần FR-43 còn lại vào deferred-work; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-43 (planned→active)
+ tbl:meal_import_attempts
+ fn:isPublicAddress
+ fn:fetchPublicPage
+ const:RECIPE_BOT_AGENT
+ fn:robotsAllows
+ fn:findRecipeJsonLd
+ fn:parseIngredientLine
+ type:RecipeDraft
+ fn:getImportQuota
+ act:importRecipeAction
+ cmp:RecipeImportPanel
~ cmp:RecipeSheet
~ cmp:RecipeLibrary
~ cmp:SegmentedNav
~ cmp:SegmentedField
~ const:SEGMENT_TRACK
~ fn:segmentStateClass
~ mod:meals
~ mod:meals-logic

## 11. Nhật ký task
- 2026-11-30 17:14 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 17:14 · started · ready → in-progress
- 2026-11-30 17:24 · review · in-progress → review
- 2026-11-30 17:24 · done · Thực đơn: lấy công thức từ link có JSON-LD (tải trang chống SSRF, robots.txt, 20 lượt/24 giờ, migration 0018); tabs toàn app bo tròn.

## 12. Kết quả và Report
Đã làm: bảng meal_import_attempts (migration 0018, đã áp vào database dev); src/lib/safe-fetch.ts; robotsAllows, findRecipeJsonLd, parseIngredientLine; importRecipeAction và getImportQuota; ui/tabs, RecipeImportPanel, tab "Lấy từ link" trong RecipeSheet; tabs toàn app bo tròn (lưới, dropdown giữ nguyên), khung chờ, DESIGN.md. Sửa Sheet.tsx để ô data-autofocus nhận tiêu điểm trước thanh tab.

Kiểm thử: tsc, eslint, next build đạt; vitest 243/243; test DB 121/121 (meal-import 7 test: lượt, đồng thời, hai tài khoản, robots). Playwright (Cốc Cốc): đợt dùng mã thật 18/18 (địa chỉ nội bộ, example.com tải thật, link trùng, lượt, mất mạng, bàn phím, 375px chữ 200%); đợt biểu mẫu đã điền 13/13 với hàm tải được tạm thay bằng trang mẫu, sau đó hoàn nguyên (mã băm khớp bản gốc), không commit. 0 lỗi console. Ảnh 390/768/1280 sáng và tối trong design/feat-0046/screens. Đã xóa 3 tài khoản e2e-link-* và 3 công thức do kịch bản tạo. Không tải trang công thức của bên thứ ba.

Lệch kế hoạch: không có nút Hủy ở chân sheet như mockup (dùng nút đóng như sheet 5.1); sau đợt trình duyệt có đổi bán kính khung tabs sang 1.75rem vì khung xuống dòng bị méo ở chữ 200%, chỉ chạy lại đợt mã thật, ảnh biểu mẫu đã điền chụp trước thay đổi này. Agent tự rà soát, không dùng subagent. Khi tự rà soát đã bổ sung chặn dòng dài quá 200 ký tự để tránh biểu thức chạy lâu.

Việc còn lại: FR-43 mới xong phần link có JSON-LD; phần ảnh, HTML, Markdown, văn bản và AI chưa làm. Xem deferred-work.

### Kết quả code-review
Xanh (0 phát hiện mở). Agent tự rà soát mã và ảnh: chặn dòng nguyên liệu quá dài, sửa khung tabs xuống dòng, tiêu điểm ô đầu; các điểm còn lại ghi ở deferred-work; không còn phát hiện mở.

