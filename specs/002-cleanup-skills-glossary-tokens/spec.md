# Đặc tả: Dọn skill thừa, thuật ngữ và kiểm tra token giao diện (P3)

**Thư mục spec**: `specs/002-cleanup-skills-glossary-tokens`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Đã làm rõ
**Đầu vào**: "Làm P3 qua task: xóa hoặc chặn sáu skill thừa và speckit-implement; thay bảng màu chép trong ngu-canh-ui-ux-pro-max.md bằng link và thêm kiểm tra hex; thêm bảng thuật ngữ, chốt tên gọi registry."

## Clarifications

### Session 2026-11-23

- Q: Sáu skill thừa và speckit-implement xử lý thế nào? → A: Chuyển sang `.claude/skills-disabled/` (Claude không nạp nữa, file còn nguyên, đưa lại thư mục cũ là dùng được; ghi cách bật lại vào tài liệu).
- Q: Bảng thuật ngữ quy trình đặt ở đâu? → A: Mục "Thuật ngữ" trong `docs/quy-trinh-task.md`; chốt "registry" là tên chuẩn (thư mục `docs/project-state/`); phân biệt "Việc" (mục To-do của sản phẩm) với "task" (việc phát triển); từ điển sản phẩm vẫn ở PRD mục 3.
- Q (mặc định đã nêu, người dùng xác nhận khi duyệt): Tách 2 task trong Story 0.4 mới của Epic 0: `docs` (chuyển skill, link bảng màu, thuật ngữ, thêm Story 0.4 vào epics.md) và `feat` (kiểm tra hex trong validate.py).

## Câu chuyện người dùng

### 1. Không còn skill gây nhiễu (P3)
Danh sách skill Claude nạp chỉ gồm skill dự án dùng; bảy skill không dùng nằm ở `.claude/skills-disabled/`, có hướng dẫn bật lại.
**Kiểm thử**: `ls .claude/skills` không còn 7 tên đó; `.claude/skills-disabled/` có đủ 7 thư mục nguyên vẹn; `ui-ux-pro-max` và các skill bmad/speckit còn lại không đổi.

### 2. Token màu chỉ có một nguồn thật (P3)
`docs/ngu-canh-ui-ux-pro-max.md` không còn bảng màu chép tay mà dẫn link tới DESIGN.md; `validate.py` báo lỗi khi tập mã hex trong DESIGN.md (khung front matter) và MASTER.md lệch nhau.
**Kiểm thử**: sửa một mã hex trong MASTER.md bản thử thì `validate.py` đỏ và nêu mã lệch; khôi phục thì xanh.

### 3. Thuật ngữ nhất quán (P3)
`docs/quy-trinh-task.md` có mục Thuật ngữ; tên gọi "registry" được dùng thống nhất; tiêu đề `docs/project-state/INDEX.md` khớp.
**Kiểm thử**: mục Thuật ngữ nêu registry, project-state, task, story, epic, FR, Việc, hiến chương; không còn tên gọi khác ("sổ hiện trạng", "trạng thái dự án") ngoài phần giải thích.

## Yêu cầu chức năng
- **FR-001**: Bảy skill (banner-design, brand, design, design-system, slides, ui-styling, speckit-implement) MUST được chuyển sang `.claude/skills-disabled/` nguyên vẹn; tài liệu MUST ghi cách bật lại.
- **FR-002**: `docs/ngu-canh-ui-ux-pro-max.md` MUST không chứa bảng mã màu; MUST dẫn link tới DESIGN.md.
- **FR-003**: `validate.py` MUST so tập mã hex của DESIGN.md (front matter) với MASTER.md và báo lỗi khi lệch (thiếu hoặc thừa), nêu mã cụ thể.
- **FR-004**: `docs/quy-trinh-task.md` MUST có mục Thuật ngữ như đã chốt; `docs/project-state/INDEX.md` MUST dùng tên "registry" ở tiêu đề.
- **FR-005**: `epics.md` MUST có Story 0.4 trong Epic 0 cho đợt này; các task gắn vào Story 0.4 với `fr: []`.
- **FR-006**: Mọi liên kết trong `docs/`, `agents/`, `AGENTS.md` vẫn hợp lệ; `validate.py` và `test_workflow.py` xanh.

## Tiêu chí thành công
- **SC-001**: 7/7 skill không còn trong `.claude/skills/`, 7/7 có trong `.claude/skills-disabled/`.
- **SC-002**: 0 bảng màu chép tay ngoài DESIGN.md và MASTER.md; kiểm tra hex bắt 100% lệch trong bài kiểm thử.
- **SC-003**: 0 tên gọi lạc chuẩn cho registry ngoài mục Thuật ngữ.

## Giả định
- `ui-ux-pro-max` không phụ thuộc vào sáu skill thừa (đã kiểm: SKILL.md chỉ nhắc từ chung như "brand", "design-system" là cờ lệnh).
- Dự án chưa có git: chuyển thư mục là cách đảo ngược được duy nhất, nên không xóa.
- `speckit-implement` không dùng theo quy trình đã chốt.
