#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/082-bug-sheet-back
python3 scripts/work/new_task.py --type bug --epic 1 --epic-slug "nen tang va tai khoan" --story 1.5 --story-slug "khung giao dien di dong truoc" \
  --title "Sheet nuốt lần Back sau khi đóng bằng nút" \
  --description "Sau khi một sheet đóng bằng nút hoặc Lưu, lần Back ở sheet mở tiếp theo phải đóng được sheet." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes "none: chỉ sửa hành vi bên trong cmp:Sheet, chữ ký và mô tả không đổi" --ui no --speckit-dir $D --phu UX-DR3 --related feat-0015:fixes,feat-0083:relates --registry-checked "$@"
