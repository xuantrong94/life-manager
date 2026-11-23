#!/usr/bin/env python3
"""Kiểm tra mọi task và registry theo luật quy trình."""
import re
import sys

import common as c
import registry as reg

REQUIRED = ("id", "type", "epic", "story", "title", "description", "status", "interview_done", "confirmed_by_user", "registry_checked", "created", "speckit_dir")


def hex_set(text: str):
    """Mọi mã màu #hex (3–8 chữ số, không phân biệt hoa thường); bỏ dòng chú thích YAML bắt đầu bằng '#'."""
    body = "\n".join(ln for ln in text.splitlines() if not ln.lstrip().startswith("# "))
    return {x.upper() for x in re.findall(r"(?<![\w&/])#([0-9A-Fa-f]{3,8})\b", body)}


def ui_token_errors():
    """Tập mã màu trong front matter của MỌI DESIGN.md phải trùng với MASTER.md; thiếu file thì bỏ qua (không lỗi)."""
    designs = sorted((c.ROOT / "_bmad-output" / "planning-artifacts" / "ux-designs").glob("*/DESIGN.md"))
    master = c.ROOT / "design-system" / "life-manager" / "MASTER.md"
    if not designs or not master.exists():
        return []
    mm = hex_set(master.read_text(encoding="utf-8-sig").replace("\r\n", "\n"))
    errs = []
    for f in designs:
        rel = f.relative_to(c.ROOT).as_posix()
        text = f.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
        m = re.match(r"^---[ \t]*\n(.*?)^---[ \t]*$", text, re.S | re.M)
        if not m:
            errs.append("%s thiếu front matter chứa token màu" % rel)
            continue
        d = hex_set(m.group(1))
        errs += ["MASTER.md thiếu #%s (có trong %s)" % (x, rel) for x in sorted(d - mm)]
        errs += ["MASTER.md thừa #%s (không có trong %s)" % (x, rel) for x in sorted(mm - d)]
    return errs


def epics_errors():
    """Bảng phủ là nguồn: story epic 1–6 phải phủ ≥ 1 yêu cầu; chú thích tiêu đề và dòng 'Phủ' phải khớp hai bảng phủ."""
    info = c.epic_info()
    if not info["stories"] or not c.EPICS.exists():
        return []
    text = c.EPICS.read_text(encoding="utf-8")
    parts = re.split(r"(?m)^### Story (\d+\.\d+) — (.*)$", text)
    errs = []
    for i in range(1, len(parts) - 2, 3):
        sid, title, body = parts[i], parts[i + 1], re.split(r"\n(?:---|## )", parts[i + 2])[0]
        if sid.startswith("0."):
            continue
        cover = c.story_reqs(sid, info)
        if not cover:
            errs.append("epics.md: Story %s không phủ yêu cầu nào trong hai bảng phủ" % sid)
        noted = set(re.findall(r"(?<![A-Z])(?:FR-\d+|NFR-\d+|AR\d+|UX-DR\d+)", title))
        m = re.search(r"\*Phủ: ([^.*\n]+)", body)
        if m:
            noted |= set(re.findall(r"(?<![A-Z])(?:FR-\d+|NFR-\d+|AR\d+|UX-DR\d+)", m.group(1)))
        for x in sorted(noted - cover):
            errs.append("epics.md: Story %s ghi %s ở tiêu đề/dòng Phủ nhưng bảng phủ không phủ" % (sid, x))
        for x in sorted(cover - noted):
            errs.append("epics.md: bảng phủ có %s cho Story %s nhưng tiêu đề/dòng Phủ không nêu" % (x, sid))
    return errs


def ui_warnings():
    """Cảnh báo (không chặn): task ui: no nhưng registry của task có route/component giao diện."""
    warns = []
    tasks = {m.get("id"): m for _, m, _ in c.all_tasks() if m.get("ui") == "no"}
    if not tasks or not c.REGISTRY_DIR.exists():
        return warns
    for f in sorted(c.REGISTRY_DIR.glob("*.md")):
        if f.name in ("INDEX.md", "locations.md", "features.md"):
            continue
        for ln in f.read_text(encoding="utf-8").splitlines():
            if not ln.startswith("|") or not re.search(r"src/(?:app/(?!api/)|components/)|\.tsx", ln):
                continue
            for tid in tasks:
                if tid in ln:
                    warns.append("%s: ui no nhưng registry có mục giao diện: %s" % (tid, ln.split("|")[1].strip()))
    return list(dict.fromkeys(warns))


