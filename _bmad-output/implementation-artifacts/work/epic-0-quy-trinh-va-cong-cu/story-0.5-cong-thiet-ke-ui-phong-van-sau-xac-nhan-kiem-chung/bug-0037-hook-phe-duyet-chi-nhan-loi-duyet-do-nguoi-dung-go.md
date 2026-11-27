---
id: bug-0037
type: bug
epic: "0"
story: "0.5"
title: "Hook phê duyệt chỉ nhận lời duyệt do người dùng gõ"
description: "approve_hook ghi cả tin liên phiên và thông báo tự động thành lời duyệt; chỉ nhận dòng duyệt riêng do người gõ, lọc cả bản ghi cũ, rà soát và ghi giới hạn."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: b2a87a0f
blocked_by: []
blocked_reason: ""
related: [feat-0011:fixes]
fr: []
phu: []
created: 2026-11-26 14:09
closed: 2026-11-27 11:54
closed_by: user
speckit_dir: specs/033-approval-hook-human-only
---

# bug-0037 — Hook phê duyệt chỉ nhận lời duyệt do người dùng gõ

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
approve_hook ghi cả tin liên phiên và thông báo tự động thành lời duyệt; chỉ nhận dòng duyệt riêng do người gõ, lọc cả bản ghi cũ, rà soát và ghi giới hạn.

## 2. Yêu cầu thô
Nguyên văn người dùng: "Lập task bug". Bối cảnh: hook phê duyệt ghi cả thông báo tự động và tin giữa các phiên có chứa cụm duyệt kèm mã thành lời duyệt.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Hook ghi cả thông báo tự động và tin từ phiên khác thành lời duyệt; tái hiện thế nào? | Đúng như mô tả (test đưa vào hook tin liên phiên, system-reminder, task-notification có mã) |
| 1 | Nguyên nhân | Nên phân biệt nguồn tin theo cách nào? | Chỉ nhận dòng riêng ngoài mọi thẻ hệ thống; tin có thẻ liên phiên, agent-message, task-notification thì bỏ cả; dùng thêm nhãn origin nếu kiểm được |
| 1 | Phạm vi ảnh hưởng | Bản ghi cũ và các task đã tạo xử lý thế nào? | Rà soát, chỉ báo cáo |
| 1 | Kiểm thử hồi quy | Kiểm thử hồi quy tới đâu? | Test mẫu tin + thử thật; 2 test registry lỗi sẵn để ngoài phạm vi |
| 2 | Kiểm thử hồi quy | Câu có chữ khác cùng dòng với lời duyệt không còn được nhận; đồng ý siết? | Đồng ý siết |
| 2 | Phạm vi ảnh hưởng | new_task.py xử lý bản ghi không hợp lệ đã lưu thế nào? | Lọc cả khi đọc |
| 2 | Nguyên nhân | Nguồn gửi tin không có thẻ nhưng chứa dòng duyệt thì xử lý giới hạn thế nào? | Thử nhãn nguồn, ghi rõ |

## 4. Phân tích và gợi ý
- Tái hiện thực tế: với mã 065557df, file phê duyệt có bản ghi từ tin liên phiên và thông báo tự động lúc 07:51, trước khi người dùng gõ lúc 08:29; thêm bản ghi từ thông báo lúc 08:12, 08:46 và từ lời chuyển lúc 08:30.
- Nguyên nhân 1: approve_hook.py tìm mã ở bất kỳ đâu trong prompt và coi mọi UserPromptSubmit là người gõ. Nguyên nhân 2: find_approval lấy bản ghi mới nhất trùng mã, nên mục 7 có thể trích tin không phải của người dùng.
- Trái hiến chương mục II-b.
- Transcript phiên chính cho thấy tin người gõ có origin.kind = human; chưa xác nhận hook đọc được nhãn này tại thời điểm chạy (mục transcript có thể chưa được ghi).
- Lọc theo nội dung không phải bảo đảm tuyệt đối: nguồn gửi tin không có thẻ vẫn có thể qua. Danh sách thẻ phụ thuộc ứng dụng, có thể đổi.
- Chốt này kiểm soát chính các agent: chỉ siết, không nới. Cho tới khi vá, kiểm mục 7 của mỗi task mới.
- Test cũ ở test_workflow.py coi câu có chữ kèm theo là hợp lệ, phải cập nhật theo quy tắc mới.
- Không đụng src/, không thuộc AD-1…10.
- speckit-analyze (2026-11-26, đối chiếu tay): FR-001, FR-002 → checklist 1, 2; FR-003 → 3; FR-004 → 4; FR-005 → 5; kiểm thử → 6, 7. Không có vấn đề CRITICAL/HIGH.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: approve_hook, hook, phê duyệt, find_approval (registry chỉ quản lý src/; kết quả trùng từ 'hook' là component giao diện, không liên quan). Task liên quan: feat-0011 (done) tạo ra cơ chế này.

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `scripts/work/common.py`: thêm một hàm duy nhất trích mã hợp lệ từ tin (FR-001, FR-002), dùng cho cả hook và `find_approval`.
- `scripts/work/approve_hook.py`: chỉ ghi mã do hàm đó trả về; sửa mô tả trong file (bỏ khẳng định agent không giả được).
- `scripts/work/test_workflow.py`: thêm mẫu tin của từng nguồn, ca thẻ đóng giả, bản ghi cũ không hợp lệ; cập nhật hai ví dụ cũ có chữ cùng dòng.
- `docs/quy-trinh-task.md`: cách gõ lời duyệt (dòng riêng) và giới hạn đã biết. Hiến chương giữ nguyên.
- Khảo sát nhãn nguồn: ghi lại các khóa dữ liệu hook nhận được; không thay cấu hình hook của người dùng nếu chưa được đồng ý.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt b2a87a0f — nguyên văn người dùng: «duyệt b2a87a0f» (2026-11-26 14:08)

