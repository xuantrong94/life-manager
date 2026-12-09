#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/098-smart-input-summary
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.2 --story-slug "o nhap va tom tat ket qua" \
  --title "Ô nhập và tóm tắt kết quả trong menu Thêm nhanh" \
  --description "Ô nhập ở đầu menu +, gửi là ghi ngay, hiện tóm tắt từng mục kèm Hoàn tác và liên kết tới khu vực; mục chưa ghi nêu lý do." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-49,FR-51 --phu AR10,UX-DR3,UX-DR10,UX-DR11,UX-DR12 --blocked-by feat-0098 --registry-checked "$@"
