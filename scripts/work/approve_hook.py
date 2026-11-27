#!/usr/bin/env python3
"""Hook UserPromptSubmit: ghi lại phê duyệt của người dùng.

UserPromptSubmit cũng chạy cho tin không do người dùng gõ (tin liên phiên, thông báo tự động), nên hook chỉ nhận
mã mà common.approval_codes chấp nhận: dòng riêng 'duyệt <mã 8 ký tự hex>' ngoài mọi thẻ hệ thống. Khi có mã,
ghi nguyên văn tin nhắn vào _bmad-output/implementation-artifacts/approvals/YYYY-MM.jsonl; guard.py chặn agent ghi
vào thư mục này; new_task.py chỉ tạo task khi có bản ghi hợp lệ khớp mã nội dung.
Giới hạn: lọc theo nội dung, không phải bảo đảm tuyệt đối (xem docs/quy-trinh-task.md).
"""
import json
import sys

import common as c

try:
    data = json.load(sys.stdin)
except Exception:
    sys.exit(0)
prompt = data.get("prompt") or ""
codes = c.approval_codes(prompt)
if not codes:
    sys.exit(0)
c.APPROVALS.mkdir(parents=True, exist_ok=True)
f = c.APPROVALS / (c.now().strftime("%Y-%m") + ".jsonl")
with f.open("a", encoding="utf-8") as fh:
    for code in codes:
        # "keys": tên các trường harness đưa cho hook, để kiểm xem có trường nguồn tin hay chưa.
        fh.write(json.dumps({"ts": c.stamp(), "code": code, "text": prompt, "session": data.get("session_id", ""), "keys": sorted(data)}, ensure_ascii=False) + "\n")
sys.exit(0)
