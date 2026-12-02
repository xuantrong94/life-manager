#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/063-user-guide
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.6 --story-slug "huong dan su dung cho nguoi moi" \
  --title "Trang chủ: hướng dẫn sử dụng cho người dùng mới chưa có dữ liệu" \
  --description "Người chưa từng tạo dữ liệu thấy ở trang chủ ba bước bắt đầu nhanh và accordion từng khu vực; có dữ liệu thì trở lại trang chủ thường." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu UX-DR10,UX-DR14 --registry-checked "$@"
