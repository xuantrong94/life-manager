| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Lỗi "Can't resolve 'sharp'" tái hiện được bằng cài sạch frozen-lockfile. Phía bạn lỗi xảy ra thế nào? | Vercel build main |
| 1 | Nguyên nhân | pnpm-lock.yaml (commit e163f37) ghi sharp thiếu đuôi (@types/node@20.19.43) nên sharp không được cài. Bạn ghi nhận thế nào? | Đồng ý nguyên nhân |
| 2 | Phạm vi ảnh hưởng | Bug task sửa lockfile sharp nên gồm gì? | Sửa một dòng + test (Recommended) |
| 2 | Kiểm thử hồi quy | Kiểm hồi quy thế nào trước khi đóng task? | Cài sạch + build (Recommended) |
| 2 | Phạm vi ảnh hưởng | Sửa xong, bạn muốn làm đến đâu để Vercel build lại? | Commit và push (Recommended) |
