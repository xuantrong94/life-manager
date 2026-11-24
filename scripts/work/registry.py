#!/usr/bin/env python3
"""Registry trạng thái dự án (docs/project-state/): tra trùng lặp, thêm/sửa/gỡ mục, thống kê, kiểm lệch với src/."""
from __future__ import annotations

import argparse
import math
import os
import re
import sys
import unicodedata
from pathlib import Path

import common as c

REG = c.REGISTRY_DIR
FILES = {
    "feat": ("features.md", "Tính năng"),
    "mod": ("modules.md", "Module"),
    "cmp": ("modules.md", "Component dùng chung"),
    "fn": ("functions.md", "Hàm/hook dùng chung"),
    "const": ("constants.md", "Hằng số/enum/khóa i18n"),
    "type": ("constants.md", "Kiểu dùng chung"),
    "route": ("routes.md", "Trang/API route"),
    "act": ("routes.md", "Server Action"),
    "tbl": ("db.md", "Bảng DB"),
}
KIND_LABEL = {k: v[1] for k, v in FILES.items()}
STATUS = ("planned", "in-progress", "partial", "active", "deprecated", "removed")  # in-progress/partial chỉ dùng cho loại feat (dẫn xuất)
HEADER = ["id", "Tên", "Chữ ký / đường dẫn", "Mô tả", "File", "Trạng thái", "Tạo", "Sửa gần nhất"]
FORBIDDEN = {"utils", "util", "helpers", "helper", "common", "misc", "lib2", "shared-utils", "shared_utils"}
STOP = {"la", "va", "cua", "cho", "the", "a", "an", "of", "to", "and", "or", "in", "for", "cac", "mot", "nhung", "khi", "de"}
SAME_NS = ("fn", "const")  # hai loại dùng chung không gian tên (cùng là export của module)
CODE_KINDS = ("fn", "const", "cmp", "act")
TASK_RE = re.compile(r"\b((?:bug|feat|docs)-\d{4})\b")
EXPORT_RE = re.compile(r"^export\s+(?:async\s+)?(?:function\*?|const|class|enum)\s+([A-Za-z_]\w*)", re.M)


# ---------- chuẩn hóa / token ----------
def strip_accents(t: str) -> str:
    t = t.replace("đ", "d").replace("Đ", "D")
    return "".join(ch for ch in unicodedata.normalize("NFD", t) if unicodedata.category(ch) != "Mn")


def tokens(text: str):
    t = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", text)
    t = strip_accents(t).lower()
    return [w for w in re.split(r"[^a-z0-9]+", t) if w and w not in STOP]


def kind_of(rid: str) -> str:
    return rid.split(":", 1)[0]


def same_ns(k1: str, k2: str) -> bool:
    return k1 == k2 or (k1 in SAME_NS and k2 in SAME_NS)


def real_file(f: str) -> bool:
    return bool(f) and f != "-"


def idname(rid: str) -> str:
    """Tên export của một id: bỏ loại và hậu tố @feature (fn:getSummary@finance → getSummary)."""
    return rid.split(":", 1)[1].split("@", 1)[0]


def norm_name(text: str) -> str:
    return "".join(tokens(text))


def tmatch(a: str, b: str) -> bool:
    return a == b or (len(a) >= 5 and len(b) >= 5 and (a.startswith(b) or b.startswith(a)))


# ---------- đọc/ghi bảng ----------
def cell(v: str) -> str:
    return str(v).replace("|", "/").replace("\n", " ").strip()


def table_files():
    seen = []
    for k, (f, _) in FILES.items():
        if f not in seen:
            seen.append(f)
    return seen


