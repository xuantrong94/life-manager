---
id: bug-0102
type: bug
epic: "8"
story: "8.1"
title: "Ghi log rõ nguyên nhân khi lời gọi AI lỗi"
description: "Lỗi AI và database bị nuốt im lặng; ghi log server theo mức dev/production cho ô nhập thông minh và AI Thực đơn, không lộ khóa hay câu nhập."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: d4d58d57
blocked_by: []
blocked_reason: ""
related: [feat-0098:fixes]
fr: [FR-49]
phu: [NFR-3]
created: 2026-12-08 20:49
closed: 2026-12-09 10:11
closed_by: agent
speckit_dir: specs/101-ai-error-logging
---

# bug-0102 — Ghi log rõ nguyên nhân khi lời gọi AI lỗi

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Lỗi AI và database bị nuốt im lặng; ghi log server theo mức dev/production cho ô nhập thông minh và AI Thực đơn, không lộ khóa hay câu nhập.

## 2. Yêu cầu thô
tôi đã migrate nhưng gặp lỗi như vậy, sửa tại code để nhận rõ log, đây là nhiệm vụ của task mới

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Sau khi migrate, gửi "hôm nay cafe 30k" vẫn hiện "không kết nối được trợ lý"? | Đúng, y như cũ |
| 1 | Phạm vi ảnh hưởng | Log trên server ghi tới mức nào? | phân biệt dev mode và prod mode |
| 1 | Phạm vi ảnh hưởng | Phần gợi ý món ăn cũng nuốt lỗi; sửa tới đâu? | Cả món ăn |
| 1 | Phạm vi ảnh hưởng | Có đổi câu thông báo trên màn hình không? | Chỉ sửa log (Recommended) |
| 2 | Phạm vi ảnh hưởng | Chi tiết ở dev gồm những gì? | Lỗi + câu AI trả (Recommended) |
| 2 | Nguyên nhân | Nguyên nhân hiện tại chưa biết; task xong khi nào? | Log chỉ ra lỗi (Recommended) |
| 2 | Kiểm thử hồi quy | Kiểm thử thế nào là đủ? | Unit + DB test (Recommended) |

## 4. Phân tích và gợi ý
- Gốc của việc không chẩn đoán được: `catch` không tham số ở `src/features/assistant/ai.ts`, `assistant/actions.ts`, `src/features/meals/ai.ts` và hai action AI của Thực đơn nuốt lỗi, không ghi gì.
- Đã biết: lỗi lần đầu là thiếu bảng `assistant_ai_attempts` (đã migrate). Sau migrate có một lượt được ghi lúc 20:18 ngày 2026-12-08, nên lỗi còn lại nằm sau bước giữ lượt; nguyên nhân chưa biết.
- Gọi thử Gemini bằng khóa thật ngoài app trả đúng, nên chưa kết luận được là do AI.
- Lỗi của Drizzle mang câu SQL và `params` trong thông điệp, có thể chứa câu nhập: phải cắt phần `params` và lấy mã lỗi từ `cause`.
- Câu AI trả lặp lại đoạn câu người dùng (`source`, `title`, `content`): che các trường này trước khi ghi. Trả lời không phải JSON thì không che được theo trường, có thể còn đoạn câu; chỉ ghi ở dev.
- NFR-3 (không ghi log câu nhập) và quy ước "console có cấu trúc, không log dữ liệu cá nhân" giữ nguyên. Production chỉ ghi mã, không ghi thông điệp.
- `next build && next start` đặt `NODE_ENV=production`; mọi môi trường khác coi là dev.
- Task gắn Story 8.1 (FR-49); phần Thực đơn (FR-46, FR-47) nằm cùng task theo yêu cầu "Cả món ăn", không đổi hành vi của hai FR đó.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: logger, console, ghi log, log, ai-log, error, lỗi (registry chỉ có mục log thói quen và component hiển thị lỗi)

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Hàm chung `src/lib/ai-log.ts`: `logAiFailure(entry, env = process.env)` ghi một dòng `console.error` có cấu trúc, tiền tố `[ai]`; không bao giờ ném.
- Mọi môi trường: `scope` (`assistant.analyze`, `assistant.run`, `assistant.write`, `meals.suggest`, `meals.plan`), `step`, `kind`, tên lỗi, mã (`status` HTTP hoặc `code` của database, lấy cả từ `cause`), `finishReason`/`blockReason`, thời gian chạy (ms).
- Chỉ khi `NODE_ENV !== "production"`: thông điệp lỗi và `cause`, stack, câu AI trả (cắt 2000 ký tự).
- Che trước khi ghi: `GEMINI_API_KEY`, chuỗi câu nhập (người gọi truyền vào), phần `params:` của lỗi database, giá trị `source`/`title`/`content` trong JSON câu AI trả.
- Gắn ở mọi nhánh lỗi: `blocked`, `truncated`, `badFormat`, `failed` trong hai file `ai.ts`; `catch` ngoài và `catch` từng mục của `runCommandAction`; `catch` của `suggestDishesAction` và `draftPlanAction`. `missingKey` và hết lượt không phải lỗi, không ghi.
- Không đổi kiểu trả về, chữ giao diện, schema hay luồng ghi.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt d4d58d57 — nguyên văn người dùng: «duyệt d4d58d57» (2026-12-08 20:49)

