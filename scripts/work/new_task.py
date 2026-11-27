#!/usr/bin/env python3
"""Cổng tạo task. Chỉ tạo khi Spec Kit đã phỏng vấn, đã đối chiếu registry và người dùng đã xác nhận; luôn ghi nhật ký."""
from __future__ import annotations

import argparse
import re
import shutil
from pathlib import Path

import common as c
import registry as reg

DECISIONS = ("Tái sử dụng", "Mở rộng", "Tạo mới")


def split_ids(v):
    return [x.strip() for x in (v or "").split(",") if x.strip()]


def check_dup_table(text: str):
    """Trả về danh sách lỗi. Hợp lệ: 'Không có: <từ khóa đã tra>' hoặc bảng 7 cột đủ quyết định."""
    t = text.strip()
    if t.startswith("Không có:"):
        return [] if len(t) > len("Không có:") + 3 else ["Ghi rõ từ khóa đã tra sau 'Không có:'."]
    rows = [ln for ln in t.splitlines() if ln.strip().startswith("|")]
    data = []
    for ln in rows:
        cells = [x.strip() for x in ln.strip().strip("|").split("|")]
        if set("".join(cells)) <= set("-: "):
            continue
        data.append(cells)
    if len(data) < 2:
        return ["Mục 5 cần 'Không có: <từ khóa>' hoặc bảng gồm dòng tiêu đề và ít nhất một điểm trùng."]
    errs = []
    for cells in data[1:]:
        if len(cells) != 7:
            errs.append("Dòng đối chiếu cần đúng 7 cột (mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng): %s" % "|".join(cells)[:80])
            continue
        if cells[4] not in DECISIONS:
            errs.append("Quyết định phải là một trong %s (đang: '%s')." % (", ".join(DECISIONS), cells[4]))
        if not cells[5] or not cells[6]:
            errs.append("Thiếu lý do hoặc nguyên văn người dùng ở dòng: %s" % cells[0][:40])
    return errs


def check_registry_changes(text: str):
    t = text.strip()
    if t.startswith("none:"):
        return [] if len(t) >= 10 else ["Ghi lý do sau 'none:' (≥ 5 ký tự)."]
    lines = [ln for ln in t.splitlines() if ln.strip()]
    if lines and all(re.match(r"^[+~-] \S+:\S+", ln.strip()) for ln in lines):
        return []
    return ["Mục 10: dùng 'none: <lý do>' hoặc mỗi dòng '+ fn:tên …', '~ …', '- …'."]


