#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/040-meal-recipes
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.1 --story-slug "cong thuc" \
  --title "Thực đơn: Công thức dùng chung" \
  --description "Thư viện công thức dùng chung: thêm, xem, tìm, lọc theo thẻ; người tạo sửa, xóa kèm Hoàn tác; tạo bản sao; chống trùng link nguồn." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-34 --registry-checked "$@"
