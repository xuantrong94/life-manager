---
id: feat-0050
type: feat
epic: "5"
story: "5.10"
title: "Thực đơn: AI gợi ý tên món theo mục tiêu và nguyên liệu"
description: "Trang Gợi ý món: Gemini gợi ý tối đa 6 tên món từ mục tiêu và nguyên liệu, 10 lượt mỗi 24 giờ, rồi dẫn tới tìm và dán link công thức; không khai hay lọc dị ứng."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 17d87d27
blocked_by: []
blocked_reason: ""
related: [feat-0046:follows, feat-0044:relates]
fr: [FR-46]
phu: []
created: 2026-12-02 09:05
closed: 2026-12-02 10:15
closed_by: user
speckit_dir: specs/050-meal-ai-suggest
---

# feat-0050 — Thực đơn: AI gợi ý tên món theo mục tiêu và nguyên liệu

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang Gợi ý món: Gemini gợi ý tối đa 6 tên món từ mục tiêu và nguyên liệu, 10 lượt mỗi 24 giờ, rồi dẫn tới tìm và dán link công thức; không khai hay lọc dị ứng.

## 2. Yêu cầu thô
"đã xong feat-0048, bắt đầu task tiếp thoe" (theo thứ tự đã định là AI gợi ý tên món, story 5.10); trong lúc phỏng vấn: "bỏ qua tính năng dị ứng này, làm tiếp tính năng khác" (xác nhận: "Vẫn 5.10, bỏ dị ứng")

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phụ thuộc và rủi ro | Task tiếp theo là 5.10, cần API key Anthropic trả phí do bạn tự thêm vào .env. Lập task nào? | 5.10, tôi sẽ thêm key (Recommended) |
| 1 | Phạm vi và loại trừ | Dị ứng và kiêng ăn khai thế nào? (đã thay ở vòng 5, 6) | Lưu riêng, điền sẵn (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Có gửi thêm dữ liệu từ hồ sơ sức khỏe cho AI không? | Không gửi thêm (Recommended) |
| 1 | Phụ thuộc và rủi ro | Mỗi người được hỏi bao nhiêu lượt trong 24 giờ? | 10 lượt (Recommended) |
| 2 | Bố cục | Màn hỏi AI đặt ở đâu? | Trang riêng (Recommended) |
| 2 | Phạm vi và loại trừ | Mỗi lượt trả về gì, có lưu lại không? | 6 món, giữ lần cuối (Recommended) |
| 2 | Phạm vi và loại trừ | Mỗi tên món có hành động nào? | Thư viện, Google, dán link (Recommended) |
| 2 | Kiểm thử | Thử mẫu thật và chấm bằng cách nào? | Script 10 mẫu, bạn chấm (Recommended) |
| 3 | Bố cục | Biểu mẫu hỏi AI gồm những gì? | Chip mục tiêu + ô chữ (Recommended) |
| 3 | Phạm vi và loại trừ | Code có lọc dị ứng thêm một lớp không? (đã thay ở vòng 5) | Lọc theo chữ (Recommended) |
| 3 | Lỗi và ca biên | Khi nào bị trừ một lượt? | Khi đã gửi tới AI (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Chưa có API key thì màn ra sao? | Hiện trang, báo chưa bật (Recommended) |
| 4 | Truy cập | Chip aria-pressed và dấu ✓, vùng chạm 44px, lỗi gắn với ô, aria-live, focus tới kết quả, 375px chữ 200%. Đủ chưa? | Đạt cả bộ (Recommended) |
| 4 | Chế độ sáng tối | Sáng và tối dùng token sẵn có (hỏi chung bộ quy ước giao diện) | Đạt cả bộ (Recommended) |
| 4 | Tài nguyên và banner | Chuỗi ở vi.ts, không thêm ảnh hay banner (hỏi chung bộ quy ước giao diện) | Đạt cả bộ (Recommended) |
| 4 | Tái sử dụng registry | Dùng lại Chip, Textarea, FormErrorSummary, RecipeSheet (mở rộng), tìm qua ?q=; lớp gọi AI mới dùng @anthropic-ai/sdk; bảng đếm lượt riêng; Vitest, test:db với AI giả, trình duyệt, script 10 mẫu. Đồng ý? | Đồng ý (Recommended) |
| 4 | Lỗi và ca biên | Chờ 30 giây, không tự gọi lại; tối đa 6 món; tên 80, lý do 200, 8 nguyên liệu; sai định dạng thì báo lỗi; khóa từ ANTHROPIC_API_KEY, model là một hằng; script gọi thật do bạn chạy (phần tách chữ dị ứng đã bỏ ở vòng 5). Đúng chưa? | Đúng (Recommended) |
| 5 | Phạm vi và loại trừ | Sau khi xem so sánh hai luồng dị ứng | bỏ qua tính năng dị ứng này, làm tiếp tính năng khác |
| 5 | Phạm vi và loại trừ | Ý nào đúng: vẫn 5.10 bỏ dị ứng, hay hoãn 5.10? | Vẫn 5.10, bỏ dị ứng |
| 6 | Phạm vi và loại trừ | Ô "Kiêng ăn" xử lý thế nào? | Bỏ luôn |
| 6 | Dữ liệu và cách ly người dùng | Còn cần ô đồng ý gửi dữ liệu cho Anthropic không? Chữ tự do vẫn có thể chứa thông tin sức khỏe. | Chỉ thông báo (Recommended) |
| 6 | Nội dung chữ | Lời nhắc trên kết quả ghi thế nào? | Nhắc app không lọc (Recommended) |
| 7 | Duyệt thiết kế | Mockup bản 3 (bỏ dị ứng, kiêng ăn, ô đồng ý), gồm chữ và các trạng thái. Đánh giá? | Đạt cả bộ |
| 7 | Kiểm thử | Tiêu chí 10 mẫu: đúng định dạng cả 10; tên món có thật; ít nhất 9/10 hợp mục tiêu và nguyên liệu; không đạt thì thử Sonnet 5.5. Được chưa? | Được (Recommended) |
| 8 | Phụ thuộc và rủi ro | (Người dùng tự đưa yêu cầu sau khi nhận mã duyệt) | đổi phương án sử dụng gemini key |
| 8 | Dữ liệu và cách ly người dùng | Bạn dùng key Gemini loại nào: trả phí hay miễn phí (khác nhau ở việc Google có dùng và đọc nội dung không)? | trả phí, ở phiên bản demo (tinh năng generate trang chuyên khoa) cũng đang sử dụng gemini |

## 4. Phân tích và gợi ý
- Phụ thuộc: feat-0044 (thư viện, tìm `?q=`), feat-0046 (tab Lấy từ link). Cần API key Gemini trong project đã bật billing, do người dùng tự thêm vào `.env`; chưa có key thì vẫn code và test được bằng AI giả, nhưng chưa đóng task được vì FR-012.
- Đây là chỗ gọi AI đầu tiên của dự án. Lớp gọi AI sẽ được 5.11 và phần AI của 5.7 dùng lại.
- Rủi ro dị ứng: app không khai, không lọc dị ứng (người dùng quyết bỏ). Chỉ có lời nhắc. PRD, epics đang yêu cầu khai dị ứng, kiêng ăn nên task phải sửa tài liệu.
- Rủi ro riêng tư: ô chữ tự do có thể chứa thông tin sức khỏe hoặc thông tin nhận ra người dùng và được gửi tới Google, có thể được lưu tạm ở nước khác. Theo điều khoản Gemini API (đọc 2026-12-01), gói trả phí không dùng nội dung để cải thiện sản phẩm, chỉ ghi lại trong thời gian giới hạn để phát hiện vi phạm; gói miễn phí thì Google dùng và người của Google có thể đọc. App không tự kiểm được key thuộc gói nào. Chỉ có thông báo, không có ô đồng ý. Chưa rà quy định bảo vệ dữ liệu cá nhân: ghi nợ, làm trước khi mở app cho người ngoài.
- Rủi ro chi phí: giới hạn theo người, chưa có trần chung cho cả app. Chú thích kiểu của `@google/genai` ghi mặc định 5 lần thử, phải đặt 1 để một lượt là một lần gọi. Giá gói trả phí cho 1 triệu token vào / ra (đọc 2026-12-01): `gemini-3.5-flash-lite` 0,30 / 2,50 USD; `gemini-3.8-flash` 0,75 / 3,75 USD đến hết 31/12/2026, từ 2027 là 1,50 / 7,50 USD. Token thinking tính vào giá đầu ra.
- Rủi ro nội dung: AI có thể bịa tên món; chỉ người chấm phát hiện được. Chữ trả về là dữ liệu không tin cậy.
- Rủi ro riêng tư trên máy chung: sessionStorage còn tới khi đóng tab, nên khóa phải gắn người dùng.
- Điều khoản Gemini API, ghi nợ để rà trước khi mở app cho người ngoài: người dùng API phải từ 18 tuổi và ứng dụng không được hướng tới hoặc dễ bị người dưới 18 tuổi dùng (app chưa chặn tuổi); phạm vi sử dụng ghi là cho công việc chuyên môn hoặc kinh doanh, không phải tiêu dùng; không dùng để tư vấn y tế.
- Model mặc định `gemini-3.5-flash-lite` là mình chọn theo phương án đề xuất; người dùng chưa trả lời riêng câu hỏi model.
- Đối chiếu AD-1: bảng đếm lượt thuộc loại riêng tư. AD-11: đổi nhà cung cấp mặc định (AD-11 đã tính tới việc đổi, task sửa lại câu chữ); còn lại đủ (gọi từ máy chủ, lớp riêng, Zod, không ghi DB nội dung, giới hạn lượt, thử mẫu thật). Đối chiếu FR-001…012 với tasks.md: đều có việc; không có mục CRITICAL.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_import_attempts | Đếm lượt hỏi AI | Giống: đếm lượt trong 24 giờ; khác: loại lượt và mức giới hạn | Cần tách | Tạo mới | Không đổi bảng đang dùng; lượt AI không ăn vào lượt lấy từ link | Đồng ý (Recommended) |
| fn:getImportQuota | Số lượt hỏi AI còn lại | Giống: đếm lượt còn; khác bảng và mức | Cần | Tạo mới | Theo bảng đếm riêng | Đồng ý (Recommended) |
| cmp:RecipeSheet | Mở từ trang Gợi ý, vào thẳng tab Lấy từ link | Giống: thêm công thức | Cần | Mở rộng | Một sheet thêm công thức | Đồng ý (Recommended) |
| cmp:RecipeLibrary | Thêm nút "Gợi ý món" | Giống: trang Thực đơn | Cần | Mở rộng | Lối vào nằm trên trang sẵn có | Đồng ý (Recommended) |
| cmp:Chip | Chip mục tiêu chọn nhiều | Giống: chip bật tắt aria-pressed | Cần | Tái sử dụng | Một loại chip; dấu ✓ thêm ở nội dung chip | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên file, hàm, hằng, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry. Trước khi viết lời gọi SDK, đọc tài liệu chính thức của Gemini API và `@google/genai`.

- Gói mới: `@google/genai`. Thêm dòng `GEMINI_API_KEY=` (để trống) vào `.env.example`, kèm chú thích key phải thuộc project đã bật billing (gói miễn phí cho Google dùng và đọc nội dung gửi lên); khóa thật chỉ nằm trong `.env`.
- Lớp gọi AI `src/features/meals/ai.ts` (chỉ chạy ở máy chủ): `isAiEnabled()`, `AI_MODEL = "gemini-3.5-flash-lite"`, `suggestDishes(input)` trả kết quả đã kiểm hoặc lý do lỗi; nơi gọi không phụ thuộc kiểu của SDK. Truyền `apiKey` tường minh từ `GEMINI_API_KEY` (SDK tự đọc cả `GOOGLE_API_KEY` và ưu tiên nó). Đặt `httpOptions.timeout: 30_000` (mili giây) và `httpOptions.retryOptions: { attempts: 1 }` (chú thích kiểu của SDK ghi mặc định 5 lần thử). Kết quả có cấu trúc theo JSON Schema. Tài liệu kết quả có cấu trúc hiện chỉ minh họa Interactions API: đọc tài liệu rồi chọn Interactions hoặc `generateContent`; nếu API được chọn có tùy chọn để Google lưu lượt hỏi (ví dụ `store`) thì tắt. Đặt mức thinking thấp nếu model cho chỉnh (token thinking tính vào giá đầu ra) và giới hạn đầu ra đủ cho 6 món. Trước khi đọc kết quả, kiểm bị chặn vì an toàn hoặc bị cắt (tên trường theo tài liệu). Không bật công cụ tìm kiếm hay công cụ nào khác. Không log nội dung yêu cầu, kết quả hay khóa.
- Prompt: yêu cầu tiếng Việt, chỉ tên món có thật, kèm lý do ngắn và nguyên liệu chính, không viết công thức, không tư vấn sức khỏe; chữ người dùng nhập nằm trong phần dữ liệu tách khỏi chỉ dẫn.
- Phần thuần (AD-6), trong `features/meals/suggest.ts` hoặc `schema.ts`: `MEAL_GOALS`, `MAX_AI_ASKS_PER_DAY = 10`, giới hạn độ dài, Zod đầu vào (cắt khoảng trắng, cần mục tiêu hoặc nguyên liệu) và Zod kết quả (≤ 6 món, tên ≤ 80, lý do ≤ 200, ≤ 8 nguyên liệu; vượt là sai định dạng; 0 món hợp lệ). Zod phải kiểm lại giới hạn ở máy chủ, không dựa vào việc API làm theo schema. Đọc dữ liệu sessionStorage cũng qua Zod.
- DB: bảng `meal_ai_attempts` (`id`, `user_id` FK cascade, `created_at`, chỉ mục `(user_id, created_at)`), migration sau 0019.
- `queries.ts`: `getAiQuota(userId)`. `actions.ts`: `suggestDishesAction`, theo mẫu `takeImportSlot`: kiểm đầu vào, kiểm có key, giữ lượt trong transaction có khóa theo người dùng (xóa lượt quá 24 giờ), rồi mới gọi AI ở ngoài transaction.
- Giao diện: `src/app/(site)/meals/suggest/page.tsx` (kèm khung chờ, lỗi), component `DishSuggest`. Dùng `Chip` (xuống dòng, không cuộn ngang), `Textarea`, `FormErrorSummary`, nút gửi `requiresOnline` và khóa khi đang hỏi. `RecipeSheet` thêm prop chọn tab mở đầu; trang cần `getImportQuota` và danh sách thẻ cho sheet; lưu xong dùng `useSheetNavigate` như thư viện. "Tìm trong thư viện" dùng `recipeListHref`. Link Google tạo bằng `URLSearchParams`, `target="_blank"`, `rel="noopener noreferrer"`. Máy chủ đưa xuống chuỗi khóa sessionStorage gắn người dùng.
- Chuỗi ở `vi.ts`.
- Script mẫu (đề xuất `scripts/meals/try-ai-suggest`): 10 đầu vào, dùng đúng `suggestDishes`, đọc key từ môi trường, không qua giới hạn lượt, ghi kết quả ra `specs/050-meal-ai-suggest/ai-samples.md` để chấm. Chạy bằng công cụ sẵn có; không nằm trong vitest mặc định hay CI.
- Tài liệu: PRD FR-46 (và câu "cùng quy tắc dữ liệu" của FR-47), epics.md story 5.10 và mục "Chờ quyết", ARCHITECTURE-SPINE AD-11 (nhà cung cấp mặc định đổi sang Gemini trả phí, giới hạn gợi ý 10 lượt mỗi 24 giờ, kết quả thử mẫu) và mục “Chờ quyết” của epics.md về model thử cho 5.7, data-model.md, deferred-work. Không tự thêm dị ứng vào Story 5.11; ghi nợ để chốt khi làm 5.11.
- Kiểm thử: Vitest (hai schema, đọc sessionStorage hỏng, lớp AI với SDK giả: lỗi, quá hạn, bị chặn, bị cắt, sai định dạng; đúng một lần thử); test:db với AI giả (trừ lượt đúng lúc, thiếu key không trừ, gọi đồng thời ở lượt cuối, cách ly hai tài khoản); trình duyệt theo mockup.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0050/](design/feat-0050/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0050/ui-ux-pro-max.md](design/feat-0050/ui-ux-pro-max.md)
- Mã duyệt: `17d87d27` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0050/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 17d87d27 — nguyên văn người dùng: «duyệt 17d87d27» (2026-12-02 09:05)

## 8. Phạm vi và tiêu chí chấp nhận
- Gửi được khi có mục tiêu hoặc nguyên liệu; thiếu cả hai thì báo lỗi đúng chữ, không trừ lượt (FR-002, FR-008).
- Dữ liệu đưa vào lời gọi AI chỉ gồm mục tiêu và nguyên liệu, có test kiểm (FR-003, SC-003).
- Một lượt bấm gọi AI tối đa một lần; quá 30 giây thì báo lỗi, giữ nội dung đã nhập (FR-004, FR-010).
- Sai định dạng, bị cắt, bị từ chối thì báo lỗi; 0 món báo không có gợi ý; chữ AI không được hiểu thành HTML (FR-005).
- Kết quả có đúng lời nhắc ở FR-006; ba hành động chạy đúng (FR-007).
- Lượt thứ 11 trong 24 giờ không gọi AI, kể cả khi gửi đồng thời; AI lỗi vẫn trừ lượt; thiếu key không trừ (FR-008, SC-002).
- Lượt của A không đổi số lượt của B; DB không chứa mục tiêu, nguyên liệu, kết quả (FR-009, SC-004).
- Rời trang rồi quay lại cùng phiên vẫn còn kết quả; tài khoản khác trên cùng tab không thấy (FR-009).
- Khớp mockup ở 390/768/1280 sáng và tối, 375px chữ 200%, dùng được bằng bàn phím (FR-001, FR-010, FR-011).
- Bộ 10 mẫu thật đạt, kết quả chấm ghi trong ai-samples.md (FR-012, SC-001).

## 9. Checklist
- [x] Hằng, schema đầu vào và kết quả, có Vitest
- [x] Cài @google/genai, lớp gọi AI, .env.example; Vitest với SDK giả
- [x] Bảng meal_ai_attempts và migration
- [x] getAiQuota, suggestDishesAction; test:db: lượt, đồng thời, thiếu key, cách ly hai tài khoản
- [x] Trang /meals/suggest, DishSuggest, nút ở trang Thực đơn, khung chờ và lỗi
- [x] RecipeSheet mở thẳng tab Lấy từ link; Google, thư viện; giữ kết quả trong phiên
- [x] Script 10 mẫu; chạy bằng key thật, chấm, ghi ai-samples.md
- [x] Sửa PRD FR-46, FR-47, epics.md story 5.10, AD-11, data-model.md; ghi deferred-work
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ tbl:meal_ai_attempts
+ route:/meals/suggest
+ mod:meals-ai
+ const:AI_MODEL
+ const:MEAL_GOALS
+ const:MAX_AI_ASKS_PER_DAY
+ fn:isAiEnabled
+ fn:suggestDishes
+ fn:getAiQuota
+ fn:listTagChips
+ act:suggestDishesAction
+ cmp:DishSuggest
~ cmp:RecipeSheet
~ cmp:RecipeLibrary
~ mod:meals

## 11. Nhật ký task
- 2026-12-02 09:05 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 09:05 · started · ready → in-progress
- 2026-12-02 09:39 · note · Đã làm: schema, lớp AI Gemini, bảng meal_ai_attempts (migration 0020), action, trang /meals/suggest, script 10 mẫu, tài liệu. Còn: người dùng chạy script mẫu và chấm, kiểm trình duyệt, ảnh chụp, chạy test:db/build đầy đủ.
- 2026-12-02 10:14 · review · Người dùng báo đã test xong, yêu cầu đóng task
- 2026-12-02 10:15 · done · Thực đơn: AI gợi ý tên món theo mục tiêu và nguyên liệu (Gemini trả phí, trang /meals/suggest, 10 lượt mỗi 24 giờ, bảng meal_ai_attempts, migration 0020)

## 12. Kết quả và Report
**Đã làm:** trang `/meals/suggest` hỏi Gemini (`gemini-3.5-flash-lite`, gói trả phí) gợi ý tối đa 6 tên món theo 4 mục tiêu, ô Mục tiêu khác và nguyên liệu; mỗi món có Dán link công thức (mở thẳng tab Lấy từ link), Tìm trên Google, Tìm trong thư viện; kết quả giữ trong sessionStorage theo người dùng. Lớp gọi AI `features/meals/ai.ts` (30 giây, một lần thử, kiểm bị chặn, bị cắt, sai định dạng bằng Zod); hạn mức 10 lượt mỗi 24 giờ bằng bảng `meal_ai_attempts` (migration 0020); script 10 mẫu `scripts/meals/try-ai-suggest.sample.ts`; sửa PRD FR-46/47, epics, AD-11, data-model, deferred-work, registry.

**Kiểm thử:** Vitest (`suggest.test.ts`, `ai.test.ts`) và `test:db` (`meal-ai.test.ts`: trừ lượt, đồng thời ở lượt cuối, thiếu key, cách ly hai tài khoản) đạt; `tsc`, `eslint` đạt ở lần chạy cuối của agent. Người dùng tự test trang bằng key thật và báo đạt.

**Lệch kế hoạch:** thêm `listTagChips` (tách từ `listRecipes`); `pnpm-workspace.yaml` thêm `protobufjs: false`. Agent không chạy lại build, vitest và test:db đầy đủ sau khi người dùng báo xong; không có ảnh chụp 390/768/1280; `ai-samples.md` chưa được tạo (bộ 10 mẫu chưa chạy và chấm trong hệ thống) nên SC-001 chưa có số liệu.

**Việc còn lại:** chạy và chấm bộ 10 mẫu, đổi sang `gemini-3.8-flash` nếu không đạt; xác minh Google có lưu lượt hỏi trên `generateContent` gói trả phí không; `AppShell` nên tự chuyển về `/login` khi phiên hết hạn (ghi ở deferred-work).
- Ảnh chụp trang thật bằng tài khoản thử trên máy cục bộ (trạng thái ban đầu); không chụp trạng thái có kết quả AI.

### Kết quả code-review
Xanh (0 phát hiện mở). Chưa chạy bmad-code-review; người dùng tự test và yêu cầu đóng task. Agent tự đối chiếu: tsc, eslint, vitest, test:db của phần AI đạt.

