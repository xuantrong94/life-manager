#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/104-web-push
python3 scripts/work/new_task.py --type feat --epic 9 --epic-slug "thong bao nhac viec tren dien thoai" --story 9.2 --story-slug "web push" \
  --title "Web Push: thông báo nhắc việc ngay trên trình duyệt và điện thoại" \
  --description "Service worker và manifest tối thiểu, đăng ký nhiều thiết bị, engine gửi đa kênh dùng chung danh mục và nhật ký của Telegram, thẻ bật Web Push ở Cài đặt › Thông báo." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-53 --registry-checked "$@"
