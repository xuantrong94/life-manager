#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/097-smart-input-analyze-write
python3 scripts/work/new_task.py --type feat --epic 8 --epic-slug "o nhap thong minh" --story 8.1 --story-slug "gemini phan tich va ghi du lieu" \
  --title "Gemini phân tích câu và ghi dữ liệu" \
  --description "Server Action nhận câu chữ, gọi Gemini một lần, kiểm kết quả và ghi ngay qua action sẵn có; trả mục đã ghi, mục bỏ qua; giới hạn 50 lượt mỗi ngày." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --fr FR-49,FR-51 --phu NFR-3,AR4,AR6,AR8 --registry-checked "$@"
