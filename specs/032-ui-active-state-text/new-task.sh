#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/032-ui-active-state-text
python3 scripts/work/new_task.py --type feat --epic 0 --epic-slug "quy trinh va cong cu" --story 0.6 --story-slug "quy uoc giao dien dung chung" \
  --title "Giao diện: trạng thái active và chữ tab, chip, nút theo DESIGN.md" \
  --description "Sửa tab, chip, nút, TabBar, SideNav cho khớp rule trạng thái active và chữ một dòng, gồm ring offset và forced-colors." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --related docs-0035:follows --registry-checked "$@"
