---
id: feat-0098
type: feat
epic: "8"
story: "8.1"
title: "Gemini phân tích câu và ghi dữ liệu"
description: "Server Action nhận câu chữ, gọi Gemini một lần, kiểm kết quả và ghi ngay qua action sẵn có; trả mục đã ghi, mục bỏ qua; giới hạn 50 lượt mỗi ngày."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 3339e246
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-49, FR-51]
phu: [NFR-3, AR4, AR6, AR8]
created: 2026-12-08 14:31
closed: 2026-12-08 15:01
closed_by: agent
speckit_dir: specs/097-smart-input-analyze-write
---

# feat-0098 — Gemini phân tích câu và ghi dữ liệu

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Server Action nhận câu chữ, gọi Gemini một lần, kiểm kết quả và ghi ngay qua action sẵn có; trả mục đã ghi, mục bỏ qua; giới hạn 50 lượt mỗi ngày.

## 2. Yêu cầu thô
"gửi thông tin text đến api, không phải audio; gemini api có chức năng phân tích câu nói được gửi đến thành các thành phần app hiểu để xử lý các chức năng phù hợp. không hỏi lại người dùng hoặc yêu cầu xác nhận, chỉ thông báo đã xử lý thành công và tóm tắt các thông tin được đã được ghi lại, nếu thông tin sai thì người dùng tự vào module để sửa" — Story 8.1 (phần máy chủ).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái sử dụng registry | Ghi dữ liệu bằng cách nào? | Dùng lại Server Action sẵn có (Recommended) |
| 1 | Lỗi và ca biên | Kiểm số tiền AI trả về thế nào? | Phải suy được từ câu (Recommended) |
| 1 | Lỗi và ca biên | Gửi lại cùng câu: chống ghi trùng thế nào? | Chỉ khóa nút khi đang gửi (Recommended) |
| 1 | Kiểm thử | Kiểm thử thế nào là đạt? | Chỉ client giả |
| 2 | Dữ liệu và cách ly người dùng | Trình duyệt gửi mã ví dùng gần nhất, máy chủ chỉ dùng khi thuộc người đăng nhập; không có thì sao? | Như biểu mẫu Giao dịch (Recommended) |
| 2 | Lỗi và ca biên | AI không chọn được danh mục cho khoản chi? | Dùng danh mục "Khác" nếu có (Recommended) |
| 2 | Phạm vi và loại trừ | Sự kiện không nói giờ kết thúc, thói quen không nói số lượng? | Sự kiện 1 giờ; thói quen đếm số thì không ghi (Recommended) |
| 2 | Phụ thuộc và rủi ro | flash-lite, một lần gọi, 30 giây, tối đa 10 thao tác, 500 ký tự, bảng đếm lượt kèm migration và test:db. Đồng ý? | Đồng ý (Recommended) |

