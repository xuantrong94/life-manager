#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/041-meals-planning-docs
python3 scripts/work/new_task.py --type docs --epic 0 --epic-slug "quy trinh va cong cu" --story 0.7 --story-slug "cap nhat ke hoach khi doi pham vi" \
  --title "Cập nhật kế hoạch cho Thực đơn mới" \
  --description "Sửa PRD, epics, kiến trúc, data-model, UX và hiến chương cho Công thức dùng chung, Thực đơn tuần hai phương án, AI gợi ý món và Nấu cùng nhau." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --registry-checked "$@"
