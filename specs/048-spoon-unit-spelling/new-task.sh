#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/048-spoon-unit-spelling
python3 scripts/work/new_task.py --type bug --epic 5 --epic-slug "thuc don va ghi chu" --story 5.8 --story-slug "uoc tinh calo" \
  --title "Thực đơn: nhận đúng đơn vị thìa, muỗng cà phê và canh" \
  --description "App đọc sai thìa cafe thành đơn vị thìa, tên cafe; nhận đủ cách viết thìa, muỗng cà phê và canh khi lấy từ link và tính calo." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --fr FR-44 --related feat-0047:fixes,feat-0046:fixes --registry-checked "$@"
