#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/083-quick-add-habit
python3 scripts/work/new_task.py --type feat --epic 6 --epic-slug "dashboard va hoan thien" --story 6.5 --story-slug "them nhanh" \
  --title "Thêm nhanh: ghi nhận thói quen và rà menu +" \
  --description "Menu + ghi nhận thói quen qua sheet chọn mà không rời trang, rà ngày mặc định và sửa lỗi hydration của nút +." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-40 --phu UX-DR3,UX-DR11 --registry-checked "$@"
