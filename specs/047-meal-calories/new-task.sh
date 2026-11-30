#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/047-meal-calories
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.8 --story-slug "uoc tinh calo" \
  --title "Thực đơn: ước tính calo của Công thức" \
  --description "Tính calo cả món và mỗi suất từ Bảng thành phần thực phẩm Việt Nam, nêu phần chưa tính; người tạo chọn nguyên liệu tương ứng và sửa số gam." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-44 --related feat-0044:follows,feat-0046:relates --registry-checked "$@"
