---
id: feat-0095
type: feat
epic: "8"
story: "8.2"
title: "Phân tích câu bằng Gemini khi luật không chắc"
description: "Server Action chạy luật trước, câu không chắc mới gọi Gemini, lọc kết quả, giới hạn 50 lượt mỗi 24 giờ và rơi về luật khi AI lỗi."
status: cancelled
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: b2d8393f
blocked_by: [feat-0094]
blocked_reason: ""
related: []
fr: [FR-49]
phu: [NFR-3, AR4]
created: 2026-12-08 13:57
closed: 
closed_by: 
speckit_dir: specs/093-smart-input-ai-parse
---

# feat-0095 — Phân tích câu bằng Gemini khi luật không chắc

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Server Action chạy luật trước, câu không chắc mới gọi Gemini, lọc kết quả, giới hạn 50 lượt mỗi 24 giờ và rơi về luật khi AI lỗi.

## 2. Yêu cầu thô
"tạo phiên bản 3 của dự án với ý tưởng: tạo một input có tính năng voice to text, xử lý các thao tác nhanh: nhập chi tiêu, tạo sự kiện, tạo todo,..." — phần Story 8.2: phân tích bằng AI khi luật không chắc.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Dữ liệu và cách ly người dùng | Giới hạn lượt gọi AI của ô nhập thông minh? | 50 lượt/24h, bảng mới (Recommended) |
| 1 | Phạm vi và loại trừ | Câu nhiều thao tác chỉ một phần không chắc thì gửi gì cho Gemini? | Cả câu, một lượt (Recommended) |
| 1 | Phạm vi và loại trừ | Người dùng có cần biết câu của họ được gửi cho AI không? | Không cần |
| 1 | Kiểm thử | Kiểm thử phần AI thế nào? | Chỉ client giả |
| 2 | Lỗi và ca biên | Gemini lỗi, hết giờ, thiếu khóa hoặc hết lượt thì sao? | Trả kết quả luật + báo ngắn (Recommended) |
| 2 | Tái sử dụng registry | Tái sử dụng lớp gọi Gemini của Thực đơn thế nào? | Lớp riêng theo mẫu (Recommended) |
| 2 | Phụ thuộc và rủi ro | AI trả tên không có trong dữ liệu hoặc số tiền không có trong câu? | Bỏ trường đó (Recommended) |

