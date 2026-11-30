#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/038-habit-study-template
python3 scripts/work/new_task.py --type feat --epic 4 --epic-slug "thoi quen" --story 4.5 --story-slug "mau hoc tap va bai tap" \
  --title "Thói quen: mẫu Học tập và danh sách Bài tập" \
  --description "Chip Mẫu Học tập khi tạo Thói quen; thẻ Bài tập ở trang chi tiết (thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác), lưu vào bảng habit_items mới." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-30 --registry-checked "$@"
