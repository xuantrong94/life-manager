#!/usr/bin/env python3
"""Kiểm thử quy trình trong thư mục tạm: python3 scripts/work/test_workflow.py"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
REAL = HERE.parents[1]
DUP_OK = "| mục cũ | ý định | giống/khác | mức | quyết định | lý do | nguyên văn |\n|---|---|---|---|---|---|---|\n| fn:formatVnd | định dạng tiền | giống | cao | Tái sử dụng | đã có | ok dùng lại |"
LONG = "Đã làm đủ mọi việc theo checklist, kiểm thử đạt, không lệch kế hoạch, không còn việc."


def run(script, *args, stdin=None):
    return subprocess.run([sys.executable, str(HERE / script), *args], input=stdin, capture_output=True, text=True, env=os.environ)


class Base(unittest.TestCase):
    PRD_REL = "_bmad-output/planning-artifacts/prds/prd-test/prd.md"
    PRD = """## 4. Tính năng

### 4.1 Tài khoản
#### FR-1: Đăng nhập
Người dùng đăng nhập bằng email.
#### FR-2: Cách ly
Chỉ đọc dữ liệu của mình.

### 4.5 Thu chi
#### FR-11: Mục lịch gộp
Hóa đơn hiện trên lịch.
"""
    EPICS = """## Bản đồ phủ yêu cầu

| FR | Story | FR | Story |
|---|---|---|---|
| FR-1 | 1.3 | FR-2 | 1.4 |
| FR-11 | 3.8, 4.9 (một phần) | | |

## Bản đồ phủ NFR, AR và UX-DR

| Yêu cầu | Story |
|---|---|
| NFR-1 Mobile-first | 1.5 |
| AR1 | 1.1 |
| AR12 | 1.1 |

