#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/100-smart-input-e2e
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.4 --story-slug "kiem thu e2e" \
  --title "Kiểm thử e2e luồng ô nhập thông minh" \
  --description "Playwright với server Gemini giả cục bộ: gõ, gửi, tóm tắt, Hoàn tác cho 5 loại, câu nhiều thao tác và các ca lỗi." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --phu AR1 --blocked-by feat-0100 --registry-checked "$@"
