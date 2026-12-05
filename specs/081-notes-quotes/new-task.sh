#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/081-notes-quotes
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.6 --story-slug "cau noi hay" \
  --title "Ghi chú: Câu nói hay và câu ngẫu nhiên" \
  --description "Khu Ghi chú thêm tab Câu nói hay (thêm, sửa, xóa, yêu thích) và thẻ một câu ngẫu nhiên trên tab Ghi chú." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-39 --related feat-0082:follows --registry-checked "$@"
