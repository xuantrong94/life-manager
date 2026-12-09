---
id: feat-0094
type: feat
epic: "8"
story: "8.1"
title: "Bộ phân tích câu theo luật cho ô nhập thông minh"
description: "Hàm thuần hiểu câu tiếng Việt thành bản nháp Giao dịch, Sự kiện, Việc, Bản ghi thói quen, Ghi chú; tách nhiều thao tác và báo độ chắc chắn."
status: cancelled
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 8b8cb2c9
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-49, FR-51]
phu: [AR6, AR8]
created: 2026-12-08 13:52
closed: 
closed_by: 
speckit_dir: specs/092-smart-input-rule-parser
---

# feat-0094 — Bộ phân tích câu theo luật cho ô nhập thông minh

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Hàm thuần hiểu câu tiếng Việt thành bản nháp Giao dịch, Sự kiện, Việc, Bản ghi thói quen, Ghi chú; tách nhiều thao tác và báo độ chắc chắn.

## 2. Yêu cầu thô
"tạo phiên bản 3 của dự án với ý tưởng: tạo một input có tính năng voice to text, xử lý các thao tác nhanh: nhập chi tiêu, tạo sự kiện, tạo todo,..." — phần Story 8.1: bộ phân tích câu theo luật.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Luật cần hiểu ngày giờ tới mức nào? | Mẫu thông dụng (Recommended) |
| 1 | Phạm vi và loại trừ | Câu không có dấu hiệu rõ ("gọi mẹ", "họp nhóm 3h chiều mai") xếp loại thế nào? | Có giờ → Sự kiện, không → Việc (Recommended) |
| 1 | Lỗi và ca biên | "ăn trưa 45" (không có k/nghìn) hiểu thế nào? | Không đoán (Recommended) |
| 1 | Kiểm thử | Kiểm thử bộ luật thế nào là đạt? | Bộ câu mẫu Vitest (Recommended) |
| 2 | Lỗi và ca biên | Câu gõ không dấu có cần hiểu không? | Có (Recommended) |
| 2 | Lỗi và ca biên | Khi nào "và" hoặc dấu phẩy tách câu? | Chỉ khi cả hai vế có dấu hiệu (Recommended) |
| 2 | Tái sử dụng registry | Đặt ở src/features/assistant/logic.ts, tái sử dụng parseVnd, dates.ts, search-key. Đồng ý? | Đồng ý (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Bộ luật nhận Danh mục/Ví/Thói quen và `now` làm tham số, không chạm DB. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phụ thuộc và rủi ro | Luật hiểu sai mà tưởng chắc, xử lý thế nào? | Độ chắc 2 mức + thẻ sửa được (Recommended) |

## 4. Phân tích và gợi ý
- Đây là nền của Epic 8: 8.2 dùng mức "không chắc" để gọi AI, 8.3 dựng thẻ xem trước từ kiểu kết quả. Kiểu kết quả đổi sau này sẽ kéo cả hai.
- Ngưỡng gọi AI được chốt ở đây (hai mức chắc / không chắc), nên mục chờ quyết "ngưỡng độ chắc chắn" của 8.2 không còn mở.
- Rủi ro bỏ dấu: "mai" (ngày mai) trùng tên người Mai, "tối" trùng "tôi", "năm"/"nắm". Chỉ nhận từ thời gian khi đứng đúng ngữ cảnh; câu mơ hồ thì để "không chắc". Chữ có dấu được ưu tiên khi so khớp, chỉ rơi về bỏ dấu khi câu không có dấu.
- "3h" không kèm buổi: theo giờ 24h nếu ≥ 7, giờ 1–6 hiểu là buổi chiều và đánh dấu "không chắc".
- `parseVnd` nhận chuỗi tiền đã tách, không tự tìm trong câu; chưa nhận "1tr2" nên bộ luật phải đổi thành dạng nó đọc được (1,2tr).
- AD-3, AD-4, AD-6, AD-8: tiền số nguyên VND, ngày theo múi giờ người dùng qua `lib/dates.ts`, hàm thuần có test; hàm trả mã trường còn thiếu, không trả chuỗi giao diện.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:parseVnd | Đọc số tiền trong câu | Giống: đổi chuỗi tiền thành VND. Khác: phải tìm đoạn tiền trong câu | Cần | Tái sử dụng | Không viết lại phép đổi tiền | Đồng ý (Recommended) |
| fn:toSearchKey | So khớp không dấu từ khóa và tên | Giống: bỏ dấu tiếng Việt | Cần | Tái sử dụng | Dùng chung một quy tắc bỏ dấu | Có (Recommended) |
| fn:buildQuickEventInput | Dựng dữ liệu Sự kiện từ câu | Giống: nhập nhanh. Khác: 5 loại, ngày giờ, tiền | Cần | Tạo mới | Phạm vi rộng hơn, đặt ở module mới | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Tạo module `mod:assistant` ở `src/features/assistant/`; file `logic.ts` (hàm thuần) và `logic.test.ts`. Chỉ một export công khai `parseQuickCommand` (thêm export khác thì cập nhật mục 10).
- Chữ ký gợi ý: `parseQuickCommand(text, { now, timeZone?, defaultDate, categories, wallets, habits }) → QuickDraft[]`; `defaultDate` là ngày theo FR-40 (`resolveQuickAddDate`), dùng khi câu không nêu ngày.
- `QuickDraft`: `kind` (`transaction` | `event` | `todo` | `habit` | `note`), `source` (đoạn câu gốc), trường đã hiểu theo từng loại, `missing` (mã trường bắt buộc còn thiếu), `confident` (boolean). Tên trường theo schema sẵn có: `transactionSchema` (kind, amountVnd, categoryId, accountId, date, time, note), `eventSchema`, `todoSchema`, `habitLogSchema` (habitId, value, note), `saveNoteSchema` (title, contentMd).
- Tái sử dụng: `fn:parseVnd` (`src/lib/money.ts`), `src/lib/dates.ts` (`toLocalDate`, `addDays`, `isoWeekday`, `startOfWeek`), `fn:toSearchKey` (`src/lib/search-key.ts`).
- Ngày giờ: hôm nay/qua/mai/mốt, thứ hai…chủ nhật (kèm "tuần sau"), dd/mm; giờ `15h`, `15:30`, `3h chiều`, `8h30 tối`. "Thứ X" là lần gần nhất tính từ hôm nay; riêng Giao dịch là lần gần nhất đã qua.
- Tiền: `45k`, `45 nghìn/ngàn`, `1tr2`, `1,2tr`, `2 triệu`, `45.000`, hậu tố đ. Số trần không có đơn vị và không có phân cách nghìn thì không đoán.
- Xếp loại theo thứ tự: tiền tố "ghi chú" → Ghi chú; có số tiền → Giao dịch (từ "thu", "lương", "nhận" → thu, còn lại chi); khớp tên Thói quen kèm số lượng hoặc đơn vị → Bản ghi thói quen; từ "nhắc", "việc", "todo" → Việc; có giờ → Sự kiện; còn lại → Việc.
- Câu nghi là chi tiêu có số trần ("ăn trưa 45"): trả Giao dịch thiếu `amountVnd`, `confident: false`.
- Tách nhiều thao tác tại "và", "rồi", dấu phẩy, dấu chấm phẩy, xuống dòng chỉ khi mỗi vế đều có dấu hiệu riêng (tiền, thời gian, tiền tố loại, tên Thói quen); không tách bên trong số (`1,2tr`) hay nội dung Ghi chú.
- `confident: false` khi còn từ thời gian hoặc số chưa dùng được, giờ mơ hồ, thiếu trường bắt buộc, hoặc loại chỉ suy ra từ mặc định mà câu còn dấu hiệu mâu thuẫn.
- Không truy cập DB, không gọi mạng, không chuỗi giao diện (AD-6, AD-8).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 8b8cb2c9 — nguyên văn người dùng: «duyệt 8b8cb2c9» (2026-12-08 13:52)

## 8. Phạm vi và tiêu chí chấp nhận
- Bộ câu mẫu Vitest ≥ 40 câu đạt toàn bộ, phủ 5 loại, nhiều thao tác, có và không dấu, ca biên.
- "cafe 30k và mai gọi mẹ" ra 2 kết quả; "mua rau và thịt" ra 1 Việc.
- "ăn trưa 45" ra Giao dịch thiếu số tiền, không chắc; không có kết quả nào tự đoán số tiền.
- "họp nhóm 3h chiều mai" ra Sự kiện 15:00 ngày mai theo múi giờ người dùng với `now` truyền vào.
- Chỉ khớp Danh mục, Ví, Thói quen có trong tham số truyền vào.
- Hàm thuần; câu rỗng trả mảng rỗng; không ném lỗi với đầu vào bất kỳ.

## 9. Checklist
- [ ] Viết bộ câu mẫu Vitest (≥ 40 câu) trước hoặc cùng lúc với hàm
- [ ] Nhận số tiền, tái sử dụng parseVnd, không đoán số trần
- [ ] Nhận ngày giờ tương đối qua lib/dates.ts với `now` truyền vào
- [ ] Xếp 5 loại, khớp tên Danh mục/Ví/Thói quen, có và không dấu
- [ ] Tách nhiều thao tác đúng quy tắc, đặt `missing` và `confident`
- [ ] pnpm test, tsc, lint đạt; đăng ký registry mod:assistant và fn:parseQuickCommand

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ mod:assistant
+ fn:parseQuickCommand

## 11. Nhật ký task
- 2026-12-08 13:52 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 14:23 · cancelled · Đổi luồng v3: chữ gửi Gemini phân tích và ghi thẳng, không xác nhận, bỏ bộ luật và thẻ xem trước; lập task lại. (người dùng: "Đồng ý hết"; hoàn tác 0 mục registry)

## 12. Kết quả và Report
_Chưa hoàn thành. Điền khi đóng task: đã làm gì, kiểm thử, lệch so với kế hoạch, việc còn lại._

### Kết quả code-review
_Chưa review._
