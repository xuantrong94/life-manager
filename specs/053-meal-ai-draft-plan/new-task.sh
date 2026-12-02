#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/053-meal-ai-draft-plan
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.11 --story-slug "ai lap ban nhap thuc don" \
  --title "Thực đơn: AI lập bản nháp Thực đơn tuần từ Công thức đã chọn, xem trước rồi áp dụng" \
  --description "Nút Nhờ AI lập nháp ở Thực đơn tuần: chọn Công thức, AI xếp Trưa/Tối theo khung của Story 5.2, code kiểm luật, xem trước rồi Áp dụng có Hoàn tác; chung 10 lượt/24 giờ." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-47 --related feat-0050:follows,feat-0051:follows --registry-checked "$@"