## Epic 0 — Quy trình
### Story 0.1 — A
### Story 0.2 — B
## Epic 1 — Nền tảng
### Story 1.1 — Khởi tạo
Là lập trình viên, tôi có dự án chạy được. *Phủ: AR1, AR12.*
### Story 1.3 — Đăng nhập *(FR-1)*
### Story 1.4 — Cách ly *(FR-2)*
### Story 1.5 — Khung giao diện *(không FR)*
Là người dùng, tôi có khung điều hướng. *Phủ: NFR-1.*
## Epic 3 — Thu chi
### Story 3.8 — Hóa đơn *(FR-11)*
## Epic 4 — Thói quen
### Story 4.9 — Bài tập *(FR-11)*
"""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        os.environ["LM_ROOT"] = str(self.tmp)
        for rel in ("_bmad/custom/templates/task-template.md", "CHANGELOG.md"):
            (self.tmp / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(REAL / rel, self.tmp / rel)
        shutil.copytree(REAL / "docs/project-state", self.tmp / "docs/project-state")
        # registry thật có thể trích task của dự án thật; trong thư mục tạm các task đó không tồn tại
        for f in (self.tmp / "docs/project-state").glob("*.md"):
            f.write_text(re.sub(r"\b(?:bug|feat|docs)-\d{4}\b", "seed-0000", f.read_text(encoding="utf-8")), encoding="utf-8")
        for rel, text in ((self.PRD_REL, self.PRD), ("_bmad-output/planning-artifacts/epics.md", self.EPICS)):
            (self.tmp / rel).parent.mkdir(parents=True, exist_ok=True)
            (self.tmp / rel).write_text(text, encoding="utf-8")
        run("registry.py", "sync-features")  # features.md khớp dữ liệu thử, không phụ thuộc PRD thật
        for d, body in (("001-x", "# s\n## Clarifications\n- Q: a? A: b\n"), ("002-y", "# s without clarify\n")):
            (self.tmp / "specs" / d).mkdir(parents=True)
            (self.tmp / "specs" / d / "spec.md").write_text(body, encoding="utf-8")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def new(self, *extra, spec="specs/001-x", ty="feat", title="Khởi tạo dự án", ok=True, regc="none: không đổi registry", dup="Không có: tiền, ngày", epic="1", story="1.3", fr="FR-1", phu="", **kw):
        a = ["--type", ty, "--epic", epic, "--epic-slug", "nen tang", "--story", story, "--story-slug", "khoi tao", "--title", title,
             "--description", kw.get("description", "Tạo khung dự án."), "--raw", "tạo dự án", "--qa", "Q: a? A: b", "--analysis", "ok", "--dup", dup,
             "--tech", "dùng lib/money.ts", "--confirmation", "ok làm đi", "--criteria", "chạy được", "--checklist", "- [ ] việc 1\n- [ ] việc 2",
             "--registry-changes", regc, "--speckit-dir", spec]
        if fr:
            a += ["--fr", fr]
        if phu:
            a += ["--phu", phu]
        if ok:
            a += ["--interview-done", "--registry-checked", "--confirmed-by-user"]
        return run("new_task.py", *a, *extra)

    def mk(self, ty="feat", **kw):
        r = self.new(ty=ty, **kw)
        self.assertEqual(r.returncode, 0, r.stderr)
        return r

    def go(self, tid, *a):
        return run("set_status.py", tid, *a)

    def close(self, tid, **o):
        args = ["--report", o.get("report", LONG), "--review-summary", "Review xanh, không phát hiện.", "--open-findings", str(o.get("open", 0)), "--summary", "Xong việc"]
        return run("close_task.py", tid, *args)

    def finish(self, tid):
        self.assertEqual(self.go(tid, "in-progress").returncode, 0)
        self.assertEqual(self.go(tid, "--tick", "1", "2").returncode, 0)
        r = self.go(tid, "review")
        self.assertEqual(r.returncode, 0, r.stderr)


class Gate(Base):
    def test_gate(self):
        base = lambda **k: self.new(**k)
        self.assertIn("phỏng vấn", self.new(ok=False).stderr)
        self.assertIn("registry", self.new("--interview-done", ok=False).stderr)
        self.assertIn("xác nhận", self.new("--interview-done", "--registry-checked", ok=False).stderr)
        self.assertIn("làm rõ", base(spec="specs/002-y").stderr)
        self.assertNotEqual(base(spec="specs/999").returncode, 0)
        self.assertIn("200", base(description="x" * 201).stderr)
        self.assertIn("7 cột", base(dup="| a | b |\n|---|---|\n| c | d |").stderr)
        self.assertIn("Quyết định", base(dup=DUP_OK.replace("Tái sử dụng", "Có thể")).stderr)
        self.assertIn("Mục 10", base(regc="làm gì đó").stderr)
        self.assertIn("không tồn tại", self.new("--blocked-by", "feat-9999").stderr)
        self.assertFalse(list((self.tmp / "_bmad-output").glob("implementation-artifacts/work/epic-*")))
        self.assertEqual(base(dup=DUP_OK).returncode, 0)


class Lifecycle(Base):
    def test_full(self):
        self.mk()
        tid = "feat-0001"
        self.assertEqual(run("validate.py").returncode, 0)
        log = list((self.tmp / "_bmad-output/implementation-artifacts/dev-log").glob("20*.md"))
        self.assertTrue(log and "feat-0001 · created" in log[0].read_text(encoding="utf-8"))
        self.assertIn("chỉ được", self.go(tid, "review").stderr)  # ready → review sai
        self.assertNotEqual(self.go(tid, "done").returncode, 0)
        self.assertEqual(self.go(tid, "in-progress").returncode, 0)
        self.assertNotEqual(self.go(tid, "blocked").returncode, 0)
        self.assertEqual(self.go(tid, "blocked", "--note", "chờ quyết định").returncode, 0)
        self.assertNotEqual(self.go(tid, "in-progress").returncode, 0)  # cần --note
        self.assertEqual(self.go(tid, "in-progress", "--note", "đã có quyết định").returncode, 0)
        self.assertIn("Checklist chưa xong", self.go(tid, "review").stderr)
        self.assertEqual(self.go(tid, "--tick", "1", "2").returncode, 0)
        self.assertEqual(self.go(tid, "review").returncode, 0)
        self.assertIn("phát hiện mở", self.close(tid, open=1).stderr)
        self.assertIn("quá ngắn", self.close(tid, report="ngắn").stderr)
        self.assertEqual(self.go(tid, "in-progress", "--note", "sửa phát hiện review").returncode, 0)
        self.assertEqual(self.go(tid, "review").returncode, 0)
        r = self.close(tid)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("- Xong việc (feat-0001)", (self.tmp / "CHANGELOG.md").read_text(encoding="utf-8"))
        self.assertEqual(run("validate.py").returncode, 0)
        self.assertIn("không chuyển được nữa", self.go(tid, "in-progress").stderr)  # done là cuối
        self.assertNotEqual(self.go(tid, "cancelled", "--by-user", "hủy", "--note", "x").returncode, 0)

    def test_single_in_progress_and_blockers(self):
        self.mk(title="A")
        self.mk(title="B")
        self.assertEqual(self.go("feat-0001", "in-progress").returncode, 0)
        self.assertIn("chỉ 1 task", self.go("feat-0002", "in-progress").stderr)
        r = self.new("--blocked-by", "feat-0001", "--related", "feat-0002:relates", title="C")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(self.go("feat-0001", "--tick", "1", "2").returncode, 0)
        self.assertEqual(self.go("feat-0001", "review").returncode, 0)
        self.assertIn("chặn chưa done", self.go("feat-0003", "in-progress").stderr)
        self.assertEqual(self.close("feat-0001").returncode, 0)
        self.assertEqual(self.go("feat-0003", "in-progress").returncode, 0)
        self.assertNotEqual(self.new("--related", "feat-0002:khac", title="D").returncode, 0)

    def test_cancel(self):
        self.mk()
        self.assertIn("--by-user", self.go("feat-0001", "cancelled", "--note", "x").stderr)
        self.assertEqual(self.go("feat-0001", "cancelled", "--by-user", "Hủy task này đi", "--note", "không cần nữa").returncode, 0)
        self.assertIn("không chuyển được nữa", self.go("feat-0001", "in-progress").stderr)


class Lookup(Base):
    def row(self, fid):
        for ln in (self.tmp / "docs/project-state/features.md").read_text(encoding="utf-8").splitlines():
            if ln.startswith("| feat:%s |" % fid):
                return ln
        return ""

    def prd(self, add=None):
        f = self.tmp / self.PRD_REL
        if add:
            f.write_text(f.read_text(encoding="utf-8") + add, encoding="utf-8")
        return f

    def test_fr_rules(self):
        self.assertIn("ít nhất một mã", self.new(fr="").stderr)  # epic 1 cần fr hoặc phu
        self.assertIn("không có trong PRD", self.new(fr="FR-999").stderr)
        self.assertIn("không thuộc các story phủ FR-1", self.new(story="1.4").stderr)  # story không thuộc FR
        self.assertIn("không được mang yêu cầu", self.new(epic="0", story="0.1", fr="FR-1").stderr)
        self.assertNotEqual(self.new("--allow-unknown-story", epic="00", story="00.1", fr="").returncode, 0)  # epic '00' không là đường vòng
        r = self.new(epic="0", story="0.1", fr="", title="Quy trình")  # epic 0 được rỗng
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(run("validate.py").returncode, 0)

    def test_find_show_index(self):
        self.mk(epic="1", story="1.3", fr="FR-1", title="Đăng nhập email")
        self.mk(epic="0", story="0.1", fr="", ty="docs", title="Gỡ số liệu cứng")
        find = lambda *a: run("tasks.py", "find", *a).stdout
        self.assertIn("feat-0001", find("--story", "1.3"))
        self.assertNotIn("docs-0002", find("--story", "1.3"))
        self.assertIn("feat-0001", find("--fr", "FR-1"))
        self.assertIn("docs-0002", find("--type", "docs"))
        self.assertIn("docs-0002", find("so", "lieu", "cung"))  # từ khóa không dấu
        self.assertIn("feat-0001", find("--status", "ready"))
        self.assertIn("Không có task nào khớp", find("--story", "9.9"))
        self.assertIn("Checklist: 0/2", run("tasks.py", "show", "feat-0001").stdout)
        index = self.tmp / "_bmad-output/implementation-artifacts/work/INDEX.md"
        idx = index.read_text(encoding="utf-8")
        self.assertIn("## Epic 0 —", idx)
        self.assertIn("### Story 1.3 —", idx)
        self.assertLess(idx.index("## Epic 0"), idx.index("## Epic 1"))
        index.unlink()  # log.py phải tự sinh lại INDEX
        self.assertEqual(run("log.py", "feat-0001", "note", "thử").returncode, 0)
        self.assertTrue(index.exists())

    def test_fr_status_flow(self):
        self.assertIn("| planned |", self.row("FR-1"))
        self.mk(epic="1", story="1.3", fr="FR-1")
        self.assertIn("| in-progress |", self.row("FR-1"))
        self.finish("feat-0001")
        self.assertEqual(self.close("feat-0001").returncode, 0)
        self.assertIn("| active |", self.row("FR-1"))  # FR-1 chỉ có story 1.3
        # FR-11 có 2 story (3.8, 4.9): xong một (còn task mở ở story kia) → partial; xong cả hai → active
        self.mk(epic="3", story="3.8", fr="FR-11", title="Hóa đơn trên lịch")
        self.mk(epic="4", story="4.9", fr="FR-11", title="Bài tập trên lịch")
        self.finish("feat-0002")
        self.assertEqual(self.close("feat-0002").returncode, 0)
        self.assertIn("| partial |", self.row("FR-11"))
        self.finish("feat-0003")
        self.assertEqual(self.close("feat-0003").returncode, 0)
        self.assertIn("| active |", self.row("FR-11"))
        # task bị hủy không tính
        self.mk(epic="1", story="1.4", fr="FR-2", title="Cách ly")
        self.assertIn("| in-progress |", self.row("FR-2"))
        r = run("set_status.py", "feat-0004", "cancelled", "--by-user", "hủy đi", "--note", "x")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("| planned |", self.row("FR-2"))
        self.assertEqual(run("registry.py", "check").returncode, 0)
        # số liệu INDEX của registry theo dõi trạng thái feat (2 FR active, 1 planned... đếm lại sau sync)
        idx = (self.tmp / "docs/project-state/INDEX.md").read_text(encoding="utf-8")
        self.assertIn("| Tính năng (`feat:`) | 1 | 0 | 0 | 2 |", idx)

    def test_drift_and_robustness(self):
        feats = self.tmp / "docs/project-state/features.md"
        before = feats.read_text(encoding="utf-8")
        run("registry.py", "sync-features")
        self.assertEqual(before, feats.read_text(encoding="utf-8"))  # idempotent
        # PRD thêm FR chưa đồng bộ và chưa có story → bị bắt
        self.prd("\n#### FR-43: Thử\nMô tả thử.\n")
        r = run("registry.py", "check")
        self.assertEqual(r.returncode, 1)
        self.assertIn("FR-43", r.stdout)
        self.assertIn("không có trong bảng phủ", r.stdout)
        # mô tả chứa dấu | và khoảng trắng cuối không gây lệch vĩnh viễn
        self.prd("\n#### FR-44 — Có gạch đứng\nMột | hai | ba   \n")
        run("registry.py", "sync-features")
        self.assertNotIn("lệch", run("registry.py", "check").stdout)
        # PRD vắng → sync không ghi đè features.md
        keep = feats.read_text(encoding="utf-8")
        self.prd().unlink()
        run("registry.py", "sync-features")
        self.assertEqual(keep, feats.read_text(encoding="utf-8"))

    def test_phu_rules(self):
        # story không FR nêu mã NFR/AR/UX-DR thuộc story → tạo được
        r = self.new(epic="1", story="1.1", fr="", phu="AR1,AR12", title="Khởi tạo dự án")
        self.assertEqual(r.returncode, 0, r.stderr)
        # mã không có trong bảng phủ, mã không thuộc story, epic 0 mang phu, FR không thuộc story
        self.assertIn("không có trong bảng phủ", self.new(epic="1", story="1.1", fr="", phu="AR9").stderr)
        self.assertIn("không thuộc các story phủ AR1", self.new(epic="1", story="1.3", fr="FR-1", phu="AR1").stderr)
        self.assertIn("không được mang yêu cầu", self.new(epic="0", story="0.1", fr="", phu="AR1").stderr)
        self.assertEqual(run("validate.py").returncode, 0)
        find = lambda *a: run("tasks.py", "find", *a).stdout
        self.assertIn("feat-0001", find("--phu", "AR1"))
        self.assertIn("feat-0001", find("--phu", "AR12", "--story", "1.1"))
        self.assertNotIn("feat-0001", find("--phu", "AR9"))
        self.assertNotIn("feat-0001", find("--phu", "AR1", "--story", "1.3"))
        idx = (self.tmp / "_bmad-output/implementation-artifacts/work/INDEX.md").read_text(encoding="utf-8")
        self.assertIn("AR1, AR12", idx)

    def test_task_story_consistency(self):
        self.mk()
        f = next((self.tmp / "_bmad-output/implementation-artifacts/work").glob("epic-*/story-*/feat-0001-*.md"))
        txt = f.read_text(encoding="utf-8")
        f.write_text(txt.replace('epic: "1"', 'epic: "0"').replace('fr: [FR-1]', 'fr: []'), encoding="utf-8")  # sửa tay: epic 0 nhưng story 1.3
        out = run("validate.py").stdout
        self.assertIn("không thuộc epic 0", out)
        f.write_text(txt.replace('story: "1.3"', 'story: "1.9"'), encoding="utf-8")  # story không có trong epics.md
        self.assertIn("không có trong epics.md", run("validate.py").stdout)

    def test_epics_errors(self):
        self.assertEqual(run("validate.py").returncode, 0)
        epics = self.tmp / "_bmad-output/planning-artifacts/epics.md"
        base = epics.read_text(encoding="utf-8")
        # story epic 1–6 không phủ yêu cầu nào
        epics.write_text(base.replace("### Story 4.9 — Bài tập *(FR-11)*", "### Story 4.9 — Bài tập *(FR-11)*\n### Story 4.10 — Không phủ"), encoding="utf-8")
        r = run("validate.py")
        self.assertEqual(r.returncode, 1)
        self.assertIn("Story 4.10 không phủ yêu cầu nào", r.stdout)
        # chú thích tiêu đề lệch bảng phủ
        epics.write_text(base.replace("### Story 1.4 — Cách ly *(FR-2)*", "### Story 1.4 — Cách ly *(FR-1)*"), encoding="utf-8")
        out = run("validate.py").stdout
        self.assertIn("Story 1.4 ghi FR-1", out)
        self.assertIn("bảng phủ có FR-2 cho Story 1.4", out)
        # dòng Phủ lệch bảng
        epics.write_text(base.replace("*Phủ: AR1, AR12.*", "*Phủ: AR1.*"), encoding="utf-8")
        self.assertIn("bảng phủ có AR12 cho Story 1.1", run("validate.py").stdout)
        # gate chuyển trạng thái không bị chặn bởi lỗi epics (chỉ validate.py kiểm)
        epics.write_text(base.replace("### Story 4.9 — Bài tập *(FR-11)*", "### Story 4.9 — Bài tập *(FR-11)*\n### Story 4.10 — Không phủ"), encoding="utf-8")
        self.mk()
        self.assertEqual(self.go("feat-0001", "in-progress").returncode, 0)

    def test_feat_rows_not_manual(self):
        self.mk()
        self.go("feat-0001", "in-progress")
        r = run("registry.py", "add", "--task", "feat-0001", "--id", "feat:FR-99", "--name", "x", "--desc", "d")
        self.assertIn("sync-features", r.stderr)
        r = run("registry.py", "add", "--task", "feat-0001", "--id", "fn:zz", "--name", "zz", "--desc", "d", "--status", "partial")
        self.assertIn("chỉ dành cho loại feat", r.stderr)


class Registry(Base):
    def test_find_add_check(self):
        r = run("registry.py", "find", "tiền", "vnd")
        self.assertIn("fn:formatVnd", r.stdout)
        self.mk(regc="+ fn:formatVnd")
        tid = "feat-0001"
        reg = lambda *a: run("registry.py", *a)
        self.assertIn("in-progress", reg("add", "--task", tid, "--id", "fn:x", "--name", "x", "--desc", "d").stderr)
        self.assertEqual(self.go(tid, "in-progress").returncode, 0)
        # đặt mã nguồn và đăng ký (chuyển planned → active)
        (self.tmp / "src/lib").mkdir(parents=True)
        (self.tmp / "src/lib/money.ts").write_text("export function formatVnd(n: number) { return String(n) }\n", encoding="utf-8")
        self.assertEqual(reg("check").returncode, 1)  # chưa đăng ký export (planned không tính)
        r = reg("add", "--task", tid, "--id", "fn:formatVnd", "--file", "src/lib/money.ts")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(reg("check").returncode, 0, reg("check").stdout)
        # trùng tên và tương tự
        r = reg("add", "--task", tid, "--id", "fn:formatVnd2", "--name", "formatVnd", "--desc", "d", "--file", "src/lib/a.ts")
        self.assertIn("trùng tên", r.stderr)
        r = reg("add", "--task", tid, "--id", "fn:formatVndLong", "--name", "formatVndLong", "--desc", "d", "--file", "src/lib/a.ts")
        self.assertIn("distinct-reason", r.stderr)
        # thư mục cấm và export chưa đăng ký
        (self.tmp / "src/utils").mkdir()
        (self.tmp / "src/utils/date.ts").write_text("export const x = 1\n", encoding="utf-8")
        out = reg("check").stdout
        self.assertIn("Tên cấm", out)
        shutil.rmtree(self.tmp / "src/utils")
        (self.tmp / "src/lib/dates.ts").write_text("export function toDay() {}\n", encoding="utf-8")
        self.assertIn("Chưa đăng ký: fn:toDay", reg("check").stdout)
        os.remove(self.tmp / "src/lib/dates.ts")
        # review/đóng được vì mục 10 khớp registry
        self.assertEqual(self.go(tid, "--tick", "1", "2").returncode, 0)
        self.assertEqual(self.go(tid, "review").returncode, 0)
        self.assertEqual(self.close(tid).returncode, 0)
        # mã bị xóa → check bắt
        os.remove(self.tmp / "src/lib/money.ts")
        self.assertIn("không tồn tại", reg("check").stdout)
        self.assertIn("Số liệu", (self.tmp / "docs/project-state/INDEX.md").read_text(encoding="utf-8"))

    def test_undeclared_registry_blocks_review(self):
        self.mk()  # none: nhưng sẽ ghi registry
        tid = "feat-0001"
        self.go(tid, "in-progress")
        (self.tmp / "src/lib").mkdir(parents=True)
        (self.tmp / "src/lib/m.ts").write_text("export function zzz() {}\n", encoding="utf-8")
        run("registry.py", "add", "--task", tid, "--id", "fn:zzz", "--name", "zzz", "--desc", "mô tả", "--file", "src/lib/m.ts")
        self.go(tid, "--tick", "1", "2")
        self.assertIn("chưa khai báo", self.go(tid, "review").stderr)

    def test_cancel_reverts_planned(self):
        self.mk(regc="+ fn:formatVnd")
        self.go("feat-0001", "in-progress")
        run("registry.py", "add", "--task", "feat-0001", "--id", "fn:formatVnd", "--file", "src/lib/money.ts")
        self.assertIn("[active]", run("registry.py", "find", "formatVnd").stdout)
        self.go("feat-0001", "cancelled", "--by-user", "Hủy giúp tôi", "--note", "bỏ")
        self.assertIn("[planned]", run("registry.py", "find", "formatVnd").stdout)

    def test_type_and_scoped_ids(self):
        self.mk(regc="+ type:CalendarItem\n+ fn:getSummary@finance\n+ fn:getSummary@habits")
        tid = "feat-0001"
        reg = lambda *a: run("registry.py", *a)
        self.go(tid, "in-progress")
        (self.tmp / "src/lib").mkdir(parents=True)
        (self.tmp / "src/features/finance").mkdir(parents=True)
        (self.tmp / "src/features/habits").mkdir(parents=True)
        (self.tmp / "src/features/notes").mkdir(parents=True)
        (self.tmp / "src/lib/aggregate-types.ts").write_text("export type CalendarItem = { a: number }\n", encoding="utf-8")
        for f in ("finance", "habits", "notes"):
            (self.tmp / ("src/features/%s/queries.ts" % f)).write_text("export async function getSummary() {}\n", encoding="utf-8")
        for rid, fl in (("type:CalendarItem", "src/lib/aggregate-types.ts"), ("fn:getSummary@finance", "src/features/finance/queries.ts"), ("fn:getSummary@habits", "src/features/habits/queries.ts")):
            r = reg("add", "--task", tid, "--id", rid, "--file", fl)
            self.assertEqual(r.returncode, 0, r.stderr)
        # notes chưa đăng ký active (chỉ planned) → bị bắt; hai feature còn lại khớp theo (tên, file)
        out = reg("check").stdout
        self.assertIn("Chưa đăng ký: fn:getSummary (src/features/notes/queries.ts)", out)
        self.assertNotIn("finance/queries.ts)", out)
        self.assertNotIn("Trùng tên export", reg("check").stdout)  # hậu tố @ đã đăng ký đúng thì không cảnh báo ồn
        self.assertNotIn("habits/queries.ts)", out)
        # trùng (tên, file) bị từ chối dù có hậu tố
        r = reg("add", "--task", tid, "--id", "fn:getSummary@finance2", "--name", "getSummary", "--desc", "d", "--file", "src/features/finance/queries.ts")
        self.assertIn("trùng tên", r.stderr)
        # cùng tên ở feature khác đăng ký được nhờ hậu tố
        r = reg("add", "--task", tid, "--id", "fn:getSummary@notes", "--file", "src/features/notes/queries.ts")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(reg("check").returncode, 0, reg("check").stdout)
        # type mất export → báo lỗi
        (self.tmp / "src/lib/aggregate-types.ts").write_text("export const other = 1\n", encoding="utf-8")
        self.assertIn("type/interface", reg("check").stdout)

    def test_scoped_rules(self):
        self.mk(regc="+ fn:getSummary@zzz")
        tid = "feat-0001"
        reg = lambda *a: run("registry.py", *a)
        self.go(tid, "in-progress")
        base = ["add", "--task", tid, "--name", "getSummary", "--desc", "d"]
        # id @ mới (không có sẵn trong seed) cùng tên, file khác: được
        r = reg(*base, "--id", "fn:getSummary@zzz", "--file", "src/features/zzz/queries.ts")
        self.assertEqual(r.returncode, 0, r.stderr)
        # thiếu --file hoặc trùng file: bị từ chối
        self.assertIn("--file", reg(*base, "--id", "fn:getSummary@yyy").stderr)
        self.assertIn("trùng tên", reg(*base, "--id", "fn:getSummary@yyy", "--file", "src/features/zzz/queries.ts").stderr)
        # trộn id có @ với id không có @: bị từ chối
        self.assertIn("Không trộn", reg(*base, "--id", "fn:getSummaryAll", "--file", "src/features/qqq/queries.ts").stderr)
        # thăng cấp planned lên file đã bị mục khác dùng: bị từ chối
        r = reg("add", "--task", tid, "--id", "fn:getSummary@notes", "--file", "src/features/zzz/queries.ts")
        self.assertIn("không thể chuyển", r.stderr)

    def test_planned_invalid_id_warns(self):
        out = run("registry.py", "check").stdout
        self.assertNotIn("không phải tên export hợp lệ", out)  # dữ liệu hiện tại sạch
        (self.tmp / "docs/project-state/functions.md").write_text(
            (self.tmp / "docs/project-state/functions.md").read_text(encoding="utf-8") + "| fn:bad-name | bad | - | d | src/lib/x.ts | planned | 2026-11-23 · kế hoạch · x | 2026-11-23 · kế hoạch · x |\n", encoding="utf-8")
        r = run("registry.py", "check")
        self.assertIn("không phải tên export hợp lệ", r.stdout)
        self.assertEqual(r.returncode, 0)  # chỉ cảnh báo, không phải lỗi

class UiTokens(Base):
    def files(self, design_colors="  a: '#E6F1F8'\n  b: '#1B1B1A'", master="| a | `#E6F1F8` | `#1b1b1a` |\n", crlf=False):
        d = self.tmp / "_bmad-output/planning-artifacts/ux-designs/ux-test"
        d.mkdir(parents=True, exist_ok=True)
        text = "---\ncolors:\n%s\n---\n# Thiết kế\n" % design_colors
        mtext = master
        if crlf:
            text, mtext = text.replace("\n", "\r\n"), mtext.replace("\n", "\r\n")
        (d / "DESIGN.md").write_bytes(("\ufeff" + text if crlf else text).encode("utf-8"))
        m = self.tmp / "design-system/life-manager"
        m.mkdir(parents=True, exist_ok=True)
        (m / "MASTER.md").write_bytes(mtext.encode("utf-8"))

    def test_tokens(self):
        self.assertEqual(run("validate.py").returncode, 0)  # thiếu cả hai file → bỏ qua
        self.files()
        self.assertEqual(run("validate.py").returncode, 0)  # khớp (không phân biệt hoa thường)
        self.files(master="| a | `#E6F1F9` | `#1B1B1A` |\n")
        r = run("validate.py")
        self.assertEqual(r.returncode, 1)
        self.assertIn("thiếu #E6F1F8", r.stdout)
        self.assertIn("thừa #E6F1F9", r.stdout)

    def test_edge_cases(self):
        self.files(crlf=True)  # CRLF + BOM vẫn đọc được front matter
        self.assertEqual(run("validate.py").returncode, 0)
        self.files(design_colors="  a: '#E6F1F8CC'\n  b: '#FFF'", master="| a | `#E6F1F8` | `#FFF` |\n")  # 8 chữ số bị bắt, 3 chữ số đọc đúng
        r = run("validate.py")
        self.assertIn("thiếu #E6F1F8CC", r.stdout)
        self.files(master="Tránh dùng link http://x/#abcdef và foo#aaaaaa\n| a | `#E6F1F8` | `#1B1B1A` |\n")  # anchor/URL không tính là màu
        self.assertEqual(run("validate.py").returncode, 0)
        (self.tmp / "_bmad-output/planning-artifacts/ux-designs/ux-test/DESIGN.md").write_text("không có front matter\n", encoding="utf-8")
        self.assertIn("thiếu front matter", run("validate.py").stdout)
        # một trong hai file thiếu → bỏ qua; nhiều DESIGN.md → kiểm từng file
        (self.tmp / "design-system/life-manager/MASTER.md").unlink()
        self.assertEqual(run("validate.py").returncode, 0)
        self.files()
        d2 = self.tmp / "_bmad-output/planning-artifacts/ux-designs/ux-cu"
        d2.mkdir()
        (d2 / "DESIGN.md").write_text("---\ncolors:\n  a: '#000000'\n---\n", encoding="utf-8")
        r = run("validate.py")
        self.assertEqual(r.returncode, 1)
        self.assertIn("ux-cu", r.stdout)

    def test_gate_not_blocked_by_tokens(self):
        self.files(master="| a | `#123456` |\n")  # lệch token
        self.mk()
        self.assertEqual(self.go("feat-0001", "in-progress").returncode, 0)  # chuyển trạng thái không bị chặn bởi token


class Guard(Base):
    def guard(self, path):
        return run("guard.py", stdin=json.dumps({"tool_input": {"file_path": str(self.tmp / path)}}))

    def test_guard(self):
        self.assertEqual(self.guard("docs/a.md").returncode, 0)
        self.assertEqual(self.guard("AGENTS.md").returncode, 0)
        self.assertEqual(self.guard("agents/x.md").returncode, 0)
        self.assertEqual(self.guard("src/app.ts").returncode, 2)
        self.assertEqual(self.guard("docs/project-state/functions.md").returncode, 2)
        self.mk(ty="docs", title="d")
        self.go("docs-0001", "in-progress")
        self.assertEqual(self.guard("src/app.ts").returncode, 2)  # docs không được sửa code
        self.assertEqual(self.guard("docs/project-state/functions.md").returncode, 0)
        self.go("docs-0001", "cancelled", "--by-user", "hủy đi", "--note", "x")
        self.mk(ty="feat", title="f")
        self.go("feat-0002", "in-progress")
        self.assertEqual(self.guard("src/app.ts").returncode, 0)
        self.assertEqual(self.guard("../elsewhere.txt").returncode, 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
