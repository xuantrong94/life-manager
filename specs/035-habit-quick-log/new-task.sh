#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/035-habit-quick-log
python3 scripts/work/new_task.py --type feat --epic 4 --epic-slug "thoi quen" --story 4.2 --story-slug "ghi nhan nhanh" \
  --title "Thói quen: ghi nhận nhanh ở tab Hôm nay" \
  --description "Tab Hôm nay ở /habits: ghi nhanh một chạm theo kiểu, tiến độ kỳ, Hoàn tác 6 giây, sheet ghi chú; bảng habit_logs." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-27 --registry-checked "$@"
