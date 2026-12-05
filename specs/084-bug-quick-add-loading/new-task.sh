#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/084-bug-quick-add-loading
python3 scripts/work/new_task.py --type bug --epic 6 --epic-slug "dashboard va hoan thien" --story 6.5 --story-slug "them nhanh" \
  --title "Nút + không dùng được khi trang còn đang tải" \
  --description "Khi ví và danh mục còn tải, nút + ở điện thoại không phản hồi, ở desktop sheet đã mở bị đóng; nút phải dùng được ngay." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui no --speckit-dir $D --fr FR-40 --phu UX-DR3 --related feat-0085:relates --registry-checked "$@"