def parse_file(fname: str):
    p = REG / fname
    pre, rows = [], []
    if not p.exists():
        return pre, rows
    in_table = False
    for line in p.read_text(encoding="utf-8").splitlines():
        if line.startswith("|"):
            in_table = True
            parts = [x.strip() for x in line.strip().strip("|").split("|")]
            if parts and parts[0] == "id" or set("".join(parts)) <= set("-: "):
                continue
            if len(parts) >= len(HEADER):
                rows.append(dict(zip(["id", "name", "sig", "desc", "file", "status", "created", "updated"], parts[: len(HEADER)])))
        elif not in_table:
            pre.append(line)
    return pre, rows


def save_file(fname: str, rows):
    pre, _ = parse_file(fname)
    out = list(pre)
    while out and out[-1] == "":
        out.pop()
    out += ["", "| " + " | ".join(HEADER) + " |", "|" + "|".join(["---"] * len(HEADER)) + "|"]
    for r in sorted(rows, key=lambda r: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", r["id"])]):
        out.append("| " + " | ".join(cell(r[k]) for k in ["id", "name", "sig", "desc", "file", "status", "created", "updated"]) + " |")
    (REG / fname).write_text("\n".join(out) + "\n", encoding="utf-8")


def all_rows():
    res = []
    for f in table_files():
        for r in parse_file(f)[1]:
            r["_file"] = f
            res.append(r)
    return res


def prefix_of(rid: str) -> str:
    pf = rid.split(":", 1)[0]
    if pf not in FILES or ":" not in rid:
        c.die("id '%s' sai: dạng '<loại>:<tên>', loại ∈ %s" % (rid, ", ".join(FILES)))
    return pf


def task_cell(tid: str) -> str:
    p = c.find_task(tid)
    rel = os.path.relpath(p, REG).replace(os.sep, "/")
    return "%s · [%s](%s)" % (c.stamp(), tid, rel)


def require_task(tid: str):
    m = c.get_meta(tid)
    if m is None:
        c.die("Không thấy task '%s'." % tid)
    if m.get("status") != "in-progress":
        c.die("Task %s đang '%s'. Chỉ ghi registry khi task đang in-progress." % (tid, m.get("status")))
    return m


# ---------- lệnh ----------
def search(query_tokens, rows):
    res = []
    for r in rows:
        if r["status"] == "removed":
            continue
        hay = tokens(" ".join([r["id"].split(":", 1)[1], r["name"], r["sig"], r["desc"], r["file"]]))
        sc = sum(1 for q in query_tokens if any(tmatch(q, h) for h in hay))
        if sc:
            res.append((sc, r))
    res.sort(key=lambda x: (-x[0], x[1]["id"]))
    return res


def cmd_find(a):
    q = tokens(" ".join(a.query))
    if not q:
        c.die("Nhập từ khóa.")
    res = search(q, all_rows())
    if a.kind:
        res = [x for x in res if x[1]["id"].startswith(a.kind + ":")]
    if not res:
        print("Không có mục nào khớp %s." % q)
        return
    for sc, r in res[: a.limit]:
        print("%s [%s] %s — %s (%s, khớp %d/%d)" % (r["id"], r["status"], r["file"] or "-", r["desc"], r["name"], sc, len(q)))


def jaccard(x, y):
    sx, sy = set(x), set(y)
    return len(sx & sy) / len(sx | sy) if sx | sy else 0.0


def only_feat_status(status):
    if status in ("in-progress", "partial"):
        c.die("Trạng thái '%s' chỉ dành cho loại feat (dẫn xuất); mục khác dùng planned/active/deprecated/removed." % status)


def no_manual_feat(rid: str):
    if kind_of(rid) == "feat":
        c.die("Mục feat: do 'registry.py sync-features' sinh từ PRD, epics.md và task; không ghi tay.")


def cmd_add(a):
    require_task(a.task)
    no_manual_feat(a.id)
    only_feat_status(a.status)
    pf = prefix_of(a.id)
    fname = FILES[pf][0]
    _, rows = parse_file(fname)
    cur = next((r for r in rows if r["id"] == a.id), None)
    stamp_cell = task_cell(a.task)
    if cur and cur["status"] == "planned":
        target = a.file or cur["file"]
        for r in all_rows():
            if r["id"] != a.id and r["status"] != "removed" and same_ns(kind_of(r["id"]), pf) and idname(r["id"]) == idname(a.id) and real_file(target) and r["file"] == target:
                c.die("Mục %s đã dùng cùng tên và file %s; không thể chuyển %s sang active." % (r["id"], target, a.id))
        cur.update({"status": a.status, "updated": stamp_cell})
        for k, v in (("name", a.name), ("sig", a.sig), ("desc", a.desc), ("file", a.file)):
            if v:
                cur[k] = v
        save_file(fname, rows)
        print("Đã chuyển %s: planned → %s" % (a.id, a.status))
        return finish(a.task)
    if cur:
        c.die("id '%s' đã tồn tại (%s). Dùng 'update' hoặc chọn tên khác." % (a.id, cur["status"]))
    if not (a.name and a.desc):
        c.die("Thiếu --name hoặc --desc.")
    nn = norm_name(a.name)
    for r in all_rows():
        if r["status"] == "removed" or not same_ns(kind_of(r["id"]), pf):
            continue
        same = norm_name(r["name"]) == nn or norm_name(idname(r["id"])) == norm_name(idname(a.id))
        if same:
            if ("@" in a.id) != ("@" in r["id"]):
                c.die("Đã có mục cùng tên: %s. Không trộn id có @feature với id không có @; dùng cùng một kiểu." % r["id"])
            if "@" in a.id and real_file(a.file) and real_file(r["file"]) and a.file != r["file"]:
                continue  # cùng tên ở feature/file khác, phân biệt bằng hậu tố @feature
            c.die("Đã có mục trùng tên: %s (%s). Tái sử dụng hoặc mở rộng mục đó; không tạo mới (id có @feature cần --file khác mục cũ)." % (r["id"], r["file"] or r["desc"]))
        sim = jaccard(tokens(a.name), tokens(r["name"]))
        if sim >= 0.5 and not a.distinct_reason:
            c.die("Mục tương tự đã có: %s (%s). Nếu khác thật, thêm --distinct-reason \"<vì sao khác>\"." % (r["id"], r["name"]))
    rows.append({"id": a.id, "name": a.name, "sig": a.sig or "-", "desc": a.desc + ((" (khác mục tương tự: %s)" % a.distinct_reason) if a.distinct_reason else ""), "file": a.file or "-", "status": a.status, "created": stamp_cell, "updated": stamp_cell})
    save_file(fname, rows)
    print("Đã thêm %s" % a.id)
    finish(a.task)


def cmd_update(a):
    require_task(a.task)
    no_manual_feat(a.id)
    only_feat_status(a.status)
    fname = FILES[prefix_of(a.id)][0]
    _, rows = parse_file(fname)
    cur = next((r for r in rows if r["id"] == a.id), None)
    if not cur:
        c.die("Không thấy %s." % a.id)
    for k, v in (("name", a.name), ("sig", a.sig), ("desc", a.desc), ("file", a.file), ("status", a.status)):
        if v:
            cur[k] = v
    cur["updated"] = task_cell(a.task)
    save_file(fname, rows)
    print("Đã sửa %s" % a.id)
    finish(a.task)


def cmd_remove(a):
    require_task(a.task)
    no_manual_feat(a.id)
    fname = FILES[prefix_of(a.id)][0]
    _, rows = parse_file(fname)
    cur = next((r for r in rows if r["id"] == a.id), None)
    if not cur:
        c.die("Không thấy %s." % a.id)
    cur["status"] = "removed"
    cur["desc"] += " (gỡ: %s)" % a.reason
    cur["updated"] = task_cell(a.task)
    save_file(fname, rows)
    print("Đã gỡ %s (giữ dòng, trạng thái removed)" % a.id)
    finish(a.task)


def release_task(tid: str, why: str):
    """Khi hủy task: mục do task tạo → removed; mục task đã chuyển planned→active → trả về planned."""
    n = 0
    for f in table_files():
        _, rows = parse_file(f)
        ch = False
        for r in rows:
            if r["status"] == "removed" or kind_of(r["id"]) == "feat":
                continue
            if "[%s]" % tid in r["created"]:
                r["status"] = "removed"
                r["desc"] += " (gỡ do hủy %s: %s)" % (tid, why)
                ch = True
                n += 1
            elif "[%s]" % tid in r["updated"] and r["status"] == "active" and not TASK_RE.search(r["created"]):
                r["status"] = "planned"
                ch = True
                n += 1
        if ch:
            save_file(f, rows)
    if n:
        index(note="hủy %s" % tid)
    return n


def counts():
    kinds = list(FILES)
    tab = {k: {s: 0 for s in STATUS} for k in kinds}
    for r in all_rows():
        k = r["id"].split(":", 1)[0]
        if k in tab and r["status"] in STATUS:
            tab[k][r["status"]] += 1
    return tab


def cmd_stats(a):
    print(stats_text())


def stats_text():
    tab = counts()
    lines = ["| Loại | " + " | ".join(STATUS) + " | Đang có (không tính removed) |", "|---|" + "---|" * (len(STATUS) + 1)]
    for k, v in tab.items():
        lines.append("| %s (`%s:`) | " % (KIND_LABEL[k], k) + " | ".join(str(v[st]) for st in STATUS) + " | %d |" % (sum(v.values()) - v["removed"]))
    return "\n".join(lines)


def index(note: str = ""):
    p = REG / "INDEX.md"
    if not p.exists():
        return
    s = p.read_text(encoding="utf-8")
    block = "<!-- stats:start -->\n_Cập nhật %s%s (script sinh, không sửa tay)._\n\n%s\n<!-- stats:end -->" % (c.stamp(), (" · " + note) if note else "", stats_text())
    s = re.sub(r"<!-- stats:start -->.*?<!-- stats:end -->", lambda m: block, s, flags=re.S)
    p.write_text(s, encoding="utf-8")


def finish(tid: str):
    index(note=tid)


def cmd_index(a):
    index()
    print("Đã sinh lại số liệu trong INDEX.md")


# ---------- kiểm lệch ----------
def allowed_extra():
    p = REG / "locations.md"
    out = []
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            m = re.match(r"^- cho phép: (\S+)", line)
            if m:
                out.append(m.group(1))
    return out


def scan_src():
    """Trả về (exports: list[(file, name, kind)], routes: list[file], tables: list[(file, name)], forbidden: list[path])."""
    src = c.ROOT / "src"
    exports, routes, tables, forb = [], [], [], []
    if not src.exists():
        return exports, routes, tables, forb
    extra = allowed_extra()
    for p in sorted(src.rglob("*")):
        rel = p.relative_to(c.ROOT).as_posix()
        if any(part in FORBIDDEN for part in rel.split("/")[1:-1]) or (p.is_file() and p.stem.lower() in FORBIDDEN):
            if not any(rel.startswith(e) for e in extra):
                forb.append(rel)
        if not p.is_file() or p.suffix not in (".ts", ".tsx") or ".test." in p.name or p.name.endswith(".d.ts"):
            continue
        parts = rel.split("/")
        text = p.read_text(encoding="utf-8", errors="ignore")
        if rel == "src/db/schema.ts":
            for m in re.finditer(r"pgTable\(\s*[\"'](\w+)[\"']", text):
                tables.append((rel, m.group(1)))
            continue
        if parts[:3] == ["src", "components", "ui"]:
            continue
        if p.name in ("route.ts", "page.tsx") and parts[1] == "app":
            routes.append(rel)
            continue
        kind = None
        if parts[1] == "lib":
            kind = "fn"
        elif parts[1] == "components" and len(parts) > 2 and parts[2] == "shared":
            kind = "cmp"
        elif parts[1] == "features" and len(parts) > 3:
            stem = p.stem
            kind = {"actions": "act", "queries": "fn", "logic": "fn", "constants": "const"}.get(stem)
        if kind:
            for m in EXPORT_RE.finditer(text):
                exports.append((rel, m.group(1), kind))
    return exports, routes, tables, forb


def check(verbose=True):
    errs, warns = [], []
    rows = all_rows()
    for r in rows:
        if r["status"] in ("active", "deprecated") and not (TASK_RE.search(r["created"]) or TASK_RE.search(r["updated"])):
            errs.append("%s: mục %s không trỏ tới task nào" % (r["_file"], r["id"]))
        for t in TASK_RE.findall(r["created"] + " " + r["updated"]):
            if c.get_meta(t) is None:
                errs.append("%s: %s trỏ tới task không tồn tại (%s)" % (r["_file"], r["id"], t))
        if r["status"] not in STATUS:
            errs.append("%s: trạng thái sai '%s' ở %s" % (r["_file"], r["status"], r["id"]))
    for r in rows:
        k = r["id"].split(":", 1)[0]
        if r["status"] == "planned" and k in CODE_KINDS + ("type",) and not re.fullmatch(r"[A-Za-z_]\w*", idname(r["id"])):
            warns.append("Mục planned %s có tên không phải tên export hợp lệ; không chuyển sang active được, hãy đổi id" % r["id"])
    if c.prd_file():
        errs += features_drift()
    exports, routes, tables, forb = scan_src()
    for f in forb:
        errs.append("Tên cấm (utils/helpers/common/misc…): %s — đặt theo docs/project-state/locations.md" % f)
    by_name = {}
    for r in rows:
        if r["status"] in ("active", "deprecated"):
            by_name.setdefault(idname(r["id"]), []).append(r)
    seen = {}
    for f, name, kind in exports:
        seen.setdefault(name, []).append(f)
        if not any(same_ns(kind_of(x["id"]), kind) and ("@" not in x["id"] or x["file"] == f) for x in by_name.get(name, [])):
            errs.append("Chưa đăng ký: %s:%s (%s) — chạy registry.py add" % (kind, name, f))
    for name, fs in seen.items():
        if len(set(fs)) > 1 and not any("@" in x["id"] for x in by_name.get(name, [])):
            warns.append("Trùng tên export '%s' ở nhiều file: %s — kiểm tra có trùng chức năng không" % (name, ", ".join(sorted(set(fs)))))
    route_files = {r["file"] for r in rows if kind_of(r["id"]) == "route" and r["status"] in ("active", "deprecated")}
    for f in routes:
        if f not in route_files:
            errs.append("Chưa đăng ký route: %s" % f)
    tbl_ids = {r["id"].split(":", 1)[1] for r in rows if r["id"].startswith("tbl:") and r["status"] in ("active", "deprecated")}
    for f, t in tables:
        if t not in tbl_ids:
            errs.append("Chưa đăng ký bảng: tbl:%s" % t)
    for r in rows:
        if r["status"] not in ("active", "deprecated"):
            continue
        k = r["id"].split(":", 1)[0]
        name = idname(r["id"])
        fp = r["file"]
        if k == "feat":
            continue  # dòng dẫn xuất (features.md), không gắn file mã nguồn
        if fp in ("-", ""):
            errs.append("Mục %s chưa có file" % r["id"])
            continue
        if k in ("feat",):
            continue
        p = c.ROOT / fp
        if not p.exists():
            errs.append("Mục %s trỏ file không tồn tại: %s" % (r["id"], fp))
            continue
        if k in CODE_KINDS and not re.search(r"export\s+(?:async\s+)?(?:function\*?|const|class|enum)\s+%s\b" % re.escape(name), p.read_text(encoding="utf-8", errors="ignore")):
            errs.append("Mục %s không còn được export trong %s" % (r["id"], fp))
        if k == "type" and not re.search(r"export\s+(?:type|interface)\s+%s\b" % re.escape(name), p.read_text(encoding="utf-8", errors="ignore")):
            errs.append("Mục %s không còn được export (type/interface) trong %s" % (r["id"], fp))
        if k == "tbl" and not re.search(r"pgTable\(\s*[\"']%s[\"']" % re.escape(name), p.read_text(encoding="utf-8", errors="ignore")):
            errs.append("Bảng %s không còn trong %s" % (r["id"], fp))
    if verbose:
        for w in warns:
            print("⚠ " + w)
        for e in errs:
            print("✗ " + e)
        if not errs:
            print("OK: registry khớp mã nguồn%s." % ("" if (c.ROOT / "src").exists() else " (chưa có src/)"))
    return errs, warns


FEATURES_PREAMBLE = """# Tính năng (cấp FR)

Mỗi dòng là một FR của PRD. Tên và mô tả lấy từ PRD, story lấy từ bảng phủ FR trong epics.md, trạng thái suy ra từ các task có trường `fr`: `planned` (chưa có task), `in-progress` (có task mở, chưa task nào done), `partial` (có task done nhưng còn task mở hoặc có story của FR chưa có task done), `active` (mọi story của FR có task done và không còn task mở). Do `scripts/work/registry.py sync-features` sinh; không ghi tay."""


def derive_features(existing=None):
    """Dòng features.md suy ra từ PRD + epics.md + task (không ghi file)."""
    frs = c.prd_frs()
    info = c.epic_info()
    tasks = [m for _, m, _ in c.all_tasks()]
    prd = c.prd_file()
    old = {r["id"]: r for r in (existing if existing is not None else parse_file("features.md")[1])}
    rows = []
    for fid, fr in sorted(frs.items(), key=lambda kv: int(kv[0].split("-")[1])):
        rid = "feat:" + fid
        stories = info["fr_story"].get(fid, [])
        mine = c.fr_tasks(fid, tasks)
        created = old[rid]["created"] if rid in old else "%s · kế hoạch · [prd.md](%s)" % (c.now().strftime("%Y-%m-%d"), os.path.relpath(prd, REG).replace(os.sep, "/"))
        if mine:
            last = sorted(mine, key=lambda m: int(m.get("id", "x-0").split("-")[1]))[-1]
            updated = "%s · [%s](%s)" % (last["created"], last["id"], os.path.relpath(c.find_task(last["id"]), REG).replace(os.sep, "/"))
        else:
            updated = created
        rows.append({"id": rid, "name": cell(fr["title"]), "sig": cell("%s · Story %s" % (fr["group"], ", ".join(stories) if stories else "—")), "desc": cell(fr["desc"] or fr["title"]), "file": "-", "status": c.fr_status(fid, tasks, info), "created": created, "updated": updated})
    return rows


def sync_features():
    rows = derive_features()
    if not rows:
        return
    (REG / "features.md").write_text(FEATURES_PREAMBLE + "\n", encoding="utf-8")
    save_file("features.md", rows)
    index()


def cmd_sync_features(a):
    sync_features()
    print("Đã sinh lại features.md (%d FR)." % len(derive_features()))


def features_drift():
    cur = {r["id"]: r for r in parse_file("features.md")[1]}
    want = {r["id"]: r for r in derive_features(list(cur.values()))}
    errs = []
    fs = c.epic_info()["fr_story"]
    for rid in want:
        if rid.split(":", 1)[1] not in fs:
            errs.append("%s không có trong bảng phủ FR của epics.md" % rid)
    for rid in sorted(set(want) - set(cur), key=lambda x: int(x.split("-")[1])):
        errs.append("%s có trong PRD nhưng thiếu trong features.md (chạy registry.py sync-features)" % rid)
    for rid in sorted(set(cur) - set(want)):
        errs.append("features.md có %s không còn trong PRD (chạy registry.py sync-features)" % rid)
    for rid in sorted(set(cur) & set(want), key=lambda x: int(x.split("-")[1])):
        for k, lb in (("name", "tên"), ("sig", "nhóm/story"), ("desc", "mô tả"), ("status", "trạng thái")):
            if cur[rid][k] != want[rid][k]:
                errs.append("%s lệch %s so với PRD/epics.md/task: '%s' ≠ '%s' (chạy registry.py sync-features)" % (rid, lb, cur[rid][k], want[rid][k]))
                break
    return errs


def declared_changes(body: str):
    """Đọc mục 10 của task: trả về (none_reason|None, [(dấu, id)])."""
    sec = c.section(body, c.H_REG)
    items = []
    none = None
    for ln in sec.splitlines():
        t = ln.strip()
        if t.startswith("none:"):
            none = t[5:].strip()
        m = re.match(r"^([+~-]) (\S+:\S+)", t)
        if m:
            items.append((m.group(1), m.group(2)))
    return none, items


def task_consistency(meta: dict, body: str):
    """Mục 10 khớp registry: mỗi id khai báo có mặt và mang id task; none thì không có dòng nào mang id task."""
    tid = meta["id"]
    rows = {r["id"]: r for r in all_rows()}
    errs = []
    none, items = declared_changes(body)
    if none is None and not items:
        errs.append("%s: mục 10 chưa khai báo thay đổi registry (hoặc 'none: lý do')." % tid)
    for sign, rid in items:
        r = rows.get(rid)
        if r is None:
            errs.append("%s: mục 10 khai báo %s %s nhưng registry không có." % (tid, sign, rid))
            continue
        # Registry chỉ nhớ task tạo và task sửa gần nhất: task đã done có thể bị task sau ghi đè, nên chỉ kiểm mục còn tồn tại.
        if meta.get("status") != "done" and "[%s]" % tid not in (r["created"] + r["updated"]):
            errs.append("%s: %s chưa được ghi bởi task này (dùng registry.py add/update/remove --task %s)." % (tid, rid, tid))
        if sign == "-" and r["status"] != "removed":
            errs.append("%s: %s khai báo gỡ nhưng trạng thái là %s." % (tid, rid, r["status"]))
        if meta.get("status") != "done" and sign in "+~" and r["status"] in ("removed",):
            errs.append("%s: %s đang removed nhưng khai báo %s." % (tid, rid, sign))
    declared = {rid for _, rid in items}
    for rid, r in rows.items():
        if "[%s]" % tid in (r["created"] + r["updated"]) and rid not in declared and r["status"] != "planned" and kind_of(rid) != "feat":
            errs.append("%s: registry có %s do task này ghi nhưng mục 10 chưa khai báo." % (tid, rid))
    return errs


def cmd_check(a):
    errs, _ = check()
    sys.exit(1 if errs else 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("find")
    f.add_argument("query", nargs="+")
    f.add_argument("--kind", choices=list(FILES))
    f.add_argument("--limit", type=int, default=15)
    f.set_defaults(fn=cmd_find)
    for name, fn in (("add", cmd_add), ("update", cmd_update), ("remove", cmd_remove)):
        s = sub.add_parser(name)
        s.add_argument("--task", required=True)
        s.add_argument("--id", required=True, help="dạng <loại>:<tên>, ví dụ fn:formatVnd; hậu tố @feature khi cùng tên ở nhiều feature (fn:getSummary@finance)")
        s.add_argument("--name")
        s.add_argument("--sig")
        s.add_argument("--desc")
        s.add_argument("--file")
        s.add_argument("--status", choices=STATUS, default="active" if name == "add" else None)
        if name == "add":
            s.add_argument("--distinct-reason")
        if name == "remove":
            s.add_argument("--reason", required=True)
        s.set_defaults(fn=fn)
    for name, fn in (("stats", cmd_stats), ("index", cmd_index), ("check", cmd_check), ("sync-features", cmd_sync_features)):
        sub.add_parser(name).set_defaults(fn=fn)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
