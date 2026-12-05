#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/080-notes-pin-tags-search
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.5 --story-slug "ghim the tim kiem ghi chu" \
  --title "Ghi chú: ghim, gắn thẻ và tìm kiếm" \
  --description "Trang Ghi chú thêm ghim lên đầu, gắn thẻ tự do, lọc theo một thẻ và tìm bỏ dấu theo tiêu đề, nội dung." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-38 --related feat-0080:follows,bug-0081:relates --registry-checked "$@"