def validate_all(with_registry: bool = True):
    errs = []
    tasks = c.all_tasks()
    ips = [m.get("id", "?") for _, m, _ in tasks if m.get("status") == "in-progress"]
    if len(ips) > 1:
        errs.append("Có %d task in-progress cùng lúc (%s); chỉ cho phép 1." % (len(ips), ", ".join(ips)))
    log_text = "\n".join(f.read_text(encoding="utf-8") for f in c.DEVLOG.glob("20*.md")) if c.DEVLOG.exists() else ""
    cl = c.CHANGELOG.read_text(encoding="utf-8") if c.CHANGELOG.exists() else ""
    for p, meta, body in tasks:
        rel = p.relative_to(c.ROOT).as_posix()
        tid = meta.get("id", "?")
        for k in REQUIRED:
            if not meta.get(k):
                errs.append("%s: thiếu trường %s" % (rel, k))
        for k in c.LIST_FIELDS:
            if not isinstance(meta.get(k), list):
                errs.append("%s: trường %s phải là danh sách [..]" % (rel, k))
        fr = meta.get("fr", [])
        phu = meta.get("phu", [])
        for nm, v in (("fr", fr), ("phu", phu)):
            if not isinstance(v, list):
                errs.append("%s: trường %s phải là danh sách [..]" % (rel, nm))
        fr = fr if isinstance(fr, list) else []
        phu = phu if isinstance(phu, list) else []
        if meta.get("status") not in ("done", "cancelled"):  # task đã kết thúc không bị đỏ vĩnh viễn khi PRD/epics đổi sau này
            errs += ["%s: %s" % (rel, e) for e in c.check_fr(fr) + c.check_phu(phu)]
            errs += ["%s: %s" % (rel, e) for e in c.check_req_story({**meta, "fr": fr, "phu": phu})]
        if meta.get("story", "").split(".")[0] != meta.get("epic", "?"):
            errs.append("%s: story %s không thuộc epic %s" % (rel, meta.get("story"), meta.get("epic")))
        if meta.get("status") not in ("done", "cancelled") and meta.get("story") and not c.story_exists(meta.get("story", "")):
            errs.append("%s: story %s không có trong epics.md" % (rel, meta.get("story")))
        if meta.get("epic", "") != "0" and not (fr or phu):
            errs.append("%s: task thuộc epic 1–6 cần ít nhất một mã ở fr hoặc phu" % rel)
        if meta.get("type") not in c.TYPES:
            errs.append("%s: type sai" % rel)
        st = meta.get("status")
        if st not in c.STATUSES:
            errs.append("%s: status sai" % rel)
        if len(meta.get("description", "")) > 200:
            errs.append("%s: description > 200 ký tự" % rel)
        if meta.get("interview_done") != "true" or meta.get("confirmed_by_user") != "true" or meta.get("registry_checked") != "true":
            errs.append("%s: chưa interview/đối chiếu registry/xác nhận" % rel)
        if "ui" in meta:  # task cũ không có trường ui là legacy, không bị kiểm
            if meta.get("ui") not in c.UI_VALUES:
                errs.append("%s: trường ui phải là yes hoặc no" % rel)
            if c.H_DESIGN not in body:
                errs.append("%s: thiếu mục '%s'" % (rel, c.H_DESIGN))
            if meta.get("ui") == "yes":
                if not (p.parent / "design" / tid).is_dir():
                    errs.append("%s: ui yes nhưng thiếu thư mục design/%s" % (rel, tid))
                if not meta.get("approval"):
                    errs.append("%s: ui yes nhưng thiếu mã duyệt (approval)" % rel)
        for h in c.SECTIONS:
            if h not in body:
                errs.append("%s: thiếu mục '%s'" % (rel, h))
        if not p.name.startswith(tid + "-"):
            errs.append("%s: tên file không khớp id" % rel)
        if ("epic-%s-" % meta.get("epic")) not in p.parts[-3] or ("story-%s-" % meta.get("story")) not in p.parts[-2]:
            errs.append("%s: sai thư mục epic/story" % rel)
        if ("· %s · created" % tid) not in log_text:
            errs.append("%s: không có mục nhật ký 'created'" % rel)
        if not (c.ROOT / meta.get("speckit_dir", "x") / "spec.md").exists():
            errs.append("%s: thiếu spec.md ở %s" % (rel, meta.get("speckit_dir")))
        for e in c.check_refs(meta.get("blocked_by") or []) + c.check_refs(meta.get("related") or [], with_kind=True):
            errs.append("%s: %s" % (rel, e))
        if st == "blocked" and not (meta.get("blocked_reason") or meta.get("blocked_by")):
            errs.append("%s: blocked nhưng không có blocked_reason/blocked_by" % rel)
        if st == "in-progress" and c.open_blockers(meta):
            errs.append("%s: in-progress nhưng blocked_by chưa done: %s" % (rel, ", ".join(c.open_blockers(meta))))
        if st == "done":
            d, t = c.checklist_counts(body)
            if t or not d:
                errs.append("%s: done nhưng checklist chưa đủ" % rel)
            rep = c.section(body, c.H_REPORT)
            if c.PLACEHOLDER_REPORT in rep or "Chưa review" in rep:
                errs.append("%s: done nhưng chưa có report/kết quả code-review" % rel)
            if tid not in cl:
                errs.append("%s: done nhưng CHANGELOG không có %s" % (rel, tid))
            if not meta.get("closed") or meta.get("closed_by") not in ("agent", "user"):
                errs.append("%s: done nhưng thiếu closed/closed_by" % rel)
            if with_registry:
                errs += reg.task_consistency(meta, body)
    if with_registry:
        errs += reg.check(verbose=False)[0]
    return errs


if __name__ == "__main__":
    e = validate_all() + ui_token_errors() + epics_errors()  # token giao diện chỉ kiểm khi chạy validate.py, không chặn chuyển trạng thái task
    for w in ui_warnings():
        print("! " + w)
    if e:
        print("\n".join("✗ " + x for x in e))
        sys.exit(1)
    print("OK: %d task hợp lệ; registry khớp." % len(c.task_files()))
