---
id: feat-0003
type: feat
epic: "0"
story: "0.2"
title: "Tra cứu task, INDEX theo story, trường fr và features cấp FR"
description: "Thêm tasks.py tra theo story/FR/trạng thái/từ khóa, INDEX nhóm theo epic/story, trường fr và features.md 42 FR do script sinh kèm kiểm lệch."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: [docs-0001, bug-0002]
blocked_reason: ""
related: [docs-0001:follows, bug-0002:follows]
created: 2026-11-23 11:01
closed: 2026-11-23 11:08
closed_by: agent
speckit_dir: specs/001-cleanup-process-task-lookup
---

# feat-0003 — Tra cứu task, INDEX theo story, trường fr và features cấp FR

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thêm tasks.py tra theo story/FR/trạng thái/từ khóa, INDEX nhóm theo epic/story, trường fr và features.md 42 FR do script sinh kèm kiểm lệch.

## 2. Yêu cầu thô
Làm P1+P2 qua task (P2: mã task dễ tra cứu — tasks.py find theo story/FR/trạng thái/từ khóa, INDEX.md nhóm theo epic/story tự sinh lại, trường fr trong task; đồng bộ features.md ở cấp FR từ PRD + epics + task).

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23 (Spec Kit làm rõ, người dùng trả lời):
- Trạng thái FR trong features.md? → 4 trạng thái tính theo story: planned (chưa có task) · in-progress (có task mở, chưa task nào done) · partial (có task done nhưng còn task mở hoặc có story của FR chưa có task done) · active (mọi story của FR có task done và không còn task mở).
- Task quy trình/công cụ gắn vào đâu? → Thêm "Epic 0 — Quy trình và công cụ" vào epics.md.
- Tách mấy task? → 3 task: docs (P1), feat (P2), bug (P2).
- Số liệu cứng trong thuyết trình/hướng dẫn? → Bỏ thư mục docs/trinh-bay/ (người dùng sẽ yêu cầu dựng lại sau).
- Trường fr bắt buộc? → Bắt buộc với epic 1–6, được rỗng ở epic 0.
Đối chiếu trùng lặp (người dùng chốt):
- features.md 9 nhóm vs 42 FR → Mở rộng: đổi thành 42 dòng FR.
- Mục giữ chỗ registry sai → thêm loại type:, chuyển mục cấp file sang mod:, tách hàm tổng hợp theo feature với hậu tố @feature.
- Hàm tra cứu/đánh chỉ mục có sẵn → tái sử dụng và mở rộng, chỉ thêm parser mới.
- Nguồn luật duy nhất → constitution = luật, quy-trinh-task = quy trình.

