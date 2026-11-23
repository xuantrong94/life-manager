#!/usr/bin/env python3
"""Ghi chú vào nhật ký phát triển (append-only). Chuyển trạng thái dùng set_status.py / close_task.py."""
import argparse

import common as c

a = argparse.ArgumentParser(description=__doc__)
a.add_argument("task_id")
a.add_argument("event", choices=("note", "clarified"))
a.add_argument("text")
x = a.parse_args()
p = c.find_task(x.task_id)
meta, body = c.load(p)
c.log_entry(meta["id"], x.event, x.text)
body = c.append_to_section(body, c.H_LOG, "- %s · %s · %s" % (c.stamp(), x.event, x.text))
c.save(p, meta, body)
c.rebuild_index()
print("Đã ghi nhật ký cho %s" % meta["id"])
