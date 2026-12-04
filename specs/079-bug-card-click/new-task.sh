#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/079-bug-card-click
python3 scripts/work/new_task.py --type bug --epic 5 --epic-slug "thuc don va ghi chu" --story 5.4 --story-slug "soan ghi chu" \
  --title "Thẻ ghi chú và danh sách đi chợ chỉ bấm được ở chữ" \
  --description "Cho cả thẻ ở /notes và danh sách đi chợ mở được chi tiết; nút menu giữ nguyên hành vi." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes "none: chỉ đổi lớp CSS và phần tử trong hai component sẵn có" --ui no --speckit-dir $D --fr FR-37 --related feat-0080:fixes,feat-0075:fixes --registry-checked "$@"
