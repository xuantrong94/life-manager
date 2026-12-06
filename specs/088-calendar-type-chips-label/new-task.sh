#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/088-calendar-type-chips-label
python3 scripts/work/new_task.py --type feat --epic 2 --epic-slug "lich va to do" --story 2.6 --story-slug "lich thang va tuan loc theo loai" \
  --title "Lịch: bộ lọc loại Mục lịch dạng checkbox \"Hiển thị:\"" \
  --description "Thay hai chip Sự kiện/Hóa đơn trên /calendar bằng nhóm checkbox shadcn có tiêu đề Hiển thị: để không bị hiểu là nút hành động." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-12 --phu UX-DR5 --registry-checked "$@"
