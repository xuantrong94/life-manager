| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| route:/ (planned, Dashboard, src/app/(site)/page.tsx) | trang giữ chỗ tại cùng file | giống: cùng đường dẫn và file; khác: nội dung giữ chỗ, Story 6.1 làm Dashboard thật | cao | Tái sử dụng | chuyển route:/ từ planned sang active bằng chính file này | Tối thiểu, đúng thứ cần (Recommended) |
| (không có mục nào khớp cn / classnames) | fn:cn tại src/lib/cn.ts | không có hàm tương đương trong registry | cao | Tạo mới | shadcn/ui cần hàm gộp class; mặc định ở utils.ts bị cấm nên đặt cn.ts và ghi vào locations.md | Đặt cn() ở src/lib/cn.ts (Recommended) |
