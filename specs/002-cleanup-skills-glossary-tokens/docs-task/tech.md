Phạm vi: tài liệu và cấu hình skill, không đụng mã nguồn ứng dụng và không đổi registry.
1. Chuyển 7 thư mục skill từ `.claude/skills/` sang `.claude/skills-disabled/` bằng mv (banner-design, brand, design, design-system, slides, ui-styling, speckit-implement); thêm `.claude/skills-disabled/README.md` nêu lý do và cách bật lại (mv ngược lại, chạy lại `npx ui-ux-pro-max-cli init` có thể cài lại sáu skill).
2. `docs/ngu-canh-ui-ux-pro-max.md`: thay mục 3 "Bảng màu" bằng link tới DESIGN.md (không chép mã hex).
3. `docs/quy-trinh-task.md`: thêm mục "Thuật ngữ" (registry, project-state, task, story, epic, FR, Việc, hiến chương, Khu vực); `docs/project-state/INDEX.md`: tiêu đề "Registry hiện trạng dự án (project-state)".
4. `epics.md`: thêm Story 0.4 vào Epic 0.
5. `docs/index.md` (cây thư mục: thêm `.claude/skills-disabled/`) và `docs/spec-kit.md` (nêu speckit-implement đã chuyển sang skills-disabled).
6. Tạo bằng --allow-unknown-story vì chính task thêm Story 0.4.
Vị trí theo locations.md: không áp dụng (không tạo hàm/hằng/route).