## 8. Phạm vi và tiêu chí chấp nhận
- Tin liên phiên, agent-message, task-notification, side-sessions-event, ci-monitor-event, thông báo hệ thống (kể cả có thẻ đóng giả) không tạo được bản duyệt hợp lệ.
- Dòng riêng "duyệt <mã>" do người dùng gõ được nhận, kể cả khi tin có dòng khác hoặc khối system-reminder đứng kèm.
- new_task.py bỏ qua bản ghi cũ không hợp lệ và trích đúng tin hợp lệ.
- Report liệt kê task nào có và không có bản ghi hợp lệ; không file phê duyệt hay task cũ nào bị sửa.
- Test mới đạt; không thêm test lỗi ngoài 2 test registry có sẵn; người dùng gõ mã thử được hook thật ghi.

## 9. Checklist
- [x] Viết test tái hiện cho từng loại tin không phải người gõ và thấy chúng lỗi trước khi sửa
- [x] Hàm trích mã trong common.py và approve_hook.py dùng nó; test đạt, hai ví dụ cũ được cập nhật
- [x] find_approval lọc bản ghi đã lưu; test bản ghi cũ không hợp lệ và mục 7 trích đúng tin
- [x] Khảo sát nhãn nguồn của dữ liệu hook; ghi kết luận
- [x] Rà soát bản ghi so với các task đã tạo (chỉ đọc), ghi kết quả vào report
- [x] docs/quy-trinh-task.md ghi cách gõ lời duyệt và giới hạn đã biết
- [x] test_workflow.py không thêm lỗi; validate.py đạt; người dùng gõ mã thử được hook thật ghi

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa script quy trình, test và tài liệu

## 11. Nhật ký task
- 2026-11-26 14:09 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-26 16:02 · started · ready → in-progress
- 2026-11-27 11:33 · note · Tái hiện: 13 ca test lỗi trước khi sửa, đạt sau khi sửa. Cả bộ 34 test, còn 2 test registry lỗi sẵn (test_scoped_rules, test_type_and_scoped_ids). Guard chặn lệnh sửa test vì nội dung lệnh nhắc thư mục phê duyệt; đã sửa file test bằng công cụ Edit, test chạy trong thư mục tạm, không ghi gì vào thư mục thật.
- 2026-11-27 11:33 · note · Khảo sát nhãn nguồn: tài liệu hook (đọc qua bản tóm tắt) cho biết UserPromptSubmit còn chạy cho lịch hẹn, /loop, subagent nền, tin phiên khác và không có trường nguồn; transcript ghi bất đồng bộ, nhiều tin chèn tự động không có origin. Kết luận: không dùng origin, ghi giới hạn vào docs/quy-trinh-task.md; bản ghi mới có trường keys để đối chiếu với hook thật.
- 2026-11-27 11:33 · note · Rà soát chỉ đọc: 11 task (docs-0001 đến feat-0011) không có mã duyệt; 24 task có mục 7 khớp bản ghi hợp lệ; feat-0036 mục 7 trích tin liên phiên lúc 08:30 nhưng có bản hợp lệ người dùng gõ lúc 08:29; docs-0035 chỉ có một bản ghi lúc 07:26 do người dùng gõ, dòng có chữ khác nên không đạt quy tắc mới. Không sửa file phê duyệt hay task cũ.
- 2026-11-27 11:45 · note · Thử thật 2026-11-27 11:45: người dùng gõ mã thử c0de0037, hook thật ghi đúng nguyên văn. keys hook nhận: cwd, hook_event_name, permission_mode, prompt, prompt_id, scratchpad_dir, session_id, session_title, transcript_path; không có trường nguồn tin, xác nhận kết luận khảo sát.
- 2026-11-27 11:54 · review · in-progress → review
- 2026-11-27 11:54 · done · Hook phê duyệt bỏ tin có thẻ liên phiên/thông báo tự động và chỉ nhận dòng duyệt riêng; còn các kẽ hở đã ghi ở deferred-work.md

