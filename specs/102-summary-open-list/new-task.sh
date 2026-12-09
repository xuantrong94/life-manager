#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/102-summary-open-list
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.2 --story-slug "o nhap va tom tat ket qua" \
  --title "Mục trong Tóm tắt kết quả chỉ mở trang danh sách" \
  --description "Bấm một mục vừa ghi thì mở trang danh sách tương ứng (đúng tháng/ngày), không bật biểu mẫu Sửa." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes "none: chỉ đổi giá trị đường dẫn, không thêm hay đổi mục registry" --ui no --speckit-dir $D --related feat-0098:follows --fr FR-49 --registry-checked "$@"
