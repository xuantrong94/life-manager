#!/usr/bin/env python3
"""Đổi trạng thái task hoặc tick checklist theo bảng trạng thái (docs/quy-trinh-task.md); luôn ghi nhật ký."""
import argparse
import re

import common as c
import registry as reg
import validate as val

a = argparse.ArgumentParser(description=__doc__)
a.add_argument("task_id")
a.add_argument("status", nargs="?", choices=c.STATUSES)
a.add_argument("--note", default="")
a.add_argument("--by-user", default="", help="nguyên văn yêu cầu của người dùng (bắt buộc khi cancelled)")
a.add_argument("--blocked-by", default="", help="khi chuyển blocked: thêm id task chặn, cách nhau dấu phẩy")
a.add_argument("--tick", type=int, nargs="*", help="số thứ tự (từ 1) mục checklist đã xong")
x = a.parse_args()
p = c.find_task(x.task_id)
meta, body = c.load(p)
tid = meta["id"]


def need(cond, msg):
    if not cond:
        c.die(msg)


if x.tick:
    need(meta["status"] == "in-progress", "Chỉ tick checklist khi task in-progress (đang %s)." % meta["status"])
    sec = c.section(body, c.H_CHECK)
    items = list(re.finditer(r"^(\s*- )\[( |x|X)\]", sec, re.M))
    for n in x.tick:
        need(1 <= n <= len(items), "Checklist không có mục %d (có %d mục)." % (n, len(items)))
    chars = list(sec)
    for n in x.tick:
        chars[items[n - 1].start(2)] = "x"
    body = c.replace_section(body, c.H_CHECK, "".join(chars))
    c.log_entry(tid, "note", "Tick checklist mục %s." % ", ".join(map(str, x.tick)))

if x.status:
    cur, new = meta["status"], x.status
    need(new in c.TRANSITIONS.get(cur, set()), "Không được chuyển %s → %s (từ %s chỉ được: %s)." % (cur, new, cur, ", ".join(sorted(c.TRANSITIONS.get(cur, ()))) or "không chuyển được nữa"))
    note = x.note.strip()
    ev = None
    if new == "in-progress":
        need(not c.open_blockers(meta), "Còn task chặn chưa done: %s." % ", ".join(c.open_blockers(meta)))
        others = c.in_progress_tasks(exclude=tid)
        need(not others, "Đã có task in-progress: %s (chỉ 1 task cùng lúc)." % ", ".join(m["id"] for m in others))
        if cur in ("blocked", "review"):
            need(note, "Chuyển %s → in-progress cần --note (%s)." % (cur, "điều kiện chặn đã hết" if cur == "blocked" else "phát hiện review cần sửa"))
        if cur == "blocked":
            meta["blocked_reason"] = ""
        ev = "started" if cur == "ready" else "unblocked" if cur == "blocked" else "started"
    elif new == "blocked":
        add = [s.strip() for s in x.blocked_by.split(",") if s.strip()]
        need(note or add, "Chuyển blocked cần --note (lý do) hoặc --blocked-by <id>.")
        errs = c.check_refs(add)
        need(not errs, "; ".join(errs))
        for bid in add:
            need(bid != tid, "Task không thể tự chặn mình.")
            need((c.get_meta(bid) or {}).get("status") != "done", "Task chặn %s đã done." % bid)
        meta["blocked_by"] = sorted(set(meta.get("blocked_by", [])) | set(add))
        meta["blocked_reason"] = (note or "Chờ task " + ", ".join(add)).replace('"', "'")
        ev = "blocked"
        note = meta["blocked_reason"]
    elif new == "review":
        d, t = c.checklist_counts(body)
        need(d >= 1 and t == 0, "Checklist chưa xong (%d/%d). Tick hết; mục không làm thì xóa khỏi checklist và ghi lý do bằng log.py." % (d, d + t))
        errs = reg.task_consistency(meta, body)
        errs += reg.check(verbose=False)[0]
        errs += val.validate_all(with_registry=False)
        need(not errs, "Chưa thể review:\n  - " + "\n  - ".join(errs))
        ev = "review"
    elif new == "cancelled":
        need(len(x.by_user.strip()) >= 5, "Hủy task chỉ khi người dùng yêu cầu: cần --by-user \"<nguyên văn>\".")
        need(note, "Hủy task cần --note (lý do).")
        n = reg.release_task(tid, note)
        note = "%s (người dùng: \"%s\"; hoàn tác %d mục registry)" % (note, x.by_user.strip(), n)
        ev = "cancelled"
    elif new == "done":
        c.die("Đóng task bằng close_task.py (cần report, code-review xanh, registry khớp, CHANGELOG).")
    meta["status"] = new
    text = note or "%s → %s" % (cur, new)
    c.log_entry(tid, ev, text)
    body = c.append_to_section(body, c.H_LOG, "- %s · %s · %s" % (c.stamp(), ev, text))
c.save(p, meta, body)
c.rebuild_index()
reg.sync_features()
print("OK %s: status=%s" % (tid, meta["status"]))
