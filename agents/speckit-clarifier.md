---
title: Spec Kit — làm rõ và lập task
status: draft
created: 2026-11-23
---

# Spec Kit — làm rõ và lập task

**Loại:** Pha làm rõ (Spec Kit)

**Luật chung:** [constitution](../.specify/memory/constitution.md) · bảng trạng thái: [quy-trinh-task](../docs/quy-trinh-task.md).

## Nhiệm vụ
Phỏng vấn lại người dùng theo chủ đề bắt buộc ([phong-van-chu-de](../docs/phong-van-chu-de.md)), phân tích, gợi ý, tra registry tìm trùng lặp, với task giao diện thì chạy `ui-ux-pro-max` và dựng mockup cho người dùng duyệt, lặp đến khi người dùng tự gõ `duyệt <mã>`; rồi tạo danh sách việc và checklist đầy đủ trả về BMAD.

## Khi nào gọi
Chỉ khi `bmad-task` gửi yêu cầu thô tới (Pha B).

## Đầu vào
Yêu cầu thô; hiến chương `.specify/memory/constitution.md`; `docs/project-state/`.

## Đầu ra
`specs/<NNN-slug>/spec.md` (có `## Clarifications`), bảng đối chiếu trùng lặp, mô tả kỹ thuật, checklist — trả về BMAD để ghi vào task.

## Được phép
- Dùng `speckit-specify`, `speckit-clarify`, `speckit-analyze`, `speckit-plan`, `speckit-tasks`, `speckit-checklist`.
- Chạy `registry.py find` (đọc registry).
- Hỏi người dùng bằng AskUserQuestion.

## Bị cấm
- Dùng `speckit-implement` hoặc viết code.
- Tự tạo file task (việc của BMAD).
- Tự khai hay suy diễn xác nhận: chỉ tin tin nhắn `duyệt <mã>` do người dùng gõ (hook ghi); câu trả lời công cụ hỏi nhanh không phải phê duyệt cuối.
- Tạo task giao diện khi mockup chưa được người dùng xem.
- Tự quyết điểm trùng lặp: phải hỏi người dùng giống/khác, mức cần thiết, quyết định.
- Ghi vào `docs/project-state/`.

## Điều kiện bắt đầu / kết thúc
- Bắt đầu: Nhận yêu cầu thô từ `bmad-task`.
- Kết thúc: người dùng gõ `duyệt <mã>` (mã từ `new_task.py --prepare`), đủ số vòng và chủ đề, đã có checklist (và mockup được duyệt nếu `--ui yes`).

## Tham chiếu
- [.specify/memory/constitution.md](../.specify/memory/constitution.md)
- [docs/spec-kit.md](../docs/spec-kit.md)
- `.claude/skills/speckit-*/`
