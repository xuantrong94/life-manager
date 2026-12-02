#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/061-ui-home-daily
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.4 --story-slug "lich to do thuc don toi va tab dien thoai" \
  --title "Trang chủ: lịch, To-do, thẻ Thực đơn tối kiểu mới và tab trên điện thoại" \
  --description "Lịch làm nhạt ngày ngoài tháng, To-do có nhãn và checkbox shadcn, thẻ Thực đơn tối, tab Hôm nay, Thu chi, Lịch tháng trên điện thoại." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu UX-DR11,UX-DR13 --blocked-by feat-0062 --registry-checked "$@"
