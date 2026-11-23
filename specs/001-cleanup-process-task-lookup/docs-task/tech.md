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
