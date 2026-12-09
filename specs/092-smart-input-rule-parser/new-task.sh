#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/092-smart-input-rule-parser
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.1 --story-slug "bo phan tich cau theo luat" \
  --title "Bộ phân tích câu theo luật cho ô nhập thông minh" \
  --description "Hàm thuần hiểu câu tiếng Việt thành bản nháp Giao dịch, Sự kiện, Việc, Bản ghi thói quen, Ghi chú; tách nhiều thao tác và báo độ chắc chắn." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --fr FR-49,FR-51 --phu AR6,AR8 --registry-checked "$@"
