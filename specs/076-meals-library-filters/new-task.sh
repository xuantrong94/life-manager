#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/076-meals-library-filters
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.14 --story-slug "bo loc thu vien cong thuc" \
  --title "Thực đơn: thêm bộ lọc loại món, công sức, bảo quản ở thư viện" \
  --description "Nút Bộ lọc ở thư viện Công thức: chọn nhiều loại món, công sức, bảo quản; lọc ở máy chủ, giữ trên địa chỉ trang, có chip bỏ nhanh." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-34 --related feat-0073:follows,feat-0076:relates --registry-checked "$@"
