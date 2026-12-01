#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/049-health-profile
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.9 --story-slug "ho so suc khoe" \
  --title "Thực đơn: hồ sơ sức khỏe và mức calo khuyến nghị" \
  --description "Trang riêng tư để người lớn tự nhập mức calo một ngày hoặc để app tính theo Mifflin–St Jeor; không gợi ý cho nhóm loại trừ; xóa hẳn được." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-45 --related feat-0044:follows,feat-0047:relates --registry-checked "$@"
