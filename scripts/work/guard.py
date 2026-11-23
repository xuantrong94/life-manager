#!/usr/bin/env python3
"""Hook PreToolUse (Edit|Write|MultiEdit|NotebookEdit): không có task in-progress thì không được sửa code."""
import json
import sys
from pathlib import Path

import common as c

ALLOW = ("_bmad-output/", "_bmad/", "docs/", "design-system/", "specs/", "scripts/work/", "agents/", ".claude/", ".specify/", "CHANGELOG.md", "AGENTS.md")
REGISTRY_TABLES = tuple("docs/project-state/" + f for f in ("features.md", "modules.md", "functions.md", "constants.md", "routes.md", "db.md"))
CODE_TYPES = ("feat", "bug")

try:
    data = json.load(sys.stdin)
except Exception:
    sys.exit(0)
ti = data.get("tool_input") or {}
fp = ti.get("file_path") or ti.get("notebook_path") or ""
if not fp:
    sys.exit(0)
try:
    rel = Path(fp).resolve().relative_to(c.ROOT).as_posix()
except ValueError:
    sys.exit(0)  # ngoài dự án
active = []
for p in c.task_files():
    m, _ = c.load(p)
    if m.get("status") == "in-progress" and m.get("interview_done") == "true" and m.get("confirmed_by_user") == "true":
        active.append(m)
allowed = rel.startswith(tuple(a for a in ALLOW if a.endswith("/"))) or rel in ALLOW
if rel in REGISTRY_TABLES:
    if active:
        sys.exit(0)
    print("CHẶN: không được sửa '%s' khi chưa có task in-progress. Registry chỉ ghi bằng scripts/work/registry.py trong task." % rel, file=sys.stderr)
    sys.exit(2)
if allowed or any(m["type"] in CODE_TYPES for m in active):
    sys.exit(0)
if active:
    msg = "Đang có task %s nhưng là loại 'docs' (chỉ được sửa tài liệu)." % ", ".join(m["id"] for m in active)
else:
    msg = "Không có task nào ở trạng thái in-progress."
print("CHẶN: không được sửa '%s'. %s Quy trình: dùng skill bmad-task → Spec Kit phỏng vấn → người dùng xác nhận → new_task.py → set_status.py <id> in-progress. Xem docs/quy-trinh-task.md." % (rel, msg), file=sys.stderr)
sys.exit(2)