## 8. Phạm vi và tiêu chí chấp nhận
- Mỗi nhánh lỗi AI của ô nhập và Thực đơn ghi đúng một dòng log nêu nơi lỗi, loại và mã lỗi.
- Lỗi database (ví dụ thiếu bảng) hiện được mã (`42P01`) trong log, kể cả ở production.
- Production không ghi thông điệp lỗi, stack hay câu AI trả.
- Khóa API và câu nhập không xuất hiện trong log ở cả hai chế độ (trừ giới hạn đã nêu với trả lời không phải JSON ở dev).
- Giao diện và kết quả trả về không đổi.
- Log chỉ ra được nguyên nhân lỗi còn lại khi gửi lại "hôm nay cafe 30k"; sửa nguyên nhân đó thuộc task khác.

## 9. Checklist
- [x] logAiFailure trong src/lib/ai-log.ts, Vitest cho mức dev/production và việc che dữ liệu
- [x] Gắn log vào assistant/ai.ts và assistant/actions.ts, Vitest nhánh lỗi
- [x] Gắn log vào meals/ai.ts và hai action AI, Vitest nhánh lỗi
- [x] pnpm test:db cho lỗi trong runCommandAction
- [x] pnpm test, tsc, lint đạt; đăng ký registry
- [x] Gửi lại câu mẫu ở dev, ghi nguyên nhân đọc được vào report

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:logAiFailure Ghi một dòng log server khi lời gọi AI hoặc luồng quanh nó lỗi

## 11. Nhật ký task
- 2026-12-08 20:49 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 20:50 · started · ready → in-progress
- 2026-12-08 20:52 · note · Code và test xong (510 unit, 21 test DB trên Postgres Docker, tsc, lint). Chờ người dùng gửi lại câu mẫu để đọc nguyên nhân từ log rồi mới đóng.
- 2026-12-09 10:10 · review · in-progress → review
- 2026-12-09 10:11 · done · Ghi log rõ nguyên nhân khi lời gọi AI lỗi (ô nhập thông minh, AI Thực đơn)

## 12. Kết quả và Report
## Đã làm
- `src/lib/ai-log.ts`: `logAiFailure` ghi một dòng `[ai]`; production chỉ mã, dev thêm thông điệp, stack, câu AI trả; che khóa, câu nhập, `params` của database, các trường lặp lời người dùng.
- Gắn vào mọi nhánh lỗi của ô nhập thông minh và hai tính năng AI của Thực đơn. Giao diện và kết quả trả về không đổi.

## Kiểm chứng
- `pnpm test` 510/510; `tsc --noEmit` và `pnpm lint` sạch; test database (assistant, meal-ai, meal-ai-plan) 21/21 trên Postgres Docker, gồm ca thiếu bảng cho mã 42P01 ở chế độ production.
- Người dùng gửi lại ngày 2026-12-09 và ghi thành công; hai lượt gửi được ghi nhận, log không có dòng `[ai]`.

## Còn lại
- Nguyên nhân của lần lỗi lúc 20:18 ngày 2026-12-08 (sau migrate) không xác định được: lúc đó chưa có log và lỗi không lặp lại.
- Chưa thấy dòng `[ai]` nào từ một lỗi thật ngoài test.
- Log dev có thể còn đoạn câu nhập khi AI trả dữ liệu không phải JSON.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff: không đổi kiểu trả về hay giao diện; log không ném lỗi; che dữ liệu có test