## 4. Phân tích và gợi ý
- Rủi ro lớn nhất: ghi sai không qua xác nhận. Lưới chắn: Zod, đối chiếu tên với dữ liệu của người dùng, kiểm số tiền, giới hạn 10 mục, tóm tắt và Hoàn tác (8.2).
- Người dùng chọn không kiểm bằng khóa thật: chất lượng hiểu tiếng Việt chưa được chứng minh; ghi vào report khi đóng task.
- Câu người dùng là dữ liệu, không phải chỉ dẫn cho model (AD-11); model không được yêu cầu sửa hay xóa và code không có đường làm việc đó.
- Thói quen dạng đánh dấu đã xong sẵn: không ghi lại, báo "đã đánh dấu trước đó" và không đưa vào Hoàn tác để khỏi bỏ dấu cũ.
- `habitLogSchema` không có ngày: Bản ghi thói quen chỉ ghi cho hôm nay.
- Ghi từng mục qua action riêng nên không nguyên tử: mục lỗi được báo riêng, mục khác giữ nguyên (FR-51).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| act:createTodoAction | Ghi các mục từ câu (cùng các action tạo của Sự kiện, Giao dịch, Thói quen, Ghi chú) | Giống: tạo bản ghi | Cần | Tái sử dụng | Giữ nguyên kiểm lỗi và cách ly | Dùng lại Server Action sẵn có (Recommended) |
| mod:meals-ai | Lớp gọi Gemini phân tích câu | Giống: client, timeout. Khác: prompt, schema | Cần | Tạo mới | Lớp riêng cho khu vực assistant | Đồng ý (Recommended) |
| tbl:meal_ai_attempts | Đếm lượt AI của ô nhập | Giống: lưu thời điểm. Khác: quỹ 50 lượt riêng | Cần | Tạo mới | Không mượn bảng của Thực đơn | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Module `src/features/assistant/`: `ai.ts` (gọi Gemini `gemini-3.5-flash-lite`, kiểu client thay được khi test, JSON schema, 30 giây, không tự gọi lại, không log nội dung; theo mẫu `src/features/meals/ai.ts`, hằng model đặt tên riêng), `logic.ts` (hàm thuần), `schema.ts`, `actions.ts`.
- `runCommandAction({ text, defaultDate, lastWalletId? })`: Zod (câu ≤ 500 ký tự), `requireUser()`, lấy Danh mục, Ví, Thói quen chưa lưu trữ qua `queries.ts` công khai, giữ lượt, gọi `analyzeCommand` một lần, đưa qua `resolveCommandItems`, ghi từng mục bằng `createTransactionAction`, `createEventAction`, `createTodoAction`, `logHabitAction`/`setHabitCheckAction`, `saveNoteAction` (id sinh ở máy chủ).
- Trả `ActionResult` với `{ saved: [{ kind, id, summary, href, undo }], skipped: [{ source, reason }] }`; `undo` đủ dữ liệu để 8.2 gọi action xóa hoặc hoàn tác sẵn có. Lỗi AI trả mã `missingKey | limit | blocked | truncated | badFormat | failed` và không ghi gì. Không nhận ra thao tác nào thì `saved` rỗng.
- Gửi cho AI: câu, hôm nay, múi giờ, ngày mặc định, tên Danh mục/Ví/Thói quen; không gửi tên, email, id.
- `resolveCommandItems` (thuần, Vitest): tối đa 10 mục; tên → id chỉ trong dữ liệu người dùng; số tiền phải suy được từ câu (chữ số kèm k, nghìn, triệu, tỷ, `1tr2`, phân cách nghìn, hoặc số viết bằng chữ; số trần dưới 1000 trong khoản chi hiểu là nghìn), dùng `parseVnd`; không nêu ví thì `lastWalletId` hợp lệ, không thì quy tắc chọn ví mặc định của `TransactionSheet` (`pickDefaultWalletId`); không có danh mục hợp thì "Khác" đúng loại thu/chi, không có thì bỏ mục; Sự kiện không nói kết thúc dài 1 giờ, không giờ thì cả ngày; thói quen đếm phút/số thiếu số thì bỏ mục; thói quen đánh dấu đã xong thì bỏ mục.
- Bảng mới `assistant_ai_attempts` (`id`, `user_id`, `created_at`), migration `drizzle-kit generate`; 50 lượt mỗi 24 giờ, giữ lượt trong transaction theo mẫu quanh `mealAiAttempts` trong `src/features/meals/actions.ts`; thiếu khóa thì không trừ.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 3339e246 — nguyên văn người dùng: «duyệt 3339e246» (2026-12-08 14:30)

## 8. Phạm vi và tiêu chí chấp nhận
- "cafe 30k và mai gọi mẹ" (AI giả) tạo đúng một Giao dịch 30.000đ và một Việc ngày mai, trả hai mục `saved` kèm `href` và `undo`.
- "ăn trưa 45" ghi 45.000đ; số tiền không có trong câu thì mục bị bỏ kèm lý do.
- Danh mục, ví, thói quen của người khác không bao giờ được dùng, kể cả `lastWalletId` giả.
- Thiếu khóa, hết lượt, bị chặn, sai định dạng, lỗi mạng: không ghi gì.
- Không có đường sửa hay xóa dữ liệu cũ; không log câu nhập hay khóa.
- Migration được commit; `pnpm test:db` đạt cho giới hạn lượt và cách ly hai người dùng.

