#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/050-meal-ai-suggest
python3 scripts/work/new_task.py --type feat --epic 5 --epic-slug "thuc don va ghi chu" --story 5.10 --story-slug "ai goi y ten mon" \
  --title "Thực đơn: AI gợi ý tên món theo mục tiêu và nguyên liệu" \
  --description "Trang Gợi ý món: Gemini gợi ý tối đa 6 tên món từ mục tiêu và nguyên liệu, 10 lượt mỗi 24 giờ, rồi dẫn tới tìm và dán link công thức; không khai hay lọc dị ứng." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes @$D/registry-changes.md --ui yes --design-dir $D/design --speckit-dir $D --fr FR-46 --related feat-0046:follows,feat-0044:relates --registry-checked "$@"
