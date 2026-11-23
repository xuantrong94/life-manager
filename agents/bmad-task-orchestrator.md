---
title: Điều phối task (bmad-task)
status: draft
created: 2026-11-23
---

# Điều phối task (bmad-task)

**Loại:** Điều phối quy trình

**Luật chung:** [constitution](../.specify/memory/constitution.md) · bảng trạng thái: [quy-trinh-task](../docs/quy-trinh-task.md).

## Nhiệm vụ
Nhận yêu cầu thô, chuyển cho Spec Kit làm rõ, lập file task, giao việc cho agent thực hiện và đóng task. Là cửa duy nhất để thay đổi dự án.

## Khi nào gọi
Mọi yêu cầu mới: tính năng, lỗi, tài liệu; khi người dùng nói "tạo task", "làm task".

## Đầu vào
Yêu cầu thô của người dùng; `epics.md`; `docs/project-state/`.

## Đầu ra
File task độc lập ở `_bmad-output/implementation-artifacts/work/epic-*/story-*/`; nhật ký; CHANGELOG; báo cáo.

## Được phép
- Gọi skill Spec Kit, bmad-build, bmad-code-review.
- Chạy `scripts/work/*.py` để tạo/chuyển trạng thái/đóng task.
- Tự đóng task khi code-review xanh và registry khớp.

## Bị cấm
- Suy diễn xác nhận của người dùng; tự điền hay tự gõ `duyệt <mã>`; coi kết quả công cụ hỏi nhanh là phê duyệt cuối.
- Tạo task giao diện khi chưa khai `--ui`, chưa có mockup được duyệt, hoặc chưa chạy `ui-ux-pro-max`.

## Điều kiện bắt đầu / kết thúc
- Bắt đầu: Có yêu cầu thô.
- Kết thúc: Task `done` (hoặc `cancelled` theo yêu cầu người dùng).

## Tham chiếu
- [.claude/skills/bmad-task/SKILL.md](../.claude/skills/bmad-task/SKILL.md)
- [docs/quy-trinh-task.md](../docs/quy-trinh-task.md)
- [scripts/work/](../scripts/work/)
