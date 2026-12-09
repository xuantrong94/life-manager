#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/093-smart-input-ai-parse
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.2 --story-slug "phan tich bang ai" \
  --title "Phân tích câu bằng Gemini khi luật không chắc" \
  --description "Server Action chạy luật trước, câu không chắc mới gọi Gemini, lọc kết quả, giới hạn 50 lượt mỗi 24 giờ và rơi về luật khi AI lỗi." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --fr FR-49 --phu NFR-3,AR4 --blocked-by feat-0094 --registry-checked "$@"
