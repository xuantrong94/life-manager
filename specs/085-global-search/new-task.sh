#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/085-global-search
python3 scripts/work/new_task.py --type feat --epic 6 --epic-slug "dashboard va hoan thien" --story 6.6 --story-slug "tim kiem chung" \
  --title "Tìm kiếm chung trên năm nguồn dữ liệu" \
  --description "Trang /search gộp Ghi chú, Việc, Sự kiện, Giao dịch, Công thức, tìm bỏ dấu và mở đúng mục." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-41 --registry-checked "$@"
