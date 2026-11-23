---
name: bmad-task
description: Điều phối một task theo quy trình BMAD ⇄ Spec Kit của Life Manager (yêu cầu thô → Spec Kit phỏng vấn + đối chiếu registry → xác nhận → task độc lập → nhật ký → thực hiện → code-review → registry + changelog + report). Dùng khi người dùng đưa yêu cầu mới (tính năng, lỗi, tài liệu) hoặc nói "tạo task", "làm task", "bmad task".
---

# bmad-task — điều phối task

Nói tiếng Việt có dấu. Luật cứng: [constitution](../../../.specify/memory/constitution.md). Quy trình, bảng trạng thái và điều kiện chuyển: [docs/quy-trinh-task.md](../../../docs/quy-trinh-task.md). Registry: [docs/project-state/INDEX.md](../../../docs/project-state/INDEX.md). File này chỉ hướng dẫn thao tác theo pha; điều kiện mỗi bước do script kiểm và in ra khi thiếu.

## Pha A — Tiếp nhận (BMAD)
1. Ghi lại **yêu cầu thô** nguyên văn.
2. Xác định `loại` (`feat|bug|docs`) và `epic → story` trong `_bmad-output/planning-artifacts/epics.md` (story phải có thật; thiếu thì hỏi người dùng có thêm story không). Chưa rõ thì hỏi ở Pha B.
3. Chưa tạo file task. Chuyển nguyên văn yêu cầu cho Spec Kit.

## Pha B — Làm rõ (Spec Kit; lặp đến khi người dùng xác nhận)
1. `speckit-specify` → `specs/<NNN-slug>/spec.md` (nháp). Dự án chưa có git: bỏ qua bước tạo nhánh.
2. `speckit-clarify`: hỏi lại người dùng bằng AskUserQuestion (tối đa 5 câu mỗi lượt), ghi vào `## Clarifications`.
3. **Đối chiếu registry (bắt buộc, sau clarify).** Với mỗi khái niệm của yêu cầu (tính năng, module, hàm/hook, hằng/enum/khóa i18n, route/Server Action, bảng DB, component) chạy:
   `python3 scripts/work/registry.py find <từ khóa tiếng Việt và tên tiếng Anh>` (thử nhiều từ đồng nghĩa). Đọc thêm `docs/project-state/locations.md` để chọn vị trí chuẩn.
   - **Cấp task** (trùng chức năng): với mỗi điểm trùng, hỏi người dùng: giống/khác điểm nào, mức cần thiết, và chốt `Tái sử dụng | Mở rộng | Tạo mới` + lý do.
   - **Cấp kỹ thuật** (trùng module/hàm/hằng/route): quyết định tái sử dụng hay tạo, kèm id registry và vị trí file; nếu cần vị trí ngoài bản đồ chuẩn thì hỏi người dùng.
   - Không tìm thấy gì: ghi `Không có: <các từ khóa đã tra>`.
4. `speckit-analyze` và gợi ý (rủi ro, lựa chọn; đối chiếu AD-1…9). Lặp bước 2–4 đến khi hết điểm mơ hồ **và người dùng xác nhận rõ ràng** (ghi nguyên văn). Không suy diễn xác nhận.
5. `speckit-plan` nếu `feat` đủ lớn; `speckit-tasks` + `speckit-checklist` → checklist đầy đủ (`- [ ] ...`: kiểm thử, i18n, token UI, cách ly user, cập nhật registry… tùy loại).

## Pha C — Lập task (BMAD)
Chuẩn bị file nội dung trong `specs/<dir>/` rồi chạy:
```bash
python3 scripts/work/new_task.py --type feat --epic 1 --epic-slug "nen tang" --story 1.1 --story-slug "khoi tao" \
  --title "..." --description "<1 câu ≤ 200 ký tự>" --raw "..." --qa @specs/<dir>/qa.md --analysis @specs/<dir>/analysis.md \
  --dup @specs/<dir>/dup.md --tech @specs/<dir>/tech.md --criteria @specs/<dir>/criteria.md --checklist @specs/<dir>/checklist.md \
  --registry-changes "none: <lý do>"   # hoặc các dòng "+ fn:tên …" / "~ …" / "- …"
  --confirmation "<nguyên văn xác nhận>" --speckit-dir specs/<dir> [--blocked-by id,id] [--related id:fixes] --fr FR-n[,FR-m] \
  --interview-done --registry-checked --confirmed-by-user
```
Bảng `--dup` (nếu có điểm trùng) gồm 7 cột: `mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng`. Script kiểm điều kiện (xem bảng trạng thái) và tự ghi nhật ký `created`.

Tra cứu task: `python3 scripts/work/tasks.py find --story X|--fr FR-Y|--status S|từ khóa`.

## Pha D — Thực hiện (BMAD giao agent)
1. `python3 scripts/work/set_status.py <id> in-progress`.
2. Gọi `bmad-build` (hoặc agent phù hợp) với **file task là spec duy nhất**; task `docs` chỉ sửa tài liệu.
3. Trước khi tạo hàm/hằng/route/module/bảng mới: `registry.py find`; sau khi tạo: `registry.py add --task <id> --id <loại>:<tên> --name … --sig … --desc … --file …` (mục `planned` chuyển thành `active`). Đổi/gỡ: `update`/`remove`.
4. Tick checklist: `set_status.py <id> --tick N`. Bị chặn: `set_status.py <id> blocked --note "lý do"` (hoặc `--blocked-by <id>`). Ghi chú: `log.py <id> note "..."`.
5. Xong code: `bmad-code-review`; sửa hết phát hiện (cần quay lại in-progress: `set_status.py <id> in-progress --note "…"`), rồi `set_status.py <id> review`.

## Pha E — Kết thúc (agent tự đóng khi code-review xanh)
`python3 scripts/work/close_task.py <id> --report @file --review-summary "…" --open-findings 0 --summary "một dòng cho CHANGELOG"`.
Cập nhật CHANGELOG, nhật ký, registry INDEX. Báo người dùng: id, file task, mục changelog, mục registry đã đổi. Lỗi phát hiện sau khi done → task `bug` mới có `--related <id cũ>:fixes`.

## Hủy task
Chỉ khi người dùng yêu cầu: `set_status.py <id> cancelled --by-user "<nguyên văn>" --note "lý do"` (mục registry của task được hoàn tác).

## Khi bị chặn
Hook báo "CHẶN" → quay lại Pha A–C để có task.
