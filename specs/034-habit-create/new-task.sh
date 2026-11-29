#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/034-habit-create
python3 scripts/work/new_task.py --type feat --epic 4 --epic-slug "thoi quen" --story 4.1 --story-slug "tao thoi quen tuy chinh" \
  --title "Thói quen: tạo, sửa và xem danh sách Thói quen tùy chỉnh" \
  --description "Trang /habits có danh sách và sheet tạo/sửa Thói quen (kiểu, kỳ, mục tiêu, đơn vị, biểu tượng, màu); bảng habits; tách bộ chọn biểu tượng và màu dùng chung." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-26 --registry-checked "$@"
