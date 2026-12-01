#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/039-habit-reading-shelf
python3 scripts/work/new_task.py --type feat --epic 4 --epic-slug "thoi quen" --story 4.6 --story-slug "mau doc sach va ke sach" \
  --title "Thói quen: mẫu Đọc sách và kệ sách" \
  --description "Chip Mẫu Đọc sách khi tạo Thói quen; thẻ Kệ sách ở trang chi tiết (thêm, đổi kệ, cập nhật trang, đánh giá, xóa kèm Hoàn tác); sách Đã đọc tính vào mục tiêu năm." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-31 --registry-checked "$@"
