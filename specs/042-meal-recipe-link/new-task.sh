#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/042-meal-recipe-link
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.7 --story-slug "lay cong thuc tu link hoac tep" \
  --title "Thực đơn: lấy Công thức từ link, bo tròn tabs" \
  --description "Dán link để điền biểu mẫu công thức từ nhãn dữ liệu, không dùng AI: tải trang an toàn, tuân robots.txt, 20 lượt mỗi ngày; tabs toàn app bo tròn." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-43 --related feat-0044:follows,feat-0045:relates --registry-checked "$@"
