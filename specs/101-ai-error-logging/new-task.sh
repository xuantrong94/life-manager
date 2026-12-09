#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/101-ai-error-logging
python3 scripts/work/new_task.py --type bug --epic 8 --epic-slug "o nhap thong minh" --story 8.1 --story-slug "gemini phan tich va ghi du lieu" \
  --title "Ghi log rõ nguyên nhân khi lời gọi AI lỗi" \
  --description "Lỗi AI và database bị nuốt im lặng; ghi log server theo mức dev/production cho ô nhập thông minh và AI Thực đơn, không lộ khóa hay câu nhập." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --related feat-0098:fixes --fr FR-49 --phu NFR-3 --registry-checked "$@"
