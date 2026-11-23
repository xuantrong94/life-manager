# Tài khoản test — feat-0012 (đăng nhập / đăng ký)

> Chỉ dùng cho máy phát triển. Tài khoản nằm trong Postgres Docker cục bộ (`docker compose up -d`, cơ sở dữ liệu `life_manager`), không tồn tại ở môi trường nào khác. Không dùng mật khẩu này cho dịch vụ thật.

| Mục | Giá trị |
|---|---|
| Tên hiển thị | Tài khoản thử |
| Email | `test.user@example.com` |
| Mật khẩu | `Test-2cd06367b978` |
| Địa chỉ | http://localhost:3000/login (chạy `pnpm dev`) |
| Tạo ngày | 2026-11-23, qua `POST /api/auth/sign-up/email` |

## Dùng để kiểm
- Đăng nhập đúng: vào `/login` → về trang chủ (hoặc trang trong `?next=`).
- Đăng nhập sai: đổi một ký tự mật khẩu → lỗi chung "Email hoặc mật khẩu chưa đúng".
- Email trùng: đăng ký lại `test.user@example.com` (hoặc `Test.User@Example.com`) → thông báo chung, không lộ email tồn tại.
- Đã đăng nhập mà vào `/login` hoặc `/register` → chuyển về trang chủ.

## Tạo lại khi mất dữ liệu (Docker volume bị xóa)
```bash
docker compose up -d --wait && pnpm db:migrate
pnpm dev   # cửa sổ khác
curl -X POST localhost:3000/api/auth/sign-up/email -H 'Content-Type: application/json' -H 'Origin: http://localhost:3000' \
  -d '{"name":"Tài khoản thử","email":"test.user@example.com","password":"<mật khẩu ở bảng trên>"}'
```
