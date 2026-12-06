#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/086-calendar-day-detail
python3 scripts/work/new_task.py --type feat --epic 2 --epic-slug "lich va to do" --story 2.6 --story-slug "lich thang va tuan loc theo loai" \
  --title "Lịch: chạm ô ngày mở chi tiết ngày và nhập nhanh Sự kiện" \
  --description "Chạm ô ngày trên /calendar mở hộp thoại (desktop) hoặc drawer (điện thoại) liệt kê mục của ngày và tạo nhanh Sự kiện cả ngày." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-8,FR-12 --phu UX-DR5,UX-DR11 --registry-checked "$@"
