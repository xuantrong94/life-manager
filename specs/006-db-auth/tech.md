Phạm vi: DB, xác thực email + mật khẩu, trang đăng ký/đăng nhập, proxy, đăng xuất. Vị trí theo locations.md (`src/lib/db.ts`, `src/lib/auth.ts`, `src/db/schema.ts`, `src/db/migrations/`, `src/app/(auth)/…`, `src/app/api/auth/[...all]/route.ts`).
1. `docker-compose.yml` (postgres:17, volume, cổng 5432) và `.env.example` (DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL; giá trị dev giả); `.env` ignore sẵn; chạy `docker compose up -d` (đã được phép).
2. Cài drizzle-orm, drizzle-kit, driver Postgres, better-auth, zod; scripts `db:generate`, `db:migrate`; `drizzle.config.ts`; ghi phiên bản thật vào Stack.
3. `src/db/schema.ts` 4 bảng theo data-model.md; migration đầu bằng `drizzle-kit generate`; `src/lib/db.ts` kết nối.
4. `src/lib/auth.ts`: cấu hình Better Auth (adapter Drizzle, email + mật khẩu, cookie HttpOnly/SameSite, Secure ở production) và `requireUser()` (AD-1); handler `src/app/api/auth/[...all]/route.ts`.
5. `src/proxy.ts`: chưa đăng nhập → `/login?next=…`; sau đăng nhập quay lại trang cũ (chặn open redirect, chỉ đường dẫn nội bộ); `/login`, `/register`, `/api/auth`, tài nguyên tĩnh được qua.
6. Trang `src/app/(auth)/login/page.tsx`, `register/page.tsx`; Zod kiểm đầu vào (email hợp lệ, mật khẩu ≥ 8, tên hiển thị); lỗi đăng nhập chung; nút đăng xuất; layout mobile-first 390px, bàn phím không che nút chính; token màu theo design-system (AD-7), chuỗi qua `t()` (khóa auth bổ sung vào vi.ts, giọng "bạn").
7. Test Vitest cho schema Zod/logic; kiểm tay: curl đăng ký, đăng nhập, sai mật khẩu, redirect khi chưa đăng nhập, đăng xuất.
8. Registry (khi in-progress): planned → active cho 4 bảng, fn:requireUser, 3 route; thêm route /login… nếu có mục mới; cập nhật feat:FR-1.
9. Kiểm: pnpm test, lint, build, registry check, validate.
Không tạo: xác minh email, quên/đổi mật khẩu, OAuth, bảng nghiệp vụ khác, cách ly dữ liệu nhiều feature (Story 1.4).
