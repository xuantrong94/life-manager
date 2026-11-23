---
id: docs-0001
type: docs
epic: "0"
story: "0.1"
title: "Nguồn luật duy nhất, sửa mục lục, gỡ số liệu cứng"
description: "Rút gọn các bản chép luật thành link tới nguồn duy nhất, sửa docs/index.md, gỡ docs/trinh-bay/ và thêm Epic 0 vào epics.md."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: []
blocked_reason: ""
related: []
created: 2026-11-23 10:53
closed: 2026-11-23 10:55
closed_by: agent
speckit_dir: specs/001-cleanup-process-task-lookup
---

# docs-0001 — Nguồn luật duy nhất, sửa mục lục, gỡ số liệu cứng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Rút gọn các bản chép luật thành link tới nguồn duy nhất, sửa docs/index.md, gỡ docs/trinh-bay/ và thêm Epic 0 vào epics.md.

## 2. Yêu cầu thô
Làm P1+P2 qua task (P1: một nguồn duy nhất cho luật quy trình, sửa docs/index.md cũ, bỏ số liệu cứng khỏi pptx và hướng dẫn). Phần task này: P1 và thêm Epic 0 để các task quy trình có story.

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

Không có: thuyết trình, luật quy trình, nguồn duy nhất, mục lục (registry không phủ tài liệu quy trình; trùng lặp cấp tài liệu đã được hỏi và chốt: constitution = luật, quy-trinh-task = quy trình, agents/* = vai trò; người dùng chọn "constitution=luật, quy-trinh-task=quy trình" ngày 2026-11-23).

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: chỉ tài liệu, không đổi mã nguồn và không đổi registry.
Nguồn duy nhất (quyết định đã chốt): 
- Luật cứng và nguyên tắc → `.specify/memory/constitution.md` (giữ nguyên nội dung gốc).
- Quy trình pha A–E, bảng trạng thái, lệnh → `docs/quy-trinh-task.md`.
- Vai trò agent → `agents/*.md`.
Việc cần làm (không tạo hàm/hằng/route mới; vị trí file theo locations.md không liên quan):
1. `AGENTS.md`: mỗi luật cứng còn một dòng + link tới constitution và quy-trinh-task; bảng agent giữ (một dòng mỗi agent + link).
2. `.claude/skills/bmad-task/SKILL.md`: bỏ đoạn "Luật cứng" chép lại và mọi bảng/điều kiện chép lại; thay bằng link; giữ thao tác lệnh theo pha.
3. `agents/bmad-build.md`, `agents/persona-amelia-dev.md`, `agents/bmad-task-orchestrator.md`, `agents/speckit-clarifier.md`: thay câu luật chép lại bằng link tới constitution/quy-trinh-task.
4. `docs/spec-kit.md`: chỉ ghi cài đặt và link tới `agents/speckit-clarifier.md`.
5. `docs/project-state/INDEX.md`: phần Quy tắc chỉ nêu cách dùng registry và link constitution mục VI.
6. `docs/index.md`: bỏ số đếm (skill, epic, story) hoặc ghi "do tài liệu gốc quyết định"; cập nhật cây thư mục (thêm scripts/, agents/, specs/, .specify/, docs/project-state/); bỏ dòng trỏ docs/trinh-bay.
7. `epics.md`: thêm "Epic 0 — Quy trình và công cụ" với Story 0.1 (nguồn luật duy nhất và gỡ số liệu cứng), 0.2 (tra cứu task và đồng bộ FR), 0.3 (mục giữ chỗ registry hợp lệ); không thêm vào bảng phủ FR (không FR nào).
8. Gỡ `docs/trinh-bay/`: chuyển sang thư mục tạm của phiên (không xóa hẳn), báo đường dẫn.
9. Task này tạo bằng --allow-unknown-story vì chính nó thêm Epic 0.

## 7. Xác nhận của người dùng
Xác nhận, tạo 3 task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit hỏi 5 câu làm rõ và 4 điểm trùng lặp

## 8. Phạm vi và tiêu chí chấp nhận
- Mỗi luật trong 3 luật cứng có phát biểu đầy đủ ở đúng một file (constitution); file khác chỉ có link hoặc tóm tắt một dòng kèm link.
- docs/index.md khớp thư mục thật; không còn số đếm do viết tay; không còn liên kết tới docs/trinh-bay/.
- docs/trinh-bay/ không còn trong dự án; mọi liên kết trong docs/, agents/, AGENTS.md vẫn hợp lệ.
- epics.md có Epic 0 với Story 0.1, 0.2, 0.3; bảng phủ FR không đổi.
- AGENTS.md vẫn đủ để một agent mới biết 3 luật cứng và nơi đọc tiếp.
- validate.py và test_workflow.py xanh.

## 9. Checklist
- [x] Thêm Epic 0 (Story 0.1, 0.2, 0.3) vào epics.md
- [x] Rút gọn AGENTS.md: mỗi luật một dòng + link, giữ bảng agent
- [x] Rút gọn bmad-task/SKILL.md: bỏ bản chép luật/bảng, giữ thao tác lệnh
- [x] Thay câu luật chép lại trong agents/*.md bằng link
- [x] Rút gọn docs/spec-kit.md và phần Quy tắc của docs/project-state/INDEX.md
- [x] Cập nhật docs/index.md: cây thư mục, bỏ số đếm, bỏ dòng thuyết trình
- [x] Chuyển docs/trinh-bay/ sang thư mục tạm của phiên và ghi đường dẫn vào report
- [x] Quét tìm phát biểu đầy đủ của 3 luật: còn đúng một nguồn
- [x] Kiểm tra mọi liên kết trong docs/, agents/, AGENTS.md
- [x] Chạy validate.py và test_workflow.py

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa tài liệu và epics.md, không đổi mã nguồn hay mục registry

## 11. Nhật ký task
- 2026-11-23 10:53 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 10:53 · started · ready → in-progress
- 2026-11-23 10:55 · note · Reviewer độc lập: 0 phát hiện mở sau khi sửa 2 điểm (hai luật trạng thái đưa vào constitution v1.1.1; bỏ số đếm skill speckit trong spec-kit.md).
- 2026-11-23 10:55 · review · in-progress → review
- 2026-11-23 10:55 · done · Nguồn luật duy nhất (constitution), sửa mục lục, gỡ thư mục thuyết trình, thêm Epic 0

## 12. Kết quả và Report
Đã làm: thêm Epic 0 (Story 0.1–0.3) vào epics.md; rút gọn AGENTS.md, bmad-task/SKILL.md, agents/*, docs/spec-kit.md, project-state/INDEX.md thành tóm tắt kèm link; quy-trinh-task.md trỏ luật về constitution; bổ sung hai luật trạng thái vào constitution (v1.1.1); sửa docs/index.md (cây thư mục, bỏ số đếm, bỏ dòng trùng); chuyển docs/trinh-bay/ sang thư mục tạm (bản sao: /private/tmp/claude-501/-Users-trong--claude-spares-spare-rOIBH6/5e33718c-c5ee-4c71-b125-c35285330a5b/scratchpad/trinh-bay-backup, có thể bị dọn).
Kiểm thử: không còn link hỏng; validate.py và test_workflow.py (8/8) xanh; grep không còn phát biểu đầy đủ của các luật ngoài constitution; reviewer độc lập rà 5 hạng mục, 2 phát hiện đã sửa.
Lệch kế hoạch: phân tích viết trực tiếp, chưa chạy speckit-plan/tasks/analyze riêng; rà soát bằng một reviewer độc lập thay cho bmad-code-review (dự án chưa có git nên không có diff).
Việc còn lại: task bug (Story 0.3) và feat (Story 0.2); docs/index.md chưa nhắc Epic 0 (không sai).

### Kết quả code-review
Xanh (0 phát hiện mở). Reviewer độc lập rà 5 hạng mục; 2 phát hiện đã sửa, không còn phát hiện mở.

