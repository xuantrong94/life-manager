#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/052-meal-weekly-plan
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.2 --story-slug "thuc don tuan" \
  --title "Thực đơn: lập, chỉnh, duyệt Thực đơn tuần từ Công thức đã lưu" \
  --description "Trang Thực đơn tuần: app đề xuất bản nháp Trưa/Tối 7 ngày theo phương án Đơn giản hoặc Phức tạp, khuôn bữa, ngày Bận/Rảnh; chỉnh, kéo thả, duyệt, xem Hôm nay và Cả tuần." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-35 --related feat-0044:follows,feat-0047:relates,feat-0048:relates --registry-checked "$@"
