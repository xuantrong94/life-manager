#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/095-smart-input-voice
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.4 --story-slug "ghi am va chuyen chu" \
  --title "Nhập bằng giọng nói cho ô nhập thông minh" \
  --description "Nút micro ghi âm tối đa 60 giây, đổi sang WAV, gửi route có đăng nhập để Gemini chuyển thành chữ và nối vào ô nhập; không lưu âm thanh." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-50 --phu NFR-3,NFR-8,UX-DR10,UX-DR12 --blocked-by feat-0096 --registry-checked "$@"
