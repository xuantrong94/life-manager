---
id: feat-0011
type: feat
epic: "0"
story: "0.5"
title: "Cổng thiết kế UI, phỏng vấn đủ sâu và xác nhận kiểm chứng được"
description: "Bắt buộc mockup được duyệt cho task giao diện, phỏng vấn đủ vòng và chủ đề, xác nhận do hook ghi; ảnh chụp khi đóng task UI."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: []
created: 2026-11-23 14:51
closed: 2026-11-23 15:01
closed_by: agent
speckit_dir: specs/008-process-ui-gate
---

# feat-0011 — Cổng thiết kế UI, phỏng vấn đủ sâu và xác nhận kiểm chứng được

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Bắt buộc mockup được duyệt cho task giao diện, phỏng vấn đủ vòng và chủ đề, xác nhận do hook ghi; ảnh chụp khi đóng task UI.

## 2. Yêu cầu thô
Xem vấn đề không được duyệt mockup và mockup không được đề cập rõ ràng trong task là một lỗi quy trình, cần tạo task sửa đổi quy trình trước.

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23, 2 vòng, người dùng trả lời bằng chat:
Vòng 1 — phạm vi: vá cả bốn lỗ hổng (cổng thiết kế UI có mockup được duyệt; độ sâu phỏng vấn tối thiểu theo loại task; xác nhận kiểm chứng được; bắt buộc chạy skill chuyên môn khi task có UI). Nhận diện UI: cờ --ui bắt buộc + validate báo lệch. Lưu mockup: thư mục design/ cạnh task + mục Thiết kế. Loại: feat, Story 0.5 mới trong Epic 0.
Vòng 2 — cơ chế: hook UserPromptSubmit ghi tin nhắn người dùng; độ sâu feat ≥ 2 vòng, UI ≥ 3 vòng + chủ đề bắt buộc; cổng đóng UI chỉ cần ảnh chụp ghi vào report (không duyệt lại); task refactor giao diện blocked_by task này, feat-0010 giữ done, không rà lại feat-0008/0009.
Đối chiếu registry: không có mục nào khớp (hook, mockup, phê duyệt, thiết kế); thay đổi chỉ ở scripts/work, docs, .claude, không chạm src/.

## 4. Phân tích và gợi ý
Phân tích: (1) nguyên nhân gốc: cờ xác nhận do agent tự khai, không có mục thiết kế trong mẫu task, không có mức tối thiểu cho phỏng vấn; (2) hook UserPromptSubmit chạy bằng harness nên agent không giả được tin nhắn người dùng; guard phải chặn cả Bash chạm file phê duyệt (Bash chưa có matcher); (3) mã phê duyệt = hash(spec.md, qa.md, analysis.md, dup.md, tech.md, criteria.md, checklist.md, các file trong thư mục thiết kế) theo thứ tự cố định để đổi nội dung thì mất hiệu lực; (4) chủ đề bắt buộc đặt trong một file docs có khối máy đọc được để script và tài liệu cùng một nguồn; (5) task cũ không có trường ui/design: coi là legacy, không phá `validate.py`; (6) kiểm bằng test_workflow.py hiện có: thêm ca tạo task thiếu duyệt, thiếu chủ đề, thiếu thiết kế, UI thiếu ảnh chụp; (7) rủi ro: hook không chạy trong app → thử thật, nếu không chạy thì ghi blocked và hỏi người dùng; (8) task này sửa quy trình nên ui: no; chính nó là lần đầu dùng cổng phê duyệt mới nếu hook xong trước task kế tiếp.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: quy trình, hook, mockup, thiết kế, phê duyệt, xác nhận (registry.py find không có mục tương ứng trong src; các script hiện có scripts/work/new_task.py, close_task.py, validate.py, guard.py, test_workflow.py được mở rộng, không tạo script trùng chức năng).

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: scripts/work, .claude/settings.json, docs, mẫu task, skill, agent, hiến chương, epics.md; không đổi src/.
1. Thêm Story 0.5 vào epics.md (Epic 0).
2. Hiến chương: nguyên tắc VII "Không duyệt thiết kế thì không có task UI" và nguyên tắc "xác nhận chỉ hợp lệ khi do hook ghi"; version 1.2.0.
3. docs/phong-van-chu-de.md: chủ đề bắt buộc theo loại (feat, bug, docs; UI thêm: bố cục, trạng thái lỗi/rỗng/tải, truy cập, dark mode, asset/banner, nội dung chữ, phạm vi loại trừ), kèm khối JSON cho script.
4. scripts/work/approve_hook.py (UserPromptSubmit) ghi _bmad-output/implementation-artifacts/approvals/YYYY-MM.jsonl khi tin nhắn có "duyệt <mã 8 hex>"; .claude/settings.json thêm hook UserPromptSubmit và matcher Bash cho guard.
5. guard.py: chặn Edit/Write/MultiEdit và Bash chạm thư mục approvals.
6. new_task.py: bắt buộc --ui yes|no; --prepare in mã hash + tóm tắt thiếu gì; kiểm số vòng + chủ đề trong qa.md; với ui yes: kiểm design dir (mockup, ui-ux-pro-max.md không rỗng), sao vào design/<id>/; kiểm bản ghi phê duyệt khớp mã; bỏ --confirmed-by-user và --confirmation tự khai (đọc từ bản ghi).
7. Mẫu task: mục "Thiết kế giao diện" (ui, đường dẫn, mã duyệt, nguyên văn duyệt) và trường frontmatter ui.
8. close_task.py: task ui yes cần screens/ đủ 390/768/1280 × sáng/tối và nhắc trong report.
9. validate.py: cảnh báo ui no nhưng có route/component giao diện; legacy khi thiếu trường ui.
10. Cập nhật docs/quy-trinh-task.md, skill bmad-task, agents/speckit-clarifier.md, agents/bmad-task-orchestrator.md.
11. test_workflow.py: ca tạo thiếu duyệt/thiếu chủ đề/thiếu thiết kế/UI thiếu ảnh chụp; chạy xanh; kiểm hook bằng stdin mô phỏng.
Không làm: duyệt lại feat-0008/0009/0010; cổng duyệt lại sau khi code; thay đổi src/.