def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("--type", required=True, choices=c.TYPES)
    a.add_argument("--epic", required=True, help="số epic, ví dụ 1")
    a.add_argument("--epic-slug", required=True)
    a.add_argument("--story", required=True, help="số story, ví dụ 1.1")
    a.add_argument("--story-slug", required=True)
    a.add_argument("--title", required=True)
    a.add_argument("--description", required=True, help="một câu ≤ 200 ký tự")
    a.add_argument("--raw", required=True, help="yêu cầu thô (hoặc @file)")
    a.add_argument("--qa", required=True, help="Q&A phỏng vấn Spec Kit (hoặc @file)")
    a.add_argument("--analysis", required=True)
    a.add_argument("--dup", required=True, help="mục 5: 'Không có: <từ khóa>' hoặc bảng 7 cột (hoặc @file)")
    a.add_argument("--tech", required=True, help="mục 6: mô tả kỹ thuật (hoặc @file)")
    a.add_argument("--ui", required=True, choices=c.UI_VALUES, help="task có giao diện không (bắt buộc khai báo); yes cần --design-dir")
    a.add_argument("--design-dir", default="", help="thư mục thiết kế (mockup*, ui-ux-pro-max.md, prompt/asset) khi --ui yes")
    a.add_argument("--prepare", action="store_true", help="chỉ kiểm tra và in mã cần người dùng duyệt (gõ 'duyệt <mã>' trong chat)")
    a.add_argument("--criteria", required=True)
    a.add_argument("--checklist", required=True, help="'- [ ] ...' (hoặc @file)")
    a.add_argument("--registry-changes", required=True, help="'none: lý do' hoặc '+ fn:x …' (hoặc @file)")
    a.add_argument("--blocked-by", default="", help="id task, cách nhau dấu phẩy")
    a.add_argument("--related", default="", help="id:loại, loại ∈ relates|duplicates|follows|fixes")
    a.add_argument("--fr", default="", help="mã FR trong PRD, cách nhau dấu phẩy")
    a.add_argument("--phu", default="", help="mã NFR/AR/UX-DR trong epics.md (task epic 1–6 cần ít nhất một mã ở --fr hoặc --phu; epic 0 để trống)")
    a.add_argument("--speckit-dir", required=True)
    a.add_argument("--registry-checked", action="store_true", help="đã tra docs/project-state/ bằng registry.py find")
    a.add_argument("--allow-unknown-story", action="store_true")
    x = a.parse_args()

    if not x.registry_checked:
        c.die("Chưa đối chiếu registry (--registry-checked): chạy registry.py find cho từng khái niệm và hỏi người dùng các điểm trùng.")
    spec = c.ROOT / x.speckit_dir
    if not (spec / "spec.md").exists():
        c.die("Không thấy %s/spec.md: Spec Kit chưa tạo spec cho task này." % x.speckit_dir)
    if not (spec / "clarifications.md").exists() and "## Clarifications" not in (spec / "spec.md").read_text(encoding="utf-8"):
        c.die("Spec chưa có phần làm rõ (clarify): thiếu '## Clarifications' trong spec.md hoặc file clarifications.md.")
    if not re.fullmatch(r"0|[1-9][0-9]*", x.epic, re.A) or not re.fullmatch(r"(0|[1-9][0-9]*)\.[0-9]+", x.story, re.A) or x.story.split(".")[0] != x.epic:
        c.die("Epic/story không hợp lệ (ví dụ --epic 1 --story 1.1).")
    if not x.allow_unknown_story and not c.story_exists(x.story):
        c.die("Story %s không có trong epics.md (thêm vào epics.md hoặc dùng --allow-unknown-story)." % x.story)
    desc = x.description.strip().replace("\n", " ")
    if not desc or len(desc) > 200:
        c.die("--description phải có nội dung và ≤ 200 ký tự (đang %d)." % len(desc))

    texts = {k: c.val(getattr(x, k)) for k in ("raw", "qa", "analysis", "dup", "tech", "criteria", "checklist", "registry_changes")}
    for k, v in texts.items():
        if not v:
            c.die("Mục '%s' đang rỗng." % k)
    if not re.search(r"^\s*- \[ \]", texts["checklist"], re.M):
        c.die("Checklist phải có ít nhất một dòng '- [ ] ...'.")
    errs = check_dup_table(texts["dup"]) + check_registry_changes(texts["registry_changes"]) + c.check_interview(texts["qa"], x.type, x.ui)
    design = None
    if x.ui == "yes":
        design = Path(x.design_dir) if x.design_dir else None
        if design is not None and not design.is_absolute():
            design = c.ROOT / design
        if design is None or not design.is_dir():
            errs.append("Task có giao diện (--ui yes) cần --design-dir trỏ tới thư mục thiết kế (mockup*, ui-ux-pro-max.md).")
        else:
            names = [f.name for f in design.iterdir() if f.is_file()]
            if not any(n.lower().startswith("mockup") for n in names):
                errs.append("Thư mục thiết kế thiếu file mockup* (HTML, ảnh, PDF hoặc .url dẫn tới Figma/v0).")
            ev = design / "ui-ux-pro-max.md"
            if not ev.exists() or len(ev.read_text(encoding="utf-8").strip()) < 40:
                errs.append("Thư mục thiết kế thiếu ui-ux-pro-max.md (truy vấn đã chạy và kết quả áp dụng, ≥ 40 ký tự).")
    elif x.design_dir:
        errs.append("--design-dir chỉ dùng khi --ui yes.")
    blocked = split_ids(x.blocked_by)
    related = split_ids(x.related)
    frs = list(dict.fromkeys(split_ids(x.fr)))
    phus = list(dict.fromkeys(split_ids(x.phu)))
    errs += c.check_req_story({"fr": frs, "phu": phus, "epic": x.epic, "story": x.story})
    errs += c.check_refs(blocked) + c.check_refs(related, with_kind=True) + c.check_fr(frs) + c.check_phu(phus)
    if x.epic != "0" and not (frs or phus):
        errs.append("Task thuộc epic %s cần ít nhất một mã yêu cầu (--fr FR-n hoặc --phu AR1/NFR-2/UX-DR3) thuộc story %s; chỉ epic 0 được để trống." % (x.epic, x.story))
    if errs:
        c.die("Không tạo task:\n  - " + "\n  - ".join(errs))

    parts = {"type": x.type, "epic": x.epic, "story": x.story, "title": x.title, "description": desc, "ui": x.ui, "blocked_by": blocked, "related": related, "fr": frs, "phu": phus, **texts}
    code = c.approval_code(parts, design)
    if x.prepare:
        print("Đạt mọi kiểm tra tự động. Nội dung đã sẵn sàng để người dùng duyệt.\nMã duyệt: %s\nNgười dùng phải TỰ GÕ trong chat, đứng riêng một dòng: duyệt %s\n(Đổi bất kỳ chữ nào trong nội dung hoặc thiết kế thì mã đổi, phải duyệt lại.)" % (code, code))
        return
    appr = c.find_approval(code)
    if not appr:
        c.die("Chưa có phê duyệt của người dùng cho nội dung này. Chạy lại với --prepare để lấy mã, rồi nhờ người dùng tự gõ trong chat: duyệt %s (hook UserPromptSubmit ghi lại; agent không tự khai được)." % code)

    n = c.next_number()
    tid = "%s-%04d" % (x.type, n)
    d = c.WORK / ("epic-%s-%s" % (x.epic, c.slugify(x.epic_slug))) / ("story-%s-%s" % (x.story, c.slugify(x.story_slug)))
    path = d / ("%s-%s.md" % (tid, c.slugify(x.title)))
    created = c.stamp()
    text = c.TEMPLATE.read_text(encoding="utf-8")
    confirmation = "Duyệt %s — nguyên văn người dùng: «%s» (%s)" % (code, " ".join(appr.get("text", "").split())[:300], appr.get("ts", ""))
    if x.ui == "yes":
        rel = "design/%s/" % tid
        design_text = ("- Mockup và tài liệu thiết kế: [%s](%s)\n- Bằng chứng chạy ui-ux-pro-max: [%sui-ux-pro-max.md](%sui-ux-pro-max.md)\n- Mã duyệt: `%s` (đã duyệt cùng nội dung task)\n- Ảnh chụp khi đóng task: `%sscreens/` (390, 768, 1280 × light, dark)" % (rel, rel, rel, rel, code, rel))
    else:
        design_text = "Không có giao diện (`ui: no`)."
    fields = {"ui": x.ui, "approval": code, "design": design_text, "confirmation": confirmation, "id": tid, "type": x.type, "epic": x.epic, "story": x.story, "title": x.title.replace('"', "'"), "description": desc.replace('"', "'"),
              "created": created, "speckit_dir": x.speckit_dir, "blocked_by": ", ".join(blocked), "related": ", ".join(related), "fr": ", ".join(frs), "phu": ", ".join(phus), **texts}
    for k, v in fields.items():
        text = text.replace("{%s}" % k, v)
    # Ghi nhật ký TRƯỚC; lỗi thì không tạo task.
    c.log_entry(tid, "created", "Tạo task '%s' (epic %s, story %s) sau phỏng vấn Spec Kit (%s), đối chiếu registry và xác nhận của người dùng." % (x.title, x.epic, x.story, x.speckit_dir))
    d.mkdir(parents=True, exist_ok=True)
    if design is not None:
        shutil.copytree(design, d / "design" / tid)
    path.write_text(text, encoding="utf-8")
    c.rebuild_index()
    reg.sync_features()
    print("Đã tạo %s" % path.relative_to(c.ROOT))


if __name__ == "__main__":
    main()
