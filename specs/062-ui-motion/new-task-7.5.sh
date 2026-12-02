#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/062-ui-motion
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.5 --story-slug "animation va phan hoi vi mo" \
  --title "Animation nhẹ cho khung và trang chủ bằng framer-motion và CSS" \
  --description "Nội dung hiện dần, vạch mục đang chọn trượt, biểu đồ vẽ một lần, fade chuyển trang, đổi viền khi rê; tắt hết khi giảm chuyển động." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu NFR-2,UX-DR12 --blocked-by feat-0063 --registry-checked "$@"
