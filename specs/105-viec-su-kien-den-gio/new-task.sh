#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/105-viec-su-kien-den-gio
python3 scripts/work/new_task.py --type feat --epic 9 --epic-slug "thong bao nhac viec tren dien thoai" --story 9.3 --story-slug "viec den gio" \
  --title "Việc đến giờ và Sự kiện đúng giờ trong thông báo nhắc việc" \
  --description "Thêm loại Việc đến giờ nhắc trước 0/5/15/30/60 phút theo giờ của Việc, thêm Đúng giờ cho Sự kiện, đổi ô chọn trong Loại thông báo sang shadcn Select." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-52 --registry-checked "$@"
