#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt. Mockup ở design/.
D=specs/071-recipe-steps-images
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.13 --story-slug "cach lam tach buoc co anh" \
  --title "Thực đơn: lấy công thức từ link có ảnh và tách bước rõ ràng" \
  --description "Lấy công thức từ link giữ tên bước, ảnh từng bước và ảnh đại diện; lưu ảnh trong Postgres; soạn và xem Cách làm theo từng bước; xóa công thức cũ khi migrate." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-34,FR-43 --related feat-0046:follows,feat-0044:relates,feat-0073:follows --registry-checked "$@"
