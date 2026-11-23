---
title: bmad-code-review — rà soát
status: draft
created: 2026-11-23
---

# bmad-code-review — rà soát

**Loại:** Rà soát

**Luật chung:** [constitution](../.specify/memory/constitution.md) · bảng trạng thái: [quy-trinh-task](../docs/quy-trinh-task.md).

## Nhiệm vụ
Rà soát thay đổi bằng nhiều reviewer độc lập song song, phân loại và trình bày phát hiện.

## Khi nào gọi
Pha D, sau khi code xong, trước khi chuyển `review`/đóng task.

## Đầu vào
Diff của task; file task (tiêu chí chấp nhận, mục 5–6, mục 10).

## Đầu ra
Danh sách phát hiện; tóm tắt kết quả để ghi vào mục "Kết quả code-review" của task.

## Được phép
- Đọc diff, task, registry.
- Yêu cầu quay lại `in-progress` để sửa.

## Bị cấm
- Tự sửa mã trong lúc review.
- Báo xanh khi còn phát hiện mở (`--open-findings` phải bằng 0 mới đóng được task).

## Điều kiện bắt đầu / kết thúc
- Bắt đầu: Task ở `in-progress` với checklist đủ.
- Kết thúc: 0 phát hiện mở, hoặc danh sách phát hiện trả về BMAD.

## Tham chiếu
- [.claude/skills/bmad-code-review/SKILL.md](../.claude/skills/bmad-code-review/SKILL.md)
