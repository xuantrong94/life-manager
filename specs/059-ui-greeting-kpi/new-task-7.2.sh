#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/059-ui-greeting-kpi
python3 scripts/work/new_task.py --type feat --epic 7 --epic-slug "lam moi giao dien khung va trang chu" --story 7.2 --story-slug "loi chao anh theo buoi va bon the chi so" \
  --title "Trang chủ: lời chào có tóm tắt ngày, ảnh theo buổi và bốn thẻ chỉ số" \
  --description "Lời chào kèm dòng tóm tắt và ảnh theo buổi; bốn thẻ Thu chi, Việc hôm nay, Học tập, Đọc sách & Nhắc; thẻ rỗng ẩn; giữ thẻ Thực đơn cũ." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --phu AR7,UX-DR13,UX-DR14 --related feat-0060:relates --registry-checked "$@"