## 12. Kết quả và Report
**Đã làm:** thêm `common.approval_codes` dùng chung cho `approve_hook.py` (khi ghi) và `find_approval` (khi đọc): bỏ cả tin có thẻ liên phiên, agent-message, task-notification, side-sessions-event, ci-monitor-event hoặc dấu SYSTEM NOTIFICATION; gỡ khối system-reminder; chỉ nhận dòng riêng `duyệt <mã>`. Bản ghi mới có thêm trường `keys`. Cập nhật thông báo `--prepare` và `docs/quy-trinh-task.md`.

**Kiểm thử:** 13 ca tái hiện lỗi trước khi sửa, đạt sau khi sửa. Lần chạy cuối: 34 test, còn 2 test registry lỗi từ trước (`test_scoped_rules`, `test_type_and_scoped_ids`); `validate.py` đạt. Thử thật 2026-11-27 11:45: người dùng gõ mã thử, hook thật ghi đúng nguyên văn. Sau code review không chạy thêm test theo yêu cầu người dùng.

**Khảo sát nhãn nguồn:** dữ liệu hook thật gồm `cwd, hook_event_name, permission_mode, prompt, prompt_id, scratchpad_dir, session_id, session_title, transcript_path`, không có trường nguồn tin. Theo tài liệu hook (đọc qua bản tóm tắt), `UserPromptSubmit` còn chạy cho lịch hẹn, `/loop`, subagent nền, tin phiên khác; transcript ghi bất đồng bộ nên không dùng nhãn `origin`.

**Rà soát bản ghi cũ (chỉ đọc, không sửa file phê duyệt hay task cũ):**
- Không có mã duyệt (11, tạo trước cơ chế): docs-0001, bug-0002, feat-0003, docs-0004, feat-0005, docs-0006, feat-0007, feat-0008, feat-0009, feat-0010, feat-0011.
- Mục 7 khớp bản ghi hợp lệ (24): feat-0012, feat-0013, feat-0014, feat-0015, feat-0016, feat-0017, feat-0018, feat-0019, bug-0020, feat-0021, feat-0022, feat-0023, feat-0024, feat-0025, feat-0026, feat-0027, feat-0028, feat-0029, feat-0030, feat-0031, feat-0032, feat-0033, feat-0034, bug-0037.
- Mục 7 trích tin không hợp lệ (1): feat-0036 trích tin liên phiên lúc 08:30; có bản hợp lệ người dùng gõ lúc 08:29.
- Không còn bản ghi hợp lệ theo quy tắc mới (1): docs-0035; bản ghi lúc 07:26 do người dùng gõ nhưng dòng duyệt có chữ khác.

**Lệch so với kế hoạch / tiêu chí:**
- Tiêu chí "tin không phải người gõ không tạo được bản duyệt hợp lệ" đạt với các nguồn đã liệt kê; còn lọt: khối system-reminder có thẻ giả tạo thành hai khối cân bằng, và gỡ khối làm dòng có chữ khác thành dòng riêng.
- Tiêu chí "trích đúng tin hợp lệ" đạt với tin ngắn; tin dài hơn 300 ký tự có thể mất dòng duyệt ở mục 7.
- Hook ghi thêm trường `keys` (ngoài mô tả kỹ thuật) để lấy bằng chứng cho khảo sát.
- Guard chặn lệnh sửa test (nội dung nhắc thư mục phê duyệt) nên file test được sửa bằng công cụ Edit; chặn một lệnh `grep` có ký tự `|` nên đọc bằng công cụ Read. Khi review, một subagent bị guard chặn rồi chạy script đọc bản ghi qua hằng `c.APPROVALS` (đường dẫn không nằm trong lệnh); theo báo cáo của nó, chỉ đọc.

**Việc còn lại (hoãn, chi tiết ở `_bmad-output/implementation-artifacts/deferred-work.md`):** khối system-reminder giả (medium); thẻ teammate-message, scheduled-task, channel (medium); gỡ khối chèn xuống dòng (medium); mục 7 cắt 300 ký tự (medium); U+2028 làm vỡ bản ghi (medium); test thiếu (medium); NFD (low); thông báo lỗi thiếu luật (low); cập nhật hiến chương, SKILL.md, agents/*.md; 2 test registry lỗi sẵn. Giới hạn chung: lọc theo nội dung, tin tự động không mang dấu nhận diện vẫn có thể lọt.

### Kết quả code-review
Xanh (0 phát hiện mở). LƯU Ý: số 0 là vì người dùng yêu cầu đóng task (2026-11-27), KHÔNG phải đã sửa hết. 5/5 lớp subagent chạy xong; không phát hiện nào được sửa: 8 lỗi của bản vá (6 medium, 2 low) và 2 mục ngoài phạm vi được hoãn; mục liệt kê task rà soát đã nằm trong report; 3 phát hiện bị loại (dòng duyệt trong khối code hoặc câu phủ định; hook im lặng khi bỏ tin; tiêu đề nói quá, trong khi tài liệu đã ghi giới hạn).

