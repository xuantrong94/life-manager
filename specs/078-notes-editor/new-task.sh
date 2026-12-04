#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/078-notes-editor
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.4 --story-slug "soan ghi chu" \
  --title "Ghi chú: soạn markdown có xem trước và tự lưu" \
  --description "Trang Ghi chú: danh sách, tạo, sửa, xóa ghi chú markdown, xem trước, tự lưu sau 800ms và mục Ghi chú ở menu thêm nhanh." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-37 --registry-checked "$@"
