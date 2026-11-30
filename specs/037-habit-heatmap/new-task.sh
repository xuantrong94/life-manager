#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/037-habit-heatmap
python3 scripts/work/new_task.py --type feat --epic 4 --epic-slug "thoi quen" --story 4.4 --story-slug "bieu do nhiet" \
  --title "Thói quen: biểu đồ nhiệt 12 tuần ở trang chi tiết" \
  --description "Thẻ 12 tuần gần nhất ở /habits/[id]: bảy cột theo thứ, mức phân biệt bằng hình, chọn ô để xem số của ngày; không đổi cơ sở dữ liệu." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-29 --phu UX-DR12 --registry-checked "$@"
