"""Thư viện dùng chung cho quy trình task (stdlib, tương thích Python 3.9)."""
from __future__ import annotations

import os
import re
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(os.environ.get("LM_ROOT") or Path(__file__).resolve().parents[2]).resolve()
ART = ROOT / "_bmad-output" / "implementation-artifacts"
WORK = ART / "work"
DEVLOG = ART / "dev-log"
CHANGELOG = ROOT / "CHANGELOG.md"
EPICS = ROOT / "_bmad-output" / "planning-artifacts" / "epics.md"
TEMPLATE = ROOT / "_bmad" / "custom" / "templates" / "task-template.md"
TZ = ZoneInfo("Asia/Ho_Chi_Minh")

TYPES = ("bug", "feat", "docs")
STATUSES = ("ready", "in-progress", "blocked", "review", "done", "cancelled")
TRANSITIONS = {
    "ready": {"in-progress", "cancelled"},
    "in-progress": {"blocked", "review", "cancelled"},
    "blocked": {"in-progress", "cancelled"},
    "review": {"in-progress", "done", "cancelled"},
    "done": set(),
    "cancelled": set(),
}
EVENTS = ("created", "started", "clarified", "blocked", "unblocked", "review", "done", "cancelled", "note")
H_DESC = "## 1. Mô tả"
H_RAW = "## 2. Yêu cầu thô"
H_QA = "## 3. Làm rõ"
H_ANALYSIS = "## 4. Phân tích và gợi ý"
H_DUP = "## 5. Đối chiếu trùng lặp"
H_TECH = "## 6. Mô tả kỹ thuật"
H_DESIGN = "## 6b. Thiết kế giao diện"
H_CONFIRM = "## 7. Xác nhận của người dùng"
H_CRIT = "## 8. Phạm vi và tiêu chí chấp nhận"
H_CHECK = "## 9. Checklist"
H_REG = "## 10. Thay đổi registry"
H_LOG = "## 11. Nhật ký task"
H_REPORT = "## 12. Kết quả và Report"
SECTIONS = (H_DESC, H_RAW, H_QA, H_ANALYSIS, H_DUP, H_TECH, H_CONFIRM, H_CRIT, H_CHECK, H_REG, H_LOG, H_REPORT)
RELATED_KINDS = ("relates", "duplicates", "follows", "fixes")
LIST_FIELDS = ("blocked_by", "related")
QUOTED_FIELDS = ("epic", "story", "title", "description", "blocked_reason")
CHANGELOG_SECTION = {"feat": "### Thêm", "bug": "### Sửa", "docs": "### Tài liệu"}
PLACEHOLDER_REPORT = "_Chưa hoàn thành."
REGISTRY_DIR = ROOT / "docs" / "project-state"
APPROVALS = ART / "approvals"
TOPICS_DOC = ROOT / "docs" / "phong-van-chu-de.md"
UI_VALUES = ("yes", "no")
SCREEN_WIDTHS = ("390", "768", "1280")
SCREEN_THEMES = ("light", "dark")
CODE_TYPES = ("feat", "bug")


def die(msg: str, code: int = 1) -> None:
    print("LỖI: " + msg, file=sys.stderr)
    sys.exit(code)


def now() -> datetime:
    return datetime.now(TZ)


def stamp() -> str:
    return now().strftime("%Y-%m-%d %H:%M")


def slugify(text: str) -> str:
    import unicodedata

    t = unicodedata.normalize("NFD", text.replace("đ", "d").replace("Đ", "D"))
    t = "".join(c for c in t if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:50] or "task"


def val(arg):
    """Giá trị tham số; '@đường/dẫn' nghĩa là đọc từ file."""
    if arg is None:
        return ""
    if arg.startswith("@"):
        p = Path(arg[1:])
        if not p.is_absolute():
            p = ROOT / p
        if not p.exists():
            die("Không thấy file: %s" % p)
        return p.read_text(encoding="utf-8").strip()
    return arg.strip()


# ---------- front matter ----------
def split_front(text: str):
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.S)
    if not m:
        return None, text
    meta = {}
    for line in m.group(1).splitlines():
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        v = v.strip()
        k = k.strip()
        if v.startswith("[") and v.endswith("]"):
            meta[k] = [x.strip() for x in v[1:-1].split(",") if x.strip()]
            continue
        if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
            v = v[1:-1]
        meta[k] = v
    return meta, m.group(2)


def join_front(meta: dict, body: str) -> str:
    def fmt(k, v):
        if isinstance(v, list):
            return "%s: [%s]" % (k, ", ".join(v))
        if k in QUOTED_FIELDS:
            return '%s: "%s"' % (k, str(v).replace('"', "'"))
        return "%s: %s" % (k, v)

    return "---\n" + "\n".join(fmt(k, v) for k, v in meta.items()) + "\n---\n" + body


