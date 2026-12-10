#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/103-notifications-telegram
python3 scripts/work/new_task.py --type feat --epic 9 --epic-slug "thong bao nhac viec tren dien thoai" --story 9.1 --story-slug "telegram va danh muc loai thong bao" \
  --title "Thông báo nhắc việc qua Telegram và danh mục loại thông báo" \
  --description "Liên kết Telegram, danh mục loại thông báo bật/tắt từng loại, route cron gửi nhắc Sự kiện, Việc, Thói quen và trang Cài đặt › Thông báo." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-52 --registry-checked "$@"