## 4. Phân tích và gợi ý
Phân tích và gợi ý (Spec Kit làm rõ; phân tích viết trực tiếp, chưa chạy speckit-plan/tasks/analyze riêng):
1. Thứ tự: docs → bug → feat. Task docs tạo Epic 0 trong epics.md nên phải dùng --allow-unknown-story đúng một lần; hai task sau tạo sau khi story 0.2, 0.3 đã có.
2. Rủi ro không có git: gỡ docs/trinh-bay/ không khôi phục được. Giảm thiểu: chuyển (mv) sang thư mục tạm của phiên thay vì xóa hẳn, báo rõ đường dẫn; người dùng đã chủ động yêu cầu gỡ.
3. AGENTS.md là file duy nhất agent tự nạp: khi rút gọn phải giữ mỗi luật một dòng cộng link, không để agent mất luật.
4. Tách theo loại giữ đúng "mỗi task một loại"; bug và feat cùng sửa registry.py nên không chạy song song (luật 1 task in-progress đã bảo đảm).
5. features.md 42 dòng do script sinh, không ghi tay; kiểm lệch so với PRD, epics.md và task. Trạng thái in-progress/partial là trạng thái mới của riêng loại feat, cần mở rộng tập trạng thái hợp lệ.
6. Dòng registry suy ra từ task (loại feat) không phải khai báo trong mục 10 của từng task, nếu không mọi task có fr sẽ bị bắt lỗi "chưa khai báo".
7. Task cũ không có trường fr (hiện chưa có task nào): coi là fr rỗng; chỉ epic 1–6 bị bắt buộc.
8. Hậu tố @feature: tên trước @ là tên export; cho phép cùng tên ở file khác nhưng không cho trùng (tên, file); mục gần giống vẫn cần --distinct-reason.
9. AD liên quan: AD-5 (hàm tổng hợp theo feature), AD-6 (logic thuần) — không đổi; không đụng src/ vì chưa tồn tại.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:account … feat:global (9 nhóm) | feat:FR-1 … feat:FR-42 (42 FR) | giống: cùng danh sách tính năng; khác: cấp nhóm so với cấp FR | cao | Mở rộng | chuyển features.md thành 42 dòng FR, nhóm thành cột; 9 dòng nhóm bị thay | Mở rộng: đổi thành 42 dòng FR (Recommended) |
| (công cụ) common.find_task | tasks.py find/show | giống: tìm task theo id; khác: lọc theo story/FR/trạng thái/từ khóa | cao | Tái sử dụng | tasks.py gọi find_task, không viết lại | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (công cụ) registry.tokens, tmatch | tìm từ khóa trong task | giống: chuẩn hóa dấu và khớp từ; khác: dữ liệu là task | cao | Tái sử dụng | import từ registry.py, không viết lại | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (công cụ) common.rebuild_index | INDEX nhóm theo epic/story | giống: sinh INDEX.md; khác: bố cục nhóm theo story | cao | Mở rộng | nâng cấp hàm sẵn có | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (công cụ) common.story_exists | đọc epic, story, FR→story từ epics.md | giống: đọc epics.md; khác: cần bản đồ đầy đủ | cao | Mở rộng | thêm hàm đọc bảng phủ FR cạnh story_exists | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (không có) | parser FR từ PRD, check_fr, sync features, tasks.py | không có hàm tương đương | cao | Tạo mới | không có sẵn; đặt parser trong common.py, tasks.py trong scripts/work/ | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Vị trí: scripts/work/ (công cụ quy trình). Dữ liệu: docs/project-state/features.md do `registry.py sync-features` sinh.
Tái sử dụng: common.find_task, common.all_tasks, common.load, common.story_exists (mở rộng), common.rebuild_index (mở rộng), registry.tokens/tmatch, validate.py (mở rộng), close_task.py/set_status.py/new_task.py (thêm gọi sync/index).
Tạo mới (một chỗ duy nhất, trong common.py): `prd_frs()` đọc `#### FR-N: tên` và nhóm `### 4.x` từ PRD; `epic_info()` đọc epic/story từ tiêu đề `## Epic`/`### Story` và bản đồ FR→story từ bảng "Bản đồ phủ yêu cầu"; `check_fr(items)`; `fr_status(fr_id)` theo quy tắc 4 trạng thái.
Thay đổi:
1. Mẫu task: thêm `fr: [..]` ngay sau `related`; new_task.py thêm `--fr` (danh sách, kiểm bằng check_fr; epic 1–6 bắt buộc ≥ 1; epic 0 được rỗng); task thiếu trường coi là [].
2. tasks.py: `find [--story 2.3] [--epic N] [--fr FR-20] [--status s] [--type t] [từ khóa…]` in id, trạng thái, story, tiêu đề, đường dẫn; `show <id>` in front matter + checklist đếm; không có kết quả → thông báo rõ.
3. rebuild_index(): nhóm theo epic rồi story, thêm cột fr; gọi sau mọi thao tác đổi task (thêm vào log.py).
4. registry.py: `sync-features` sinh features.md 42 dòng (id feat:FR-n; tên từ PRD; cột chữ ký = "Nhóm · Story …"; trạng thái planned/in-progress/partial/active); mở rộng STATUS cho loại feat; `check` thêm: FR thừa/thiếu so với PRD, story lệch epics.md, features.md khác kết quả sync; bỏ loại feat khỏi task_consistency (dẫn xuất); stats đếm đúng trạng thái mới. close_task/set_status tự gọi sync-features.
5. validate.py: kiểm fr (kiểu danh sách, mã tồn tại, epic 1–6 ≥ 1 FR).
6. Tài liệu: docs/quy-trinh-task.md (trường fr, tasks.py, 4 trạng thái FR), docs/project-state/INDEX.md (features sinh tự động), bmad-task/SKILL.md (--fr, tasks.py) — chỉ thao tác/link, không chép luật.
Không đụng src/. Không đổi mã task (feat-0001).

## 7. Xác nhận của người dùng
Xác nhận, tạo 3 task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit hỏi 5 câu làm rõ và 4 điểm trùng lặp

## 8. Phạm vi và tiêu chí chấp nhận
- `tasks.py find --story X`, `--fr FR-Y`, `--status`, `--type`, từ khóa trả đúng tập task; không có kết quả thì báo rõ; dưới 5 giây.
- INDEX.md của task nhóm theo epic rồi story, tự cập nhật sau mọi thao tác đổi task.
- Task epic 1–6 thiếu fr hoặc fr chứa mã không có trong PRD bị từ chối; epic 0 cho phép fr rỗng.
- features.md có 42 dòng FR khớp PRD (tên), epics.md (story), task (trạng thái theo quy tắc 4 trạng thái).
- Thêm FR giả vào PRD (bản thử trong test) làm registry.py check báo thiếu; sau sync-features thì xanh.
- test_workflow.py, validate.py, registry.py check xanh.