def task_files():
    return sorted(WORK.glob("epic-*/story-*/*.md"))


def load(path: Path):
    meta, body = split_front(path.read_text(encoding="utf-8"))
    if meta is None:
        die("Thiếu front matter: %s" % path)
    return meta, body


def save(path: Path, meta: dict, body: str) -> None:
    path.write_text(join_front(meta, body), encoding="utf-8")


def find_task(task_id: str) -> Path:
    for p in task_files():
        if p.name.startswith(task_id + "-") or p.stem == task_id:
            return p
    die("Không thấy task '%s'." % task_id)


def next_number() -> int:
    nums = [0]
    for p in task_files():
        m = re.match(r"^(?:bug|feat|docs)-(\d{4})-", p.name)
        if m:
            nums.append(int(m.group(1)))
    return max(nums) + 1


# ---------- checklist ----------
def checklist_counts(body: str):
    sec = section(body, H_CHECK)
    done = len(re.findall(r"^\s*- \[[xX]\]", sec, re.M))
    todo = len(re.findall(r"^\s*- \[ \]", sec, re.M))
    return done, todo


def section(body: str, heading: str) -> str:
    start = body.find(heading)
    if start < 0:
        return ""
    rest = body[start + len(heading):]
    m = re.search(r"^## ", rest, re.M)
    return rest[: m.start()] if m else rest


def replace_section(body: str, heading: str, content: str) -> str:
    start = body.find(heading)
    if start < 0:
        die("Task thiếu mục '%s'." % heading)
    after = start + len(heading)
    m = re.search(r"^## ", body[after:], re.M)
    end = after + m.start() if m else len(body)
    return body[:after] + "\n" + content.strip() + "\n\n" + body[end:].lstrip("\n")


def append_to_section(body: str, heading: str, line: str) -> str:
    cur = section(body, heading).rstrip("\n")
    return replace_section(body, heading, cur.strip("\n") + "\n" + line)


# ---------- nhật ký ----------
def log_entry(task_id: str, event: str, text: str) -> None:
    if event not in EVENTS:
        die("Sự kiện không hợp lệ: %s (cho phép: %s)" % (event, ", ".join(EVENTS)))
    DEVLOG.mkdir(parents=True, exist_ok=True)
    f = DEVLOG / (now().strftime("%Y-%m") + ".md")
    if not f.exists():
        f.write_text("# Nhật ký phát triển %s\n" % now().strftime("%Y-%m"), encoding="utf-8")
    with f.open("a", encoding="utf-8") as fh:
        fh.write("\n## %s · %s · %s\n%s\n" % (stamp(), task_id, event, text.strip()))


def log_has_created(task_id: str) -> bool:
    for f in DEVLOG.glob("*.md"):
        if re.search(r"^## .* · %s · created$" % re.escape(task_id), f.read_text(encoding="utf-8"), re.M):
            return True
    return False


# ---------- chỉ mục ----------
def rebuild_index() -> None:
    """Sinh work/INDEX.md: nhóm theo epic rồi story (tiêu đề lấy từ epics.md nếu có)."""
    info = epic_info()
    groups = {}
    for p in task_files():
        meta, body = load(p)
        d, t = checklist_counts(body)
        groups.setdefault((meta.get("epic", ""), meta.get("story", "")), []).append((meta, "%d/%d" % (d, d + t), p.relative_to(WORK).as_posix()))

    def num(x):
        return tuple(int(v) for v in re.split(r"\D+", x) if v)

    out = ["# Chỉ mục task", "", "_File do script sinh; không sửa tay. Tra cứu: `python3 scripts/work/tasks.py find …`._", ""]
    if not groups:
        out.append("_Chưa có task._")
    last_epic = None
    for (e, st) in sorted(groups, key=lambda k: (num(k[0]), num(k[1]))):
        if e != last_epic:
            out += ["## Epic %s — %s" % (e, info["epics"].get(e, "(không có trong epics.md)")), ""]
            last_epic = e
        out += ["### Story %s — %s" % (st, info["stories"].get(st, {}).get("title", "(không có trong epics.md)")), "", "| Task | Loại | Trạng thái | Checklist | Yêu cầu | Tiêu đề |", "|---|---|---|---|---|---|"]
        for meta, ck, rel in sorted(groups[(e, st)], key=lambda x: x[0].get("id", "")):
            fr = ", ".join((meta.get("fr", []) or []) + (meta.get("phu", []) or [])) or "—"
            out.append("| [%s](%s) | %s | %s | %s | %s | %s |" % (meta.get("id", ""), rel, meta.get("type", ""), meta.get("status", ""), ck, fr, meta.get("title", "")))
        out.append("")
    (WORK / "INDEX.md").write_text("\n".join(out).rstrip("\n") + "\n", encoding="utf-8")


