#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt. Task Story 6.1.
D=specs/056-dashboard-home
python3 scripts/work/new_task.py --type feat --epic 6 --epic-slug "dashboard va hoan thien" --story 6.1 --story-slug "dashboard khung va loi chao" \
  --title "Dashboard: trang chủ có lời chào theo giờ, ngày đầy đủ, khung bố cục và khối lỗi theo khối" \
  --description "Trang chủ: lời chào theo mốc giờ và múi giờ, ngày tiếng Việt, khung bố cục điện thoại/tablet/desktop, khung chờ và khối lỗi có Thử lại dùng cho các khối sau." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria-6.1.md --checklist @$D/checklist-6.1.md \
  --registry-changes @$D/registry-changes-6.1.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-4 --registry-checked "$@"
