#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/094-smart-input-sheet
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.3 --story-slug "o nhap va the xem truoc" \
  --title "Ô nhập và thẻ xem trước trong menu Thêm nhanh" \
  --description "Ô nhập ở đầu menu +, hiện thẻ xem trước cho từng thao tác, sửa bằng biểu mẫu sẵn có hoặc trên thẻ, chỉ ghi khi bấm Lưu." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-49,FR-51 --phu AR10,UX-DR3,UX-DR10,UX-DR11,UX-DR12 --blocked-by feat-0095 --registry-checked "$@"
