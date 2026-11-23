---
title: Spec Kit (github/spec-kit)
status: draft
created: 2026-11-23
---

# Spec Kit trong dự án

## Đã cài
- CLI: `uv tool install specify-cli --python 3.12` → `specify 1.4.3` (nằm ở `~/.local/bin`; cần Python 3.11+, do `uv` tự quản lý nên không ảnh hưởng `python3` 3.9 của hệ thống).
- Khởi tạo trong dự án: `specify init --here --force --non-interactive --integration claude --script sh`.
- Sinh ra: `.specify/` (templates, scripts, workflows, `memory/constitution.md`, `init-options.json`) và các skill `speckit-*` trong `.claude/skills/`: `constitution`, `specify`, `plan`, `tasks`, `converge`, và tùy chọn `clarify`, `analyze`, `checklist` (skill `implement` đã chuyển sang `.claude/skills-disabled/`).
- Không tạo git repo. Không cài extension/preset.

## Skill đã tắt
`speckit-implement` được chuyển sang `.claude/skills-disabled/` (xem README ở đó); việc code do `bmad-build` thực hiện.

## Vai trò
Xem [agents/speckit-clarifier.md](../agents/speckit-clarifier.md) và [quy-trinh-task.md](quy-trinh-task.md). `.specify/memory/constitution.md` là hiến chương của dự án.
