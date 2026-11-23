---
id: docs-0004
type: docs
epic: "0"
story: "0.4"
title: "Chuyển skill thừa, link bảng màu, thêm thuật ngữ"
description: "Chuyển 7 skill thừa sang .claude/skills-disabled/, thay bảng màu bằng link DESIGN.md, thêm mục Thuật ngữ và Story 0.4 vào epics.md."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: [feat-0003]
blocked_reason: ""
related: [feat-0003:follows]
fr: []
created: 2026-11-23 11:22
closed: 2026-11-23 11:23
closed_by: agent
speckit_dir: specs/002-cleanup-skills-glossary-tokens
---

# docs-0004 — Chuyển skill thừa, link bảng màu, thêm thuật ngữ

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Chuyển 7 skill thừa sang .claude/skills-disabled/, thay bảng màu bằng link DESIGN.md, thêm mục Thuật ngữ và Story 0.4 vào epics.md.

## 2. Yêu cầu thô
Làm P3 qua task (xóa hoặc chặn sáu skill thừa và speckit-implement; thay bảng màu chép trong ngu-canh-ui-ux-pro-max.md bằng link; thêm bảng thuật ngữ, chốt tên gọi registry).

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23 (Spec Kit làm rõ, người dùng trả lời):
- Sáu skill thừa và speckit-implement? → Chuyển sang .claude/skills-disabled/ (không xóa, không deny).
- Bảng thuật ngữ đặt ở đâu? → Mục Thuật ngữ trong docs/quy-trinh-task.md; registry là tên chuẩn.
Đối chiếu trùng lặp (registry không phủ công cụ/tài liệu; hit tra được đều không liên quan):
- Mở rộng validate.py (đã có) thay vì tạo script mới cho kiểm tra hex.
- Tách 2 task trong Story 0.4: docs (skill, link bảng màu, thuật ngữ, epics) và feat (kiểm tra hex).

## 4. Phân tích và gợi ý
Phân tích và gợi ý:
1. Hai task cùng Story 0.4; Story 0.4 chưa có trong epics.md nên task docs (tạo trước) dùng --allow-unknown-story một lần rồi tự thêm story.
2. Chuyển thư mục .claude/skills/<tên> sang .claude/skills-disabled/<tên> không bị hook chặn (.claude/ nằm trong vùng cho phép) và đảo ngược được; không dùng xóa vì chưa có git.
3. Kiểm tra hex so tập mã trong front matter của DESIGN.md với toàn MASTER.md (hiện cùng 32 mã); không so tên token vì MASTER dùng bảng khác DESIGN. Mở rộng validate.py, không tạo script mới.
4. Rủi ro: bộ cài ui-ux-pro-max-cli init có thể cài lại sáu skill khi chạy lại; ghi vào hướng dẫn bật/tắt.
5. Task epic 0 giữ fr: [] theo luật đã chốt.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: skill, màu token giao diện, thuật ngữ, registry (registry không phủ tài liệu/cấu hình skill; hit tra được là mục feat/const không liên quan; người dùng đã chốt cách xử lý skill và vị trí thuật ngữ ngày 2026-11-23).

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: tài liệu và cấu hình skill, không đụng mã nguồn ứng dụng và không đổi registry.
1. Chuyển 7 thư mục skill từ `.claude/skills/` sang `.claude/skills-disabled/` bằng mv (banner-design, brand, design, design-system, slides, ui-styling, speckit-implement); thêm `.claude/skills-disabled/README.md` nêu lý do và cách bật lại (mv ngược lại, chạy lại `npx ui-ux-pro-max-cli init` có thể cài lại sáu skill).
2. `docs/ngu-canh-ui-ux-pro-max.md`: thay mục 3 "Bảng màu" bằng link tới DESIGN.md (không chép mã hex).
3. `docs/quy-trinh-task.md`: thêm mục "Thuật ngữ" (registry, project-state, task, story, epic, FR, Việc, hiến chương, Khu vực); `docs/project-state/INDEX.md`: tiêu đề "Registry hiện trạng dự án (project-state)".
4. `epics.md`: thêm Story 0.4 vào Epic 0.
5. `docs/index.md` (cây thư mục: thêm `.claude/skills-disabled/`) và `docs/spec-kit.md` (nêu speckit-implement đã chuyển sang skills-disabled).
6. Tạo bằng --allow-unknown-story vì chính task thêm Story 0.4.
Vị trí theo locations.md: không áp dụng (không tạo hàm/hằng/route).

