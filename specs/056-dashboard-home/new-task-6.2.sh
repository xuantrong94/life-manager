#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt. Task Story 6.2.
D=specs/056-dashboard-home
python3 scripts/work/new_task.py --type feat --epic 6 --epic-slug "dashboard va hoan thien" --story 6.2 --story-slug "the tong quan" \
  --title "Dashboard: ba thẻ tổng quan Thu chi, Thói quen (Học tập), Thực đơn qua getSummary" \
  --description "Ba thẻ pastel Thu chi, Thói quen, Thực đơn lấy số liệu từ getSummary(userId) của từng feature gọi song song; thẻ rỗng hiện Chưa có dữ liệu kèm liên kết; Thực đơn ưu tiên Phòng." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria-6.2.md --checklist @$D/checklist-6.2.md \
  --registry-changes @$D/registry-changes-6.2.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-5 --registry-checked "$@"
