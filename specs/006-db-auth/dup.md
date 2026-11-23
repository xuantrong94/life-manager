| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:users, tbl:sessions, tbl:accounts, tbl:verifications (planned, src/db/schema.ts) | 4 bảng Better Auth trong migration đầu | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active khi có schema + migration | Tái sử dụng các mục planned (Recommended) |
| fn:requireUser (planned, src/lib/auth.ts) | requireUser() cho AD-1 | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active | Tái sử dụng các mục planned (Recommended) |
| route:/login, route:/register, route:/api/auth/[...all] (planned) | trang đăng nhập, đăng ký, handler Better Auth | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active | Tái sử dụng các mục planned (Recommended) |
| feat:FR-1 (planned) | đăng ký, đăng nhập, đăng xuất bằng email | giống hoàn toàn | cao | Tái sử dụng | story 1.3 phủ FR-1 | 1 task trọn story (Recommended) |
