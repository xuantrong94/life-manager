#!/usr/bin/env python3
"""Tra cứu task: find [--story 2.3] [--epic N] [--fr FR-20] [--status s] [--type t] [từ khóa…] · show <id> · index."""
import argparse

import common as c
import registry as reg


def matches(meta, a):
    if a.story and meta.get("story") != a.story:
        return False
    if a.epic and meta.get("epic") != a.epic:
        return False
    if a.fr and a.fr not in (meta.get("fr") or []):
        return False
    if a.phu and a.phu not in (meta.get("phu") or []):
        return False
    if a.status and meta.get("status") != a.status:
        return False
    if a.type and meta.get("type") != a.type:
        return False
    q = reg.tokens(" ".join(a.text))
    if q:
        hay = reg.tokens(" ".join([meta.get("id", ""), meta.get("title", ""), meta.get("description", ""), " ".join((meta.get("fr") or []) + (meta.get("phu") or []))]))
        if not all(any(reg.tmatch(w, h) for h in hay) for w in q):
            return False
    return True


def cmd_find(a):
    res = [(p, m) for p, m, _ in c.all_tasks() if matches(m, a)]
    if not res:
        print("Không có task nào khớp.")
        return
    for p, m in sorted(res, key=lambda x: x[1].get("id", "")):
        fr = ",".join((m.get("fr") or []) + (m.get("phu") or [])) or "—"
        print("%s [%s] story %s · %s · yêu cầu %s · %s\n    %s" % (m.get("id", "?"), m.get("status", "?"), m.get("story", "?"), m.get("type", "?"), fr, m.get("title", ""), p.relative_to(c.ROOT).as_posix()))


def cmd_show(a):
    p = c.find_task(a.task_id)
    m, body = c.load(p)
    d, t = c.checklist_counts(body)
    print("%s [%s] %s" % (m.get("id", "?"), m.get("status", "?"), m.get("title", "")))
    print("Mô tả: %s" % m.get("description", ""))
    print("Epic %s · story %s · loại %s · yêu cầu %s" % (m.get("epic", "?"), m.get("story", "?"), m.get("type", "?"), ",".join((m.get("fr") or []) + (m.get("phu") or [])) or "—"))
    print("blocked_by: %s · related: %s" % (",".join(m.get("blocked_by") or []) or "—", ",".join(m.get("related") or []) or "—"))
    print("Checklist: %d/%d · file: %s" % (d, d + t, p.relative_to(c.ROOT).as_posix()))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("find")
    f.add_argument("text", nargs="*")
    for k in ("story", "epic", "fr", "phu", "status", "type"):
        f.add_argument("--" + k)
    f.set_defaults(fn=cmd_find)
    s = sub.add_parser("show")
    s.add_argument("task_id")
    s.set_defaults(fn=cmd_show)
    i = sub.add_parser("index")
    i.set_defaults(fn=lambda a: (c.rebuild_index(), print("Đã sinh lại work/INDEX.md")))
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
