#!/usr/bin/env python3
"""Đóng task (review → done): code-review xanh, report, registry khớp, CHANGELOG, nhật ký. Agent tự đóng khi đủ điều kiện."""
import argparse

import common as c
import registry as reg
import validate as val

a = argparse.ArgumentParser(description=__doc__)
a.add_argument("task_id")
a.add_argument("--report", required=True, help="đã làm gì · kiểm thử · lệch kế hoạch · việc còn lại (hoặc @file)")
a.add_argument("--review-summary", required=True, help="tóm tắt kết quả code-review")
a.add_argument("--open-findings", type=int, required=True, help="số phát hiện review còn mở (phải = 0)")
a.add_argument("--summary", required=True, help="một dòng cho CHANGELOG")
a.add_argument("--closed-by", choices=("agent", "user"), default="agent")
x = a.parse_args()
p = c.find_task(x.task_id)
meta, body = c.load(p)
tid = meta["id"]
if meta["status"] != "review":
    c.die("Task phải ở 'review' (đang %s). Chạy set_status.py %s review trước." % (meta["status"], tid))
if x.open_findings != 0:
    c.die("Code-review còn %d phát hiện mở: chuyển lại in-progress để sửa (set_status.py %s in-progress --note ...)." % (x.open_findings, tid))
if len(x.review_summary.strip()) < 10:
    c.die("--review-summary quá ngắn.")
d, t = c.checklist_counts(body)
if t or not d:
    c.die("Checklist chưa xong: %d/%d mục." % (d, d + t))
report = c.val(x.report)
if len(report) < 40:
    c.die("Report quá ngắn (cần: đã làm gì, kiểm thử, lệch kế hoạch, việc còn lại).")
if meta.get("ui") == "yes":
    shots = p.parent / "design" / tid / "screens"
    files = [f.name.lower() for f in shots.iterdir() if f.is_file() and f.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")] if shots.is_dir() else []
    missing = ["%s-%s" % (w, th) for w in c.SCREEN_WIDTHS for th in c.SCREEN_THEMES if not any(w in n and th in n for n in files)]
    if missing:
        c.die("Task có giao diện cần ảnh chụp thật trong %s (tên chứa độ rộng và light|dark). Còn thiếu: %s." % (shots.relative_to(c.ROOT).as_posix(), ", ".join(missing)))
    if "screens" not in report and "ảnh chụp" not in report.lower():
        c.die("Report của task giao diện phải nhắc tới ảnh chụp (screens/).")
errs = reg.task_consistency(meta, body) + reg.check(verbose=False)[0] + val.validate_all(with_registry=False)
if errs:
    c.die("Chưa thể đóng:\n  - " + "\n  - ".join(errs))
cl = c.CHANGELOG.read_text(encoding="utf-8")
head = c.CHANGELOG_SECTION[meta["type"]]
i = cl.find("## [Chưa phát hành]")
j = cl.find(head, i)
if i < 0 or j < 0:
    c.die("CHANGELOG.md thiếu mục '%s' dưới [Chưa phát hành]." % head)
k = j + len(head)
cl = cl[:k] + "\n- %s (%s)" % (x.summary.strip(), tid) + cl[k:]
c.CHANGELOG.write_text(cl, encoding="utf-8")
meta["status"] = "done"
meta["closed"] = c.stamp()
meta["closed_by"] = x.closed_by
body = c.replace_section(body, c.H_REPORT, "%s\n\n### Kết quả code-review\nXanh (0 phát hiện mở). %s" % (report.strip(), x.review_summary.strip()))
c.log_entry(tid, "done", "Hoàn thành (đóng bởi %s). %s" % (x.closed_by, x.summary.strip()))
body = c.append_to_section(body, c.H_LOG, "- %s · done · %s" % (c.stamp(), x.summary.strip()))
c.save(p, meta, body)
c.rebuild_index()
reg.sync_features()
reg.index(note="đóng " + tid)
print("Đã đóng %s, cập nhật CHANGELOG." % tid)
