#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/058-ui-app-shell
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.1 --story-slug "khung giao dien dung chung moi" \
  --title "Khung giao diện mới: thanh bên shadcn thu gọn, thanh trên, thanh đầu và ngăn kéo điện thoại" \
  --description "Khung dùng chung mới: thanh bên thu gọn có Tiện ích, Sáng/Tối, tài khoản; thanh trên desktop; thanh đầu, ngăn kéo trên điện thoại; dùng shadcn sidebar." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu AR10,UX-DR2,UX-DR12 --registry-checked "$@"
