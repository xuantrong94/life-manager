#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/036-habit-streak
python3 scripts/work/new_task.py --type feat --epic 4 --epic-slug "thoi quen" --story 4.3 --story-slug "tien do ky va chuoi ngay" \
  --title "Thói quen: trang chi tiết với tiến độ kỳ và chuỗi" \
  --description "Trang /habits/[id]: tiến độ Kỳ hiện tại, chuỗi hiện tại và dài nhất tính theo Kỳ; lối vào từ hai tab; không đổi cơ sở dữ liệu." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-28 --phu AR8,AR6 --registry-checked "$@"