# ---------- đọc PRD và epics ----------
def prd_file():
    found = sorted((ROOT / "_bmad-output" / "planning-artifacts" / "prds").glob("*/prd.md"))
    return found[0] if found else None


def prd_frs():
    """{'FR-1': {'title', 'group', 'desc'}} đọc từ '#### FR-N: tên' dưới '### 4.x Nhóm' trong PRD."""
    f = prd_file()
    res = {}
    if not f:
        return res
    lines = f.read_text(encoding="utf-8").splitlines()
    group = ""
    fence = False
    for i, ln in enumerate(lines):
        if ln.lstrip().startswith("```"):
            fence = not fence
        if fence:
            continue
        m = re.match(r"^### 4\.\d+ (.+)$", ln)
        if m:
            group = m.group(1).strip()
            continue
        m = re.match(r"^#### (FR-\d+)\s*[:.—–-]\s*(.+)$", ln)
        if m:
            desc = ""
            for nxt in lines[i + 1:]:
                if nxt.strip():
                    desc = nxt.strip() if not nxt.startswith(("#", "**")) else ""
                    break
            res[m.group(1)] = {"title": m.group(2).strip(), "group": group, "desc": desc[:180]}
    return res


def epic_info():
    """{'epics': {'0': tên}, 'stories': {'0.1': {'epic','title'}}, 'fr_story': {'FR-1': ['1.3']}} đọc từ epics.md."""
    info = {"epics": {}, "stories": {}, "fr_story": {}, "req_story": {}}
    if not EPICS.exists():
        return info
    text = EPICS.read_text(encoding="utf-8")
    for m in re.finditer(r"^## Epic (\d+) — (.+)$", text, re.M):
        info["epics"][m.group(1)] = m.group(2).strip()
    for m in re.finditer(r"^### Story (\d+)\.(\d+) — (.+?)(?: \*\(.*\)\*)?$", text, re.M):
        info["stories"]["%s.%s" % (m.group(1), m.group(2))] = {"epic": m.group(1), "title": m.group(3).strip()}
    a = text.find("## Bản đồ phủ yêu cầu")
    if a >= 0:
        b = text.find("\n## ", a + 5)
        table = text[a: b if b > 0 else len(text)]
        for m in re.finditer(r"(FR-\d+)\s*\|\s*([^|\n]+?)\s*\|", table):
            ids = re.findall(r"\d+\.\d+", m.group(2))
            if ids and m.group(1) not in info["fr_story"]:
                info["fr_story"][m.group(1)] = ids
    a = text.find("## Bản đồ phủ NFR, AR và UX-DR")
    if a >= 0:
        b = text.find("\n## ", a + 5)
        for m in re.finditer(r"^\|\s*((?:NFR|AR|UX-DR)-?\d+)[^|]*\|([^|\n]+)\|", text[a: b if b > 0 else len(text)], re.M):
            ids = re.findall(r"\d+\.\d+", m.group(2))
            if ids and m.group(1) not in info["req_story"]:
                info["req_story"][m.group(1)] = ids
    return info


def story_reqs(story: str, info=None):
    """Mọi mã yêu cầu (FR, NFR, AR, UX-DR) phủ story, theo hai bảng phủ trong epics.md."""
    info = info or epic_info()
    out = {fr for fr, sts in info["fr_story"].items() if story in sts}
    out |= {rq for rq, sts in info["req_story"].items() if story in sts}
    return out


def check_phu(items):
    """Lỗi cho mã NFR/AR/UX-DR không có trong bảng phủ của epics.md."""
    rq = epic_info()["req_story"]
    return ["'%s' không có trong bảng phủ NFR/AR/UX-DR của epics.md" % x for x in items if x not in rq]


def check_fr(items):
    """Lỗi cho mã FR không có trong PRD."""
    frs = prd_frs()
    if items and not frs:
        return ["Không đọc được danh sách FR từ PRD (thiếu file hoặc sai định dạng '#### FR-n: tên')"]
    return ["FR '%s' không có trong PRD" % x for x in items if x not in frs]


