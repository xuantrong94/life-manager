#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/096-v3-direct-write-docs
python3 scripts/work/new_task.py --type docs --epic 0 --epic-slug "quy trinh va cong cu" --story 0.7 --story-slug "cap nhat ke hoach khi doi pham vi" \
  --title "Sửa kế hoạch v3: gửi chữ cho Gemini và ghi thẳng" \
  --description "Viết lại FR-49…51, Epic 8, kiến trúc và UX: trình duyệt chuyển giọng nói, Gemini phân tích chữ, ghi ngay không xác nhận, tóm tắt kèm Hoàn tác." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --related docs-0093:follows --registry-checked "$@"
