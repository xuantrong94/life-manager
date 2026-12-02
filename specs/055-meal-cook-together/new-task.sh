#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/055-meal-cook-together
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.12 --story-slug "nau cung nhau" \
  --title "Thực đơn: Nấu cùng nhau — Phòng, mã mời, Thực đơn tuần và Đi chợ chung, nhận mua, thẻ calo thành viên" \
  --description "Phòng tối đa 8 người (mỗi người một Phòng), mã mời 7 ngày, công tắc Riêng tư/Phòng cho Thực đơn tuần và Đi chợ, Để mình mua nguyên tử, thẻ calo target_kcal, quyền chủ phòng." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-48 --related feat-0051:follows,feat-0054:follows --registry-checked "$@"
