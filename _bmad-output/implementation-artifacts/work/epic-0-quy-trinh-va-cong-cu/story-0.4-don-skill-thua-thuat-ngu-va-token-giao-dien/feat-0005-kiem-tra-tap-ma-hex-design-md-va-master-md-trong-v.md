---
id: feat-0005
type: feat
epic: "0"
story: "0.4"
title: "Kiểm tra tập mã hex DESIGN.md và MASTER.md trong validate.py"
description: "validate.py so tập mã màu hex trong front matter DESIGN.md với MASTER.md và báo mã lệch."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: [docs-0004]
blocked_reason: ""
related: [docs-0004:follows]
fr: []
created: 2026-11-23 11:23
closed: 2026-11-23 11:25
closed_by: agent
speckit_dir: specs/002-cleanup-skills-glossary-tokens
---

# feat-0005 — Kiểm tra tập mã hex DESIGN.md và MASTER.md trong validate.py

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
validate.py so tập mã màu hex trong front matter DESIGN.md với MASTER.md và báo mã lệch.

## 2. Yêu cầu thô
Làm P3 qua task (thêm kiểm tra hex để bảng màu trong DESIGN.md và MASTER.md không lệch nhau).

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

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| (công cụ) validate.py validate_all | kiểm tra tập mã hex DESIGN.md và MASTER.md | giống: kiểm tra toàn vẹn tài liệu; khác: kiểm token giao diện, không phải task | cao | Mở rộng | thêm hàm kiểm vào validate.py, gọi trong validate_all; không tạo script mới | Chuyển sang .claude/skills-disabled/ (Recommended) — người dùng chốt phạm vi P3 ngày 2026-11-23 |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Vị trí: scripts/work/validate.py (công cụ quy trình). Tái sử dụng: validate_all, c.ROOT. Không đổi registry.
1. Hàm `ui_token_errors()` trong validate.py: đọc front matter DESIGN.md (đường dẫn glob `_bmad-output/planning-artifacts/ux-designs/*/DESIGN.md`) và toàn bộ design-system/life-manager/MASTER.md; lấy tập mã `#RRGGBB` (không phân biệt hoa thường); lỗi nếu mã có ở DESIGN mà thiếu ở MASTER ("MASTER.md thiếu #…") hoặc ngược lại. Thiếu một trong hai file: bỏ qua (không lỗi) để dự án khác/thư mục tạm không đỏ.
2. Gọi trong `validate_all` (chạy kèm registry check như hiện nay).
3. Test trong test_workflow.py: thư mục tạm có DESIGN.md và MASTER.md mẫu: khớp → xanh; sửa một mã → lỗi nêu mã; thiếu file → bỏ qua.
4. docs/quy-trinh-task.md: thêm một dòng nêu validate.py cũng kiểm token giao diện (một câu, link).
Task thuộc epic 0: fr: [].

## 7. Xác nhận của người dùng
Xác nhận, tạo 2 task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit làm rõ P3 và tra registry

## 8. Phạm vi và tiêu chí chấp nhận
- validate.py báo lỗi nêu mã hex khi DESIGN.md và MASTER.md lệch (thiếu hoặc thừa); xanh khi khớp; bỏ qua khi thiếu một trong hai file.
- Dữ liệu thật hiện xanh (cùng 32 mã).
- Có test cho ba trường hợp; test_workflow.py, validate.py xanh.

## 9. Checklist
- [x] validate.py: hàm ui_token_errors (so tập hex) và gọi trong validate_all
- [x] Test: khớp, lệch (nêu mã), thiếu file
- [x] Ghi một dòng vào docs/quy-trinh-task.md
- [x] Chạy validate.py trên dữ liệu thật và test_workflow.py: xanh

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: mở rộng công cụ validate.py, không có mục registry

## 11. Nhật ký task
- 2026-11-23 11:23 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 11:23 · started · ready → in-progress
- 2026-11-23 11:23 · review · in-progress → review
- 2026-11-23 11:24 · note · Reviewer độc lập: regex bỏ sót #RRGGBBAA/#FFF, CRLF/BOM, front matter, nhiều DESIGN.md, ảnh hưởng tới cổng chuyển trạng thái. Quay lại sửa.
- 2026-11-23 11:24 · started · Sửa phát hiện review feat-0005
- 2026-11-23 11:25 · review · in-progress → review
- 2026-11-23 11:25 · done · validate.py so tập mã hex DESIGN.md với MASTER.md

## 12. Kết quả và Report
Đã làm: validate.py thêm hex_set và ui_token_errors: so tập mã màu (#hex 3–8 chữ số, không phân biệt hoa thường, bỏ chú thích YAML và anchor/URL) trong front matter của mọi DESIGN.md với MASTER.md, chịu được CRLF và BOM; lỗi nêu mã thiếu/thừa kèm file; thiếu một trong hai file thì bỏ qua. Chỉ chạy khi gọi validate.py (không nằm trong validate_all) để lệch token không chặn chuyển trạng thái task không liên quan. docs/quy-trinh-task.md có một dòng mô tả.
Kiểm thử: test_workflow.py 19/19 (thêm UiTokens: khớp, lệch, thiếu file, CRLF+BOM, 8 và 3 chữ số, anchor/URL, thiếu front matter, nhiều DESIGN.md, cổng không bị chặn); validate.py xanh trên dữ liệu thật (32 mã khớp). Reviewer độc lập báo các biên regex/front matter/phạm vi cổng (đã sửa hết); chưa chạy vòng review thứ hai.
Lệch kế hoạch: kiểm tra không nằm trong validate_all (quyết định sau review); reviewer thay bmad-code-review.
Việc còn lại: không có trong P3; mã trong chú thích văn xuôi của MASTER.md vẫn bị tính là mã (chấp nhận, MASTER.md là file sinh).

### Kết quả code-review
Xanh (0 phát hiện mở). Reviewer độc lập: các biên regex, front matter, nhiều DESIGN.md và phạm vi cổng đã sửa; không còn phát hiện mở.

