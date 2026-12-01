#!/bin/sh
# Chạy ở gốc dự án; thêm --prepare để lấy mã duyệt.
D=specs/051-vercel-install-fix
python3 scripts/work/new_task.py --type bug --epic 6 --epic-slug "dashboard va hoan thien" --story 6.11 --story-slug "trien khai va kiem tra trinh duyet" \
  --title "Triển khai: sửa lỗi cài thư viện trên bản sạch và viết hướng dẫn deploy Vercel" \
  --description "pnpm install trên bản sạch lỗi vì dòng esbuild còn là mẫu; đặt esbuild: true và viết tài liệu deploy Vercel + Neon." \
  --raw @$D/raw.md --qa @$D/qa.md --analysis @$D/analysis.md --dup @$D/dup.md --tech @$D/tech.md --criteria @$D/criteria.md --checklist @$D/checklist.md \
  --registry-changes "none: chỉ đổi cấu hình cài đặt và thêm tài liệu" --ui no --speckit-dir $D --phu AR2 --registry-checked "$@"
