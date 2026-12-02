#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/054-meal-shopping-list
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.3 --story-slug "danh sach di cho" \
  --title "Thực đơn: Danh sách đi chợ sinh từ các bữa đã duyệt trong khoảng ngày chọn" \
  --description "Trang /meals/shopping: tạo danh sách theo khoảng ngày (tối đa 14) từ tuần đã duyệt, nhân suất, gộp g/kg ml/l, nhóm có icon, tick đã mua, sửa tay, cập nhật giữ mục tay, sao chép." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-36 --related feat-0044:follows,feat-0051:follows --registry-checked "$@"