## 7. Xác nhận của người dùng
Xác nhận, tạo 2 task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit làm rõ P3 và tra registry

## 8. Phạm vi và tiêu chí chấp nhận
- `.claude/skills/` không còn 7 skill; `.claude/skills-disabled/` có đủ 7 thư mục nguyên vẹn kèm README hướng dẫn bật lại.
- `ui-ux-pro-max`, skill bmad-*, speckit-*, bmad-task còn nguyên trong `.claude/skills/`.
- ngu-canh-ui-ux-pro-max.md không còn mã hex pastel; có link tới DESIGN.md.
- quy-trinh-task.md có mục Thuật ngữ; INDEX.md của project-state dùng tên "registry".
- epics.md có Story 0.4; mọi link trong docs/, agents/, AGENTS.md hợp lệ; validate.py, test_workflow.py xanh.

## 9. Checklist
- [x] Thêm Story 0.4 vào Epic 0 trong epics.md
- [x] Chuyển 7 skill sang .claude/skills-disabled/ và viết README bật lại
- [x] Kiểm tra ui-ux-pro-max và các skill còn lại không đổi
- [x] ngu-canh-ui-ux-pro-max.md: thay bảng màu bằng link DESIGN.md
- [x] quy-trinh-task.md: thêm mục Thuật ngữ; INDEX.md project-state: tiêu đề registry
- [x] Cập nhật docs/index.md (cây thư mục) và docs/spec-kit.md
- [x] Kiểm tra mọi liên kết và quét tên gọi lạc chuẩn cho registry
- [x] Chạy validate.py và test_workflow.py

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ tài liệu và cấu hình skill, không đổi mã nguồn hay mục registry

## 11. Nhật ký task
- 2026-11-23 11:22 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 11:22 · started · ready → in-progress
- 2026-11-23 11:22 · review · in-progress → review
- 2026-11-23 11:23 · done · Chuyển 7 skill thừa sang skills-disabled, link bảng màu về DESIGN.md, thêm mục Thuật ngữ và Story 0.4

## 12. Kết quả và Report
Đã làm: chuyển 7 skill (banner-design, brand, design, design-system, slides, ui-styling, speckit-implement) sang .claude/skills-disabled/ kèm README (lý do, cách bật lại, lưu ý manifest Spec Kit); thay bảng màu trong ngu-canh-ui-ux-pro-max.md bằng link DESIGN.md/MASTER.md; thêm mục Thuật ngữ vào quy-trinh-task.md; đổi tiêu đề project-state/INDEX.md; thêm Story 0.4 vào epics.md; cập nhật docs/index.md và docs/spec-kit.md.
Kiểm thử: 39 skill còn lại trong .claude/skills, 7 skill đủ ở skills-disabled; không còn hex trong ngu-canh; liên kết hợp lệ; validate.py và test_workflow.py (16/16) xanh; reviewer độc lập báo 4 phát hiện (đã sửa: mâu thuẫn spec-kit.md, ghi chú tham chiếu speckit-implement còn sót và manifest, mô tả story 0.4); không so được với bản gốc từng file vì không có git.
Lệch kế hoạch: reviewer thay cho bmad-code-review; manifest .specify/integrations/claude.manifest.json giữ nguyên (chỉ ghi chú).
Việc còn lại: task feat thêm kiểm tra hex vào validate.py (cùng Story 0.4).

### Kết quả code-review
Xanh (0 phát hiện mở). Reviewer độc lập: 4 phát hiện đã sửa hoặc ghi chú, không còn phát hiện mở.