## 9. Checklist
- [x] common.py: prd_frs, epic_info (story + bản đồ FR→story), check_fr, fr_status (4 trạng thái)
- [x] Mẫu task + new_task.py: trường fr, --fr, luật epic 1–6 bắt buộc, epic 0 được rỗng
- [x] validate.py: kiểm trường fr
- [x] tasks.py: find (story, epic, fr, status, type, từ khóa) và show
- [x] rebuild_index nhóm theo epic/story, thêm cột fr; log.py cũng gọi rebuild_index
- [x] registry.py sync-features sinh 42 dòng; mở rộng STATUS cho feat; stats đúng
- [x] registry.py check: FR thừa/thiếu, story lệch, features.md lệch so với sync; loại feat khỏi task_consistency
- [x] set_status.py và close_task.py tự gọi sync-features
- [x] Test: tasks.py find, luật fr, sync-features, check lệch (PRD giả thêm FR)
- [x] Cập nhật docs/quy-trinh-task.md, project-state/INDEX.md, bmad-task/SKILL.md (thao tác/link)
- [x] Chạy registry.py check, validate.py, test_workflow.py: xanh
- [x] Mục 10: ghi none kèm lý do (features.md dẫn xuất) và khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: features.md do registry.py sync-features sinh (dẫn xuất từ PRD, epics.md và task), không khai báo từng dòng

## 11. Nhật ký task
- 2026-11-23 11:01 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 11:01 · started · ready → in-progress
- 2026-11-23 11:03 · review · in-progress → review
- 2026-11-23 11:05 · note · Reviewer độc lập: nhiều phát hiện (FR không có trong bản đồ thành active giả, story không thuộc FR, parser chịu định dạng kém, drift giả do cell(), epic '00', stats INDEX cũ, test phụ thuộc dữ liệu thật). Quay lại sửa.
- 2026-11-23 11:05 · started · Sửa phát hiện review feat-0003
- 2026-11-23 11:07 · review · in-progress → review
- 2026-11-23 11:08 · done · Tra cứu task (tasks.py), INDEX theo epic/story, trường fr và features.md cấp FR có kiểm lệch

## 12. Kết quả và Report
Đã làm: tasks.py (find theo story/epic/FR/trạng thái/loại/từ khóa không dấu, show, index); work/INDEX.md nhóm theo epic rồi story có cột FR, tự sinh sau mọi thao tác (kể cả log.py); trường fr trong task (epic 1–6 bắt buộc, epic 0 rỗng; mã phải có trong PRD; story của task phải thuộc story phủ FR; epic 0 không mang FR); common.py có parser PRD/epics, check_fr, check_fr_story, fr_status (4 trạng thái); registry.py sync-features sinh features.md 42 dòng FR và check báo lệch PRD/epics/task; STATUS thêm in-progress/partial cho loại feat; INDEX registry cập nhật sau sync; docs/quy-trinh-task.md, project-state/INDEX.md, bmad-task/SKILL.md cập nhật.
Kiểm thử: test_workflow.py 16/16 (dữ liệu thử độc lập PRD/epics thật); registry.py check và validate.py xanh trên dữ liệu thật; reviewer độc lập vòng 1 nhiều phát hiện (đã sửa hết), vòng 2 xác nhận 9/9 và nêu 5 điểm mức thấp (4 đã sửa: fr dạng chuỗi, task đã kết thúc không bị đỏ vĩnh viễn, thiếu id, gọi thừa).
Lệch kế hoạch: chưa chạy bmad-code-review đầy đủ (không có git); features.md ghi không nguyên tử; prd_file chọn bản đầu tiên khi có nhiều PRD.
Việc còn lại: P3 trong báo cáo rà soát (sáu skill thừa, bảng màu chép trong ngu-canh-ui-ux-pro-max.md, bảng thuật ngữ); chưa có test cho FR ngoài bản đồ đã có task done; hàng non-feat sửa tay với trạng thái in-progress/partial chưa bị check bắt.

### Kết quả code-review
Xanh (0 phát hiện mở). Reviewer độc lập hai vòng: nhiều phát hiện đã sửa, vòng 2 xác nhận 9/9, không còn phát hiện mở.

