#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/064-bug-sidebar
python3 scripts/work/new_task.py --type bug --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.1 --story-slug "khung giao dien dung chung moi" \
  --title "Thanh bên: hết cuộn ngang và mục menu bo góc 8px" \
  --description "Đường kẻ nhóm Tiện ích tràn gây cuộn ngang thanh bên desktop; mục menu, nút giao diện, tài khoản và ngăn kéo đổi từ bo tròn hẳn sang bo 8px." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes "none: chỉ đổi class của component đã đăng ký, không đổi tên, chữ ký hay file" --ui yes --design-dir $D/design --speckit-dir $D --phu AR10,UX-DR2,UX-DR12 --related feat-0060:fixes --registry-checked "$@"
