#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/060-ui-budget-chart
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.3 --story-slug "bieu do thu chi va dong ho ngan sach" \
  --title "Trang chủ: biểu đồ chi cộng dồn so với ngân sách và đồng hồ ngân sách tháng" \
  --description "Biểu đồ tổng chi cộng dồn Tuần/Tháng so với hạn mức bằng shadcn chart và đồng hồ bán nguyệt ngân sách tháng ngay dưới hàng thẻ trang chủ." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu AR8,UX-DR7,UX-DR10 --blocked-by feat-0061 --registry-checked "$@"
