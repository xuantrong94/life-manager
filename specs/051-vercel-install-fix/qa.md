| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Bản sạch của commit mới nhất: pnpm install --frozen-lockfile dừng với ERR_PNPM_IGNORED_BUILDS (esbuild), chưa thử trên Vercel. Đúng lỗi cần sửa không? | Đúng lỗi này |
| 1 | Nguyên nhân | pnpm-workspace.yaml còn dòng mẫu "esbuild: set this to true or false" (từ commit feat-0010). Đặt giá trị nào? | true (Recommended) |
| 1 | Phạm vi ảnh hưởng | Ngoài sửa dòng esbuild, task gồm thêm gì (không gồm push, tạo project, nhập biến môi trường)? | Kèm tài liệu deploy (Recommended) |
| 1 | Kiểm thử hồi quy | Kiểm thử hồi quy tới mức nào thì xong? | Bản sạch (Recommended) |
| 2 | Phạm vi ảnh hưởng | Có giữ nguyên sharp: false, unrs-resolver: false, không đổi phiên bản pnpm hay thư viện? | Giữ nguyên (Recommended) |
| 2 | Phạm vi ảnh hưởng | Tài liệu docs/trien-khai-vercel.md (liên kết từ docs/index.md) viết tới đâu? | Đủ để làm theo (Recommended) |
| 2 | Phạm vi ảnh hưởng | Gắn Story 6.11 (AR2); deploy thật và kiểm Safari, Chrome chưa nằm trong task. Đồng ý? | Gắn 6.11 (Recommended) |