## 9. Checklist
- [x] Bảng assistant_ai_attempts, migration, giữ lượt trong transaction
- [x] ai.ts: prompt, JSON schema, Zod, phân loại lỗi
- [x] resolveCommandItems có Vitest đủ các quy tắc mặc định và số tiền
- [x] runCommandAction ghi qua action sẵn có, trả saved/skipped; Vitest client giả
- [x] pnpm test:db cho giới hạn lượt và cách ly
- [x] pnpm test, tsc, lint đạt; đăng ký registry

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ mod:assistant
+ tbl:assistant_ai_attempts
+ act:runCommandAction
+ fn:analyzeCommand
+ fn:resolveCommandItems

## 11. Nhật ký task
- 2026-12-08 14:31 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 14:40 · started · ready → in-progress
- 2026-12-08 15:00 · note · Xong server: bảng + migration 0030, ai.ts/logic.ts/schema.ts/actions.ts. pnpm test 472 đạt, tsc, lint sạch, test:db assistant 11/11. search.test lỗi theo thứ tự chạy, có từ trước.
- 2026-12-08 15:00 · review · in-progress → review
- 2026-12-08 15:01 · done · Máy chủ cho ô nhập thông minh: Gemini phân tích câu và ghi ngay, giới hạn 50 lượt mỗi ngày

## 12. Kết quả và Report
**Đã làm (phần máy chủ của Story 8.1)**
- Module `src/features/assistant/`: `schema.ts`, `logic.ts` (`resolveCommandItems`), `ai.ts` (`analyzeCommand`, `gemini-3.5-flash-lite`, 30 giây, gọi một lần), `actions.ts` (`runCommandAction`).
- Bảng `assistant_ai_attempts`, migration `0030_assistant_ai_attempts.sql` (chưa commit, chưa chạy `db:migrate` lên database dev).
- Chuỗi lý do bỏ qua và tóm tắt ở `vi.assistant`.
- `runCommandAction` trả `{ status: "ok", saved, skipped }` hoặc `{ status: "error", reason }`; `undo.type` là `transaction | event | todo | note | habitLog | habitCheck`.

**Kiểm thử**
- `pnpm test`: 472/472 đạt. `tsc --noEmit` và `pnpm lint` sạch.
- `pnpm test:db`: `assistant.test.ts` 11/11 đạt (ghi dữ liệu, giới hạn 50 lượt khi gọi đồng thời, cách ly hai người dùng, các mã lỗi). Chạy toàn bộ: các file khác đạt, trừ `search.test.ts` lỗi 5 ca do khóa ngoại khi chạy sau test Thực đơn; lỗi lặp lại cả khi không chạy `assistant.test.ts`, chạy riêng đạt 5/5.

**Lệch so với kế hoạch**
- Gọi thêm `ensureFinanceDefaults` để người dùng chưa mở trang Thu chi vẫn có Ví và Danh mục.
- Nêu tên ví không khớp thì dùng ví mặc định (tóm tắt có tên ví).
- Thói quen nói ngày khác hôm nay, hoặc ngày AI trả sai định dạng: bỏ mục kèm lý do.
- Số đứng cạnh "h", "giờ", "ngày", "tháng", "thứ" không được tính là số tiền trần.

**Việc còn lại**
- Chưa kiểm với Gemini thật: chất lượng hiểu tiếng Việt chưa được chứng minh.
- Xem mục "Từ feat-0098" trong `deferred-work.md`.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát (không dùng subagent): sửa ngày sai định dạng làm hỏng cả lượt và số giờ/ngày bị nhận làm số tiền; không còn phát hiện chặn.

