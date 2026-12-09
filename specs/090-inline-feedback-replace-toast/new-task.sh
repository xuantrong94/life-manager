#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/090-inline-feedback-replace-toast
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.5 --story-slug "animation va phan hoi vi mo" \
  --title "Phản hồi tại chỗ có SVG animation thay toast Sonner" \
  --description "Giữ API notify*, hiện phản hồi trong khe giữ chỗ dưới tiêu đề trang hoặc trong Sheet, nút Lưu có trạng thái, hàng nháy/thu gọn, Hoàn tác đếm ngược; gỡ sonner." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu NFR-2,UX-DR12 --registry-checked "$@"