def check_req_story(meta: dict):
    """Task epic 0 không mang yêu cầu; task epic 1–6: mỗi mã trong fr + phu phải thuộc story của task (bảng phủ epics.md)."""
    fr = meta.get("fr") or []
    phu = meta.get("phu") or []
    if not (fr or phu):
        return []
    if meta.get("epic") == "0":
        return ["task epic 0 không được mang yêu cầu (fr và phu phải là [])"]
    info = epic_info()
    errs = []
    for x in fr + phu:
        sts = info["fr_story"].get(x) or info["req_story"].get(x)
        if sts is None:
            errs.append("%s không có trong bảng phủ của epics.md" % x)
        elif meta.get("story") not in sts:
            errs.append("story %s của task không thuộc các story phủ %s (epics.md: %s)" % (meta.get("story"), x, ", ".join(sts)))
    return errs


def fr_tasks(fr_id: str, tasks):
    """Task đang tính cho một FR (bỏ task cancelled)."""
    return [m for m in tasks if fr_id in (m.get("fr") or []) and m.get("status") != "cancelled"]


def fr_status(fr_id: str, tasks=None, info=None):
    """planned · in-progress · partial · active, suy ra từ task (task cancelled bị bỏ qua)."""
    tasks = tasks if tasks is not None else [m for _, m, _ in all_tasks()]
    mine = fr_tasks(fr_id, tasks)
    open_ = [m for m in mine if m.get("status") != "done"]
    done = [m for m in mine if m.get("status") == "done"]
    if not mine:
        return "planned"
    if not done:
        return "in-progress"
    stories = (info or epic_info())["fr_story"].get(fr_id, [])
    if not stories:
        return "partial"  # FR không có trong bản đồ phủ: không thể xác định đủ story; check báo lỗi riêng
    covered = all(any(d.get("story") == st for d in done) for st in stories)
    return "active" if covered and not open_ else "partial"


def story_exists(story: str) -> bool:
    return story in epic_info()["stories"]


# ---------- tiện ích trạng thái ----------
def all_tasks():
    out = []
    for p in task_files():
        m, b = load(p)
        out.append((p, m, b))
    return out


def get_meta(task_id: str):
    for p, m, _ in all_tasks():
        if m.get("id") == task_id:
            return m
    return None


def in_progress_tasks(exclude: str = ""):
    return [m for _, m, _ in all_tasks() if m.get("status") == "in-progress" and m.get("id") != exclude]


def open_blockers(meta: dict):
    res = []
    for bid in meta.get("blocked_by", []) or []:
        m = get_meta(bid)
        if m is None or m.get("status") != "done":
            res.append(bid)
    return res


def check_refs(items, with_kind: bool = False):
    """Trả về danh sách lỗi cho id (và loại quan hệ) không hợp lệ."""
    errs = []
    for it in items:
        tid, _, kind = it.partition(":")
        if with_kind and kind not in RELATED_KINDS:
            errs.append("quan hệ '%s' sai (cho phép: %s)" % (it, ", ".join(RELATED_KINDS)))
        if get_meta(tid) is None:
            errs.append("task '%s' không tồn tại" % tid)
    return errs


# ---------- phê duyệt kiểm chứng được (do hook UserPromptSubmit ghi) ----------
def design_files(design_dir):
    """Danh sách (tên tương đối, bytes) của thư mục thiết kế, sắp xếp cố định; bỏ thư mục screens/ (ảnh chụp sau khi code)."""
    if not design_dir:
        return []
    root = Path(design_dir)
    out = []
    for f in sorted(root.rglob("*")):
        rel = f.relative_to(root).as_posix()
        if f.is_file() and not rel.startswith("screens/"):
            out.append((rel, f.read_bytes()))
    return out


def approval_code(parts: dict, design_dir=None) -> str:
    """Mã 8 ký tự hex gắn với NỘI DUNG task và thiết kế; đổi bất kỳ chữ nào thì mã đổi, phải duyệt lại."""
    import hashlib
    import json

    h = hashlib.sha256()
    h.update(json.dumps(parts, sort_keys=True, ensure_ascii=False).encode("utf-8"))
    for rel, data in design_files(design_dir):
        h.update(b"\0" + rel.encode("utf-8") + b"\0")
        h.update(data)
    return h.hexdigest()[:8]


# Tin mang một trong các dấu này không phải do người dùng gõ: bỏ CẢ tin, kể cả khi trong đó có thẻ đóng giả.
NOT_USER_MARKS = re.compile(
    r"(?i)<\s*/?\s*(?:cross-session-message|agent-message|task-notification|side-sessions-event|ci-monitor-event)\b"
    r"|\[SYSTEM NOTIFICATION - NOT USER INPUT\]"
)
REMINDER_BLOCK = re.compile(r"(?is)<system-reminder\b[^>]*>.*?</system-reminder\s*>")
REMINDER_TAG = re.compile(r"(?i)<\s*/?\s*system-reminder\b")
APPROVAL_LINE = re.compile(r"(?i)\s*(?:duyệt|duyet)\s+([0-9a-f]{8})\s*\.?\s*")


