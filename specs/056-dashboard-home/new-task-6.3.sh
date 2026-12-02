#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt. Task Story 6.3.
D=specs/056-dashboard-home
python3 scripts/work/new_task.py --type feat --epic 6 --epic-slug "dashboard va hoan thien" --story 6.3 --story-slug "to-do hom nay tren dashboard" \
  --title "Dashboard: khối To-do hôm nay tối đa 8 Việc, tiến độ và tick lạc quan" \
  --description "Khối To-do hôm nay trên Dashboard: tối đa 8 Việc kể cả Việc gộp, x/y việc đã xong, thanh tiến độ role=progressbar, tick lạc quan ≤100ms, Xem tất cả sang /todo." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria-6.3.md --checklist @$D/checklist-6.3.md \
  --registry-changes @$D/registry-changes-6.3.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-6 --registry-checked "$@"