## 4. Phân tích và gợi ý
- Bảng đếm lượt trái với câu "v3 không có bảng mới" vừa ghi ở PRD, kiến trúc, data-model; task này phải sửa ba tài liệu đó (người dùng đã chọn bảng mới).
- 50 lượt/24h dùng chung với chuyển giọng nói (8.4), nên một lần nói câu khó tốn 2 lượt; hàm giữ lượt phải đủ chung để 8.4 gọi lại.
- Người dùng chọn không hiện thông báo gửi AI. NFR-3 vẫn buộc chỉ gửi câu và tên Danh mục/Ví/Thói quen, không gửi tên, email.
- Người dùng chọn không kiểm bằng khóa thật: chất lượng prompt tiếng Việt chưa được chứng minh, ghi vào report khi đóng task.
- Câu người dùng là dữ liệu, không phải chỉ dẫn cho model (AD-11); kết quả kiểm bằng Zod, id chỉ lấy từ danh sách của người dùng.
- Mất mạng hoặc lỗi AI không được làm mất câu đã nhập: action luôn trả bản nháp theo luật.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| mod:meals-ai | Gọi Gemini phân tích câu | Giống: client, timeout, phân loại lỗi. Khác: prompt, schema | Cần | Tạo mới | Lớp riêng theo mẫu, không sửa Thực đơn | Lớp riêng theo mẫu (Recommended) |
| const:AI_MODEL | Model phân tích câu | Giống: cùng model mặc định. Khác: của khu vực khác | Cần | Tạo mới | Đặt tên riêng, tránh trùng export | Lớp riêng theo mẫu (Recommended) |
| tbl:meal_ai_attempts | Đếm lượt AI của ô nhập | Giống: lưu thời điểm gọi. Khác: quỹ 50 lượt riêng | Cần | Tạo mới | Không mượn bảng của Thực đơn | 50 lượt/24h, bảng mới (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `src/features/assistant/ai.ts`: lớp gọi Gemini theo mẫu `src/features/meals/ai.ts` (kiểu `AiClient` thay được khi test, JSON schema, `thinkingLevel` thấp, timeout 30 giây, không tự gọi lại, không log nội dung); model `gemini-3.5-flash-lite` trong hằng riêng (không đặt trùng tên `AI_MODEL`). Hàm công khai `parseCommandWithAi`.
- Phần thuần (prompt, JSON schema, kiểm Zod, lọc kết quả) đặt cạnh `ai.ts` trong file riêng; trả cùng kiểu `QuickDraft[]` của `parseQuickCommand` (feat-0094).
- `src/features/assistant/actions.ts`: `parseCommandAction({ text, defaultDate })` kiểm Zod (câu ≤ 500 ký tự), `requireUser()`, lấy Danh mục/Ví/Thói quen chưa lưu trữ qua `queries.ts` công khai của finance và habits (không nhận danh sách từ trình duyệt), chạy luật; mọi bản nháp chắc thì trả ngay, không gọi AI, không trừ lượt.
- Có bản nháp không chắc: gửi cả câu một lượt, chỉ kèm ngày hôm nay, múi giờ, ngày mặc định và tên Danh mục/Ví/Thói quen.
- Trả `ActionResult` với `{ drafts, source: "rules" | "ai", notice?: "missingKey" | "limit" | "blocked" | "truncated" | "badFormat" | "failed" }`; lỗi AI vẫn `ok: true` với bản nháp theo luật.
- Lọc kết quả AI: tên không khớp danh sách thì bỏ id; số tiền chỉ giữ khi câu có con số hoặc số viết bằng chữ tương ứng, nếu câu có chữ số thì phải bằng chữ số đó nhân 1, nghìn, triệu hoặc tỷ (hoặc dạng `1tr2`); không đạt thì đưa vào `missing`.
- Giới hạn 50 lượt mỗi 24 giờ mỗi người: bảng mới `assistant_ai_attempts` (`id`, `user_id`, `kind`, `created_at`), migration `drizzle-kit generate`; giữ lượt trong transaction theo mẫu ở `src/features/meals/actions.ts` (quanh `mealAiAttempts`), lượt thất bại vẫn tính, thiếu khóa thì không trừ. Phần giữ lượt viết đủ chung để Story 8.4 dùng lại. Bảng không vào tệp xuất dữ liệu.
- Không hiện thông báo gửi AI.
- Sửa tài liệu: data-model (bảng mới), ARCHITECTURE-SPINE (assistant có một bảng đếm lượt), PRD mục 6, `epics.md` (Story 8.2, gỡ mục chờ quyết đã chốt: ngưỡng độ chắc, giới hạn lượt).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt b2d8393f — nguyên văn người dùng: «duyệt b2d8393f» (2026-12-08 13:57)

## 8. Phạm vi và tiêu chí chấp nhận
- Câu mà luật hiểu chắc không gọi AI, không trừ lượt.
- Câu không chắc gọi AI đúng một lần; kết quả qua Zod; tên lạ và số tiền không có trong câu bị bỏ.
- Thiếu khóa, hết lượt, bị chặn, bị cắt, sai định dạng, lỗi mạng: trả bản nháp theo luật kèm `notice`.
- Lượt thứ 51 trong 24 giờ không gọi AI; người dùng A không ảnh hưởng và không đọc được lượt của B.
- Không ghi dữ liệu nghiệp vụ, không log câu nhập hay khóa; không gửi tên, email cho AI.
- Migration được commit; tài liệu đã sửa khớp bảng mới.

## 9. Checklist
- [ ] Bảng assistant_ai_attempts, migration, giữ lượt trong transaction
- [ ] ai.ts và phần thuần: prompt, JSON schema, Zod, lọc tên và số tiền
- [ ] parseCommandAction: Zod, requireUser, luật trước, notice khi lỗi
- [ ] Vitest với client giả cho mọi nhánh; pnpm test:db cho giới hạn lượt và cách ly hai người dùng
- [ ] Sửa data-model, ARCHITECTURE-SPINE, PRD mục 6, epics.md; validate.py đạt
- [ ] pnpm test, tsc, lint đạt; đăng ký registry

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ tbl:assistant_ai_attempts
+ act:parseCommandAction
+ fn:parseCommandWithAi
~ mod:assistant

## 11. Nhật ký task
- 2026-12-08 13:57 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 14:23 · cancelled · Đổi luồng v3: chữ gửi Gemini phân tích và ghi thẳng, không xác nhận, bỏ bộ luật và thẻ xem trước; lập task lại. (người dùng: "Đồng ý hết"; hoàn tác 0 mục registry)

## 12. Kết quả và Report
_Chưa hoàn thành. Điền khi đóng task: đã làm gì, kiểm thử, lệch so với kế hoạch, việc còn lại._

### Kết quả code-review
_Chưa review._
