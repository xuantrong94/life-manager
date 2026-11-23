---
title: Agents của Life Manager
status: draft
created: 2026-11-23
---

# Agents

Mỗi vai trò một file: nhiệm vụ, khi nào gọi, đầu vào/ra, được phép, bị cấm, điều kiện bắt đầu/kết thúc, tham chiếu. Đây là tài liệu tham chiếu; hành vi thật nằm ở skill tương ứng trong `.claude/skills/`. Luật chung: [constitution](../.specify/memory/constitution.md); quy trình: [quy-trinh-task](../docs/quy-trinh-task.md).

| Agent | Loại | Khi nào gọi |
|---|---|---|
| [Điều phối task (bmad-task)](bmad-task-orchestrator.md) | Điều phối quy trình | Mọi yêu cầu mới: tính năng, lỗi, tài liệu |
| [Spec Kit — làm rõ và lập task](speckit-clarifier.md) | Pha làm rõ (Spec Kit) | Chỉ khi `bmad-task` gửi yêu cầu thô tới (Pha B) |
| [bmad-build — thực hiện task](bmad-build.md) | Thực hiện | Pha D: task đã `in-progress` |
| [bmad-code-review — rà soát](bmad-code-review.md) | Rà soát | Pha D, sau khi code xong, trước khi chuyển `review`/đóng task |
| [Mary — Business Analyst](persona-mary-analyst.md) | Persona BMAD (giai đoạn phân tích) | Người dùng muốn brainstorm, nghiên cứu thị trường/đối thủ/kỹ thuật trước khi có yêu cầu cụ thể |
| [John — Product Manager](persona-john-pm.md) | Persona BMAD (giai đoạn lập kế hoạch) | Cần sửa PRD, thêm/sửa epic hoặc story (để task có story đích), kiểm tra sẵn sàng triển khai, đổi hướng giữa chừng |
| [Winston — System Architect](persona-winston-architect.md) | Persona BMAD (giai đoạn giải pháp) | Cần đổi/bổ sung AD, cấu trúc thư mục, mô hình dữ liệu |
| [Amelia — Senior Software Engineer](persona-amelia-dev.md) | Persona BMAD (giai đoạn triển khai) | Pha D qua `bmad-build`, hoặc người dùng gọi trực tiếp **khi đã có task in-progress** |
| [Sally — UX Designer](persona-sally-ux.md) | Persona BMAD (giai đoạn lập kế hoạch) | Cần đổi DESIGN.md/EXPERIENCE.md, token, luồng |

## Ai gọi ai
```mermaid
flowchart TD
  U[Người dùng] --> O[bmad-task: điều phối]
  O --> S[Spec Kit: làm rõ + lập task]
  S -->|người dùng gõ duyệt mã| O
  O --> B[bmad-build / Amelia: thực hiện]
  B --> R[bmad-code-review]
  R --> O
  O -->|đóng task| C[CHANGELOG + registry + report]
  U -.-> M[Mary / John / Winston / Sally: tài liệu kế hoạch]
  M -.->|yêu cầu thô, story mới| O
```
Persona Mary, John, Winston, Sally chỉ làm tài liệu kế hoạch; không tạo task, không sửa mã. Chỉ Amelia (qua `bmad-build`) sửa mã, và chỉ trong task `in-progress`.
