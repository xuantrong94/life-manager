#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/087-calendar-week-cards-mobile
python3 scripts/work/new_task.py --type feat --epic 2 --epic-slug "lich va to do" --story 2.6 --story-slug "lich thang va tuan loc theo loai" \
  --title "Lịch: tuần 7 card trên điện thoại với điều khiển chọn ngày" \
  --description "Dưới 768px /calendar hiện 7 card ngày của tuần, có ‹ ›, ô chọn ngày và Hôm nay; chạm card mở chi tiết ngày." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-8,FR-12 --phu UX-DR5,UX-DR11 \
  --blocked-by feat-0088 --registry-checked "$@"
