#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt. Task Story 6.4.
D=specs/056-dashboard-home
python3 scripts/work/new_task.py --type feat --epic 6 --epic-slug "dashboard va hoan thien" --story 6.4 --story-slug "lich thang tren dashboard" \
  --title "Dashboard: khối Lịch tháng thu gọn 42 ô, chấm màu theo loại, chạm ngày mở Lịch" \
  --description "Khối Lịch tháng thu gọn trên Dashboard: lưới 42 ô tháng hiện tại, chấm màu theo loại Mục lịch, ô hôm nay nhấn, chạm ngày mở /calendar ở ngày đó." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria-6.4.md --checklist @$D/checklist-6.4.md \
  --registry-changes @$D/registry-changes-6.4.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-7 --registry-checked "$@"
