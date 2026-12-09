#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/089-svg-micro-animations
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.5 --story-slug "animation va phan hoi vi mo" \
  --title "Đưa thư viện SVG animation vào app: 12 icon động và Spinner chung" \
  --description "Chuyển thư viện SVG animation đã duyệt vào src/components/shared/motion-icons, áp dụng 12 icon động ở checkbox, Thói quen, hóa đơn, đồng hồ, nút +, Sáng/Tối, Ghi chú và Spinner chung." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu NFR-2,UX-DR12 --registry-checked "$@"
