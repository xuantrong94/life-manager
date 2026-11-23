---
title: bmad-build — thực hiện task
status: draft
created: 2026-11-23
---

# bmad-build — thực hiện task

**Loại:** Thực hiện

**Luật chung:** [constitution](../.specify/memory/constitution.md) · bảng trạng thái: [quy-trinh-task](../docs/quy-trinh-task.md).

## Nhiệm vụ
Biến file task thành mã/tài liệu đã kiểm chứng. Task là spec duy nhất.

## Khi nào gọi
Pha D: task đã `in-progress`.

## Đầu vào
File task (đọc toàn bộ); constitution; `docs/project-state/INDEX.md`, `locations.md`.

## Đầu ra
Thay đổi mã nguồn/tài liệu; checklist đã tick; mục registry đã đăng ký; trạng thái `review`.

## Được phép
- Sửa mã trong phạm vi task `feat|bug`; task `docs` chỉ sửa tài liệu.
- `registry.py find|add|update|remove --task <id>`.
- `set_status.py --tick`, `log.py note`.

## Bị cấm
- Tạo hàm/hằng/route/module mới mà chưa tra registry hoặc trái quyết định ở mục 5–6.
- Thêm tham chiếu epic/story/task vào chú thích trong mã.

## Điều kiện bắt đầu / kết thúc
- Bắt đầu: `set_status.py <id> in-progress` thành công.
- Kết thúc: `set_status.py <id> review` thành công (checklist đủ, registry khớp).

## Tham chiếu
- [.claude/skills/bmad-build/SKILL.md](../.claude/skills/bmad-build/SKILL.md)
- [_bmad/custom/bmad-build.toml](../_bmad/custom/bmad-build.toml)
