#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/091-v3-smart-input-docs
python3 scripts/work/new_task.py --type docs --epic 0 --epic-slug "quy trinh va cong cu" --story 0.7 --story-slug "cap nhat ke hoach khi doi pham vi" \
  --title "Cập nhật kế hoạch cho phiên bản 3: ô nhập thông minh có giọng nói" \
  --description "Sửa PRD, epics, kiến trúc, UX và data-model cho Epic 8: ô nhập ở sheet +, Gemini chuyển giọng nói, phân tích lai và thẻ xem trước cho 5 loại thao tác." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --registry-checked "$@"
