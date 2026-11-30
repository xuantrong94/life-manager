#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/043-segmented-tabs
python3 scripts/work/new_task.py --type feat --epic 0 --epic-slug "quy trinh va cong cu" --story 0.6 --story-slug "quy uoc giao dien dung chung" \
  --title "Giao diện: nhóm chọn một dạng tabs, lưới icon và dropdown" \
  --description "Nhóm chọn một có danh sách cố định ở toàn app đổi sang tabs kiểu shadcn, lưới có icon hoặc dropdown tùy số mục và chỗ trống; mục chọn nền accent." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --related feat-0036:follows --registry-checked "$@"
