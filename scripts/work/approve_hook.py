#!/usr/bin/env python3
"""Hook UserPromptSubmit: ghi lại phê duyệt của người dùng.

Khi tin nhắn của NGƯỜI DÙNG chứa 'duyệt <mã 8 ký tự hex>' thì ghi nguyên văn tin nhắn vào
_bmad-output/implementation-artifacts/approvals/YYYY-MM.jsonl. Hook do harness chạy nên agent không giả được;
guard.py chặn agent ghi vào thư mục này. new_task.py chỉ tạo task khi có bản ghi khớp mã nội dung.
"""
import json
import re
import sys

import common as c

try:
    data = json.load(sys.stdin)
except Exception:
    sys.exit(0)
prompt = data.get("prompt") or ""
codes = re.findall(r"(?i)\b(?:duyệt|duyet)\s+([0-9a-f]{8})\b", prompt)
if not codes:
    sys.exit(0)
c.APPROVALS.mkdir(parents=True, exist_ok=True)
f = c.APPROVALS / (c.now().strftime("%Y-%m") + ".jsonl")
with f.open("a", encoding="utf-8") as fh:
    for code in dict.fromkeys(x.lower() for x in codes):
        fh.write(json.dumps({"ts": c.stamp(), "code": code, "text": prompt, "session": data.get("session_id", "")}, ensure_ascii=False) + "\n")
sys.exit(0)