def approval_codes(text: str) -> list:
    """Các mã được duyệt hợp lệ trong một tin: mỗi mã đứng riêng một dòng `duyệt <mã>`, ngoài mọi thẻ hệ thống.

    Dùng chung cho hook (khi ghi) và find_approval (khi đọc bản ghi đã lưu). Đây là lọc theo nội dung:
    nguồn gửi tin không mang dấu nào ở trên thì không phân biệt được với người dùng.
    """
    if not isinstance(text, str) or NOT_USER_MARKS.search(text):
        return []
    rest = REMINDER_BLOCK.sub("\n", text)
    if REMINDER_TAG.search(rest):  # thẻ lẻ (không đóng, hoặc có thẻ đóng giả): không tách được an toàn
        return []
    found = (APPROVAL_LINE.fullmatch(line) for line in rest.splitlines())
    return list(dict.fromkeys(m.group(1).lower() for m in found if m))


def find_approval(code: str):
    """Bản ghi phê duyệt (dict) hợp lệ mới nhất cho mã; None nếu không có. Bản ghi không qua approval_codes bị bỏ qua."""
    import json

    found = None
    if APPROVALS.exists():
        for f in sorted(APPROVALS.glob("20*.jsonl")):
            for ln in f.read_text(encoding="utf-8").splitlines():
                try:
                    rec = json.loads(ln)
                except ValueError:
                    continue
                if isinstance(rec, dict) and rec.get("code") == code and code in approval_codes(rec.get("text")):
                    found = rec
    return found


# ---------- phỏng vấn đủ sâu ----------
def interview_rules():
    """Đọc khối JSON trong docs/phong-van-chu-de.md: {'feat': {'rounds': 2, 'topics': [...]}, ..., 'ui': {...}}."""
    import json

    if not TOPICS_DOC.exists():
        die("Thiếu %s (danh sách chủ đề phỏng vấn bắt buộc)." % TOPICS_DOC.relative_to(ROOT))
    m = re.search(r"```json\n(.*?)\n```", TOPICS_DOC.read_text(encoding="utf-8"), re.S)
    if not m:
        die("%s thiếu khối ```json chủ đề." % TOPICS_DOC.relative_to(ROOT))
    return json.loads(m.group(1))


def parse_qa(text: str):
    """Bảng '| Vòng | Chủ đề | Câu hỏi | Trả lời |' -> danh sách (vòng, chủ đề, câu hỏi, trả lời)."""
    rows = []
    for ln in text.splitlines():
        if not ln.strip().startswith("|"):
            continue
        cells = [x.strip() for x in ln.strip().strip("|").split("|")]
        if len(cells) != 4 or set("".join(cells)) <= set("-: "):
            continue
        if cells[0].lower() in ("vòng", "vong"):
            continue
        rows.append(tuple(cells))
    return rows


def check_interview(qa: str, ty: str, ui: str):
    """Lỗi nếu thiếu số vòng hoặc chủ đề bắt buộc của loại task (và của giao diện nếu ui=yes)."""
    rules = interview_rules()
    base = rules.get(ty) or {}
    need_rounds = base.get("rounds", 1)
    topics = list(base.get("topics", []))
    if ui == "yes":
        need_rounds = max(need_rounds, rules.get("ui", {}).get("rounds", need_rounds))
        topics += rules.get("ui", {}).get("topics", [])
    rows = parse_qa(qa)
    errs = []
    if not rows:
        return ["Làm rõ (qa) phải là bảng '| Vòng | Chủ đề | Câu hỏi | Trả lời |' có ít nhất một dòng."]
    for r in rows:
        if not all(r):
            errs.append("Dòng làm rõ thiếu ô (vòng/chủ đề/câu hỏi/trả lời): %s" % "|".join(r)[:60])
    rounds = {r[0] for r in rows}
    if len(rounds) < need_rounds:
        errs.append("Phỏng vấn mới có %d vòng, loại '%s'%s cần ≥ %d vòng." % (len(rounds), ty, " có giao diện" if ui == "yes" else "", need_rounds))
    have = {r[1].strip().lower() for r in rows}
    missing = [t for t in topics if t.lower() not in have]
    if missing:
        errs.append("Thiếu chủ đề phỏng vấn bắt buộc: %s (ghi 'Không áp dụng: <lý do>' ở ô trả lời nếu không liên quan)." % "; ".join(missing))
    return errs
