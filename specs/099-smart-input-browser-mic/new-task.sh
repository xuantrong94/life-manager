#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/099-smart-input-browser-mic
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.3 --story-slug "micro bang trinh duyet" \
  --title "Micro nhận dạng giọng nói bằng trình duyệt" \
  --description "Nút micro cạnh nút gửi dùng Web Speech API tiếng Việt, chữ nối vào ô nhập để người dùng tự gửi; app không nhận âm thanh." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-50 --phu NFR-3,NFR-8,UX-DR10,UX-DR12 --blocked-by feat-0099 --registry-checked "$@"