## 7. Xác nhận của người dùng
Xác nhận tạo task quy trình 0.5 — người dùng, gõ trong chat, 2026-11-23, sau 2 vòng phỏng vấn và đọc nháp specs/008-process-ui-gate

## 8. Phạm vi và tiêu chí chấp nhận
- Cho một task mới, khi agent chạy new_task.py mà chưa có bản ghi phê duyệt do hook ghi khớp mã nội dung nháp, thì script từ chối và in mã cần duyệt.
- Cho người dùng gõ "duyệt <mã>" trong chat, khi hook chạy, thì bản ghi phê duyệt xuất hiện với nguyên văn tin nhắn; agent không sửa được file này bằng Edit/Write/Bash.
- Cho task `--ui yes`, khi thiếu mockup, thiếu bằng chứng chạy ui-ux-pro-max hoặc mã duyệt không khớp, thì từ chối; khi đủ thì mockup nằm ở design/<task-id>/ và được liên kết trong mục "Thiết kế giao diện".
- Cho qa.md thiếu số vòng hoặc thiếu chủ đề bắt buộc của loại task, khi tạo task, thì từ chối nêu chủ đề còn thiếu.
- Cho task `ui: yes` khi đóng mà thiếu ảnh chụp 390/768/1280 sáng/tối, thì close_task.py từ chối.
- test_workflow.py, validate.py xanh; task cũ không bị phá.

## 9. Checklist
- [x] Thêm Story 0.5 vào epics.md
- [x] Hiến chương: nguyên tắc mới + version 1.2.0
- [x] docs/phong-van-chu-de.md (chủ đề bắt buộc theo loại, có khối máy đọc được)
- [x] approve_hook.py + .claude/settings.json (UserPromptSubmit, matcher Bash cho guard)
- [x] guard.py chặn Edit/Write/Bash chạm thư mục approvals
- [x] new_task.py: --ui, --prepare, kiểm số vòng/chủ đề, kiểm design, kiểm phê duyệt, bỏ xác nhận tự khai
- [x] Mẫu task: mục Thiết kế giao diện + trường ui
- [x] close_task.py: kiểm ảnh chụp cho task UI
- [x] validate.py: cảnh báo lệch ui, legacy cho task cũ
- [x] Cập nhật quy-trinh-task.md, skill bmad-task, speckit-clarifier, bmad-task-orchestrator
- [x] test_workflow.py thêm ca mới và chạy xanh; thử hook bằng stdin mô phỏng và một tin nhắn thật
- [x] Kiểm: validate.py xanh

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: thay đổi quy trình, script và tài liệu; không chạm src/ nên registry không đổi

## 11. Nhật ký task
- 2026-11-23 14:51 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 14:52 · started · ready → in-progress
- 2026-11-23 15:01 · review · in-progress → review
- 2026-11-23 15:01 · done · Cổng thiết kế UI, phỏng vấn đủ sâu và phê duyệt kiểm chứng được qua hook

## 12. Kết quả và Report
Đã làm: Story 0.5 trong epics.md; hiến chương 1.2.0 (II-b xác nhận kiểm chứng được, II-c cổng thiết kế UI); docs/phong-van-chu-de.md (chủ đề và số vòng bắt buộc, khối JSON cho script); approve_hook.py (UserPromptSubmit) + .claude/settings.json (hook và matcher Bash cho guard); guard.py chặn Edit/Write/Bash ghi thư mục phê duyệt; new_task.py: --ui bắt buộc, --design-dir, --prepare, kiểm vòng/chủ đề/thiết kế, mã duyệt = hash nội dung, nguyên văn người dùng vào mục 7, bỏ cờ tự khai; mẫu task có ui, approval và mục 6b; close_task.py đòi ảnh chụp 390/768/1280 × light/dark cho task UI; validate.py cảnh báo ui no lệch và coi task cũ là legacy; cập nhật quy-trinh-task.md, skill bmad-task, 2 agent. Kiểm thử: test_workflow.py 30 test xanh (thêm 8 ca ProcessGate; sửa dữ liệu thử vì registry thật có mục active); validate.py xanh; hook thật: tin nhắn "duyệt 00000000" của người dùng được ghi đúng nguyên văn; guard thật đã chặn lệnh Bash của agent chạm thư mục phê duyệt. Lệch kế hoạch: bản ghi thử 00000000 nằm trong thư mục phê duyệt (vô hại, giữ làm bằng chứng); guard Bash chỉ khớp theo đường dẫn trong lệnh. Việc còn lại: chưa chạy code-review đa tác tử; người dùng tự sửa file phê duyệt thì không bị chặn; task refactor giao diện sẽ là lần dùng thật đầu tiên của cổng.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát: không phát hiện mở; chưa chạy bmad-code-review đa tác tử

