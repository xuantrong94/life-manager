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
