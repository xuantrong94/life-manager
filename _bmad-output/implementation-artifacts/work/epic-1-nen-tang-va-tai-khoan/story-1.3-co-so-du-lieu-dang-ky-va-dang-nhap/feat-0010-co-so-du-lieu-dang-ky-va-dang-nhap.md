---
id: feat-0010
type: feat
epic: "1"
story: "1.3"
title: "Cơ sở dữ liệu, đăng ký và đăng nhập"
description: "Docker Postgres 17, Drizzle + migration 4 bảng Better Auth, đăng ký/đăng nhập email + mật khẩu, proxy.ts bảo vệ route, requireUser(), đăng xuất."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-1]
phu: [AR2, AR3, AR11, AR12, NFR-3, UX-DR14]
created: 2026-11-23 13:47
closed: 2026-11-23 13:52
closed_by: agent
speckit_dir: specs/006-db-auth
---

# feat-0010 — Cơ sở dữ liệu, đăng ký và đăng nhập

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Docker Postgres 17, Drizzle + migration 4 bảng Better Auth, đăng ký/đăng nhập email + mật khẩu, proxy.ts bảo vệ route, requireUser(), đăng xuất.

## 2. Yêu cầu thô
Tạo task tiếp theo (Story 1.3 — Cơ sở dữ liệu, đăng ký và đăng nhập, Epic 1).

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23 (Spec Kit làm rõ, người dùng trả lời): chia task → 1 task trọn story 1.3; Docker → được phép chạy docker compose up -d (postgres:17) khi thực hiện; biểu mẫu → email + mật khẩu (+ tên hiển thị khi đăng ký), mật khẩu ≥ 8 ký tự, không xác minh email/quên mật khẩu; kiểm thử → Vitest cho logic/Zod + kiểm tay bằng curl với server dev và DB Docker.
Đối chiếu trùng lặp (registry find: đăng nhập, auth, đăng ký, db, Better Auth, user, requireUser): 4 bảng, fn:requireUser, route:/login, route:/register, route:/api/auth/[...all], feat:FR-1 đều planned → tái sử dụng.

## 4. Phân tích và gợi ý
Phân tích: (1) task lớn nhưng cùng một story, giữ 1 task theo quyết định người dùng; checklist chia nhỏ để theo dõi; (2) Docker: image postgres:17 cần mạng, container và volume local; ghi cổng và thông tin dev trong docker-compose.yml/.env.example (giá trị dev giả, không bí mật thật), `.env` nằm trong .gitignore; (3) Better Auth: dùng adapter Drizzle, bảng theo data-model.md (đặt tên số nhiều users/sessions/accounts/verifications cần ánh xạ modelName); (4) proxy.ts của Next 16 (thay middleware) chỉ kiểm cookie nhanh, kiểm thật ở requireUser() (AD-1); (5) lỗi đăng nhập chung chống dò email; (6) cookie Secure chỉ bật ở production (dev localhost http); (7) chuỗi giao diện đều qua t()/vi.ts, bổ sung khóa auth; (8) mật khẩu băm do Better Auth (scrypt), không tự viết; (9) migration đầu tiên chỉ qua drizzle-kit generate (AD-9); (10) phụ thuộc mới: better-auth, drizzle-orm, drizzle-kit, postgres (hoặc pg), zod; ghi phiên bản thật vào Stack; (11) Playwright chưa chạy (thuộc Story 6.10); (12) route `/` đang là trang giữ chỗ công khai, nay thuộc vùng bảo vệ của proxy → sau đăng nhập quay lại `/`.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:users, tbl:sessions, tbl:accounts, tbl:verifications (planned, src/db/schema.ts) | 4 bảng Better Auth trong migration đầu | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active khi có schema + migration | Tái sử dụng các mục planned (Recommended) |
| fn:requireUser (planned, src/lib/auth.ts) | requireUser() cho AD-1 | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active | Tái sử dụng các mục planned (Recommended) |
| route:/login, route:/register, route:/api/auth/[...all] (planned) | trang đăng nhập, đăng ký, handler Better Auth | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active | Tái sử dụng các mục planned (Recommended) |
| feat:FR-1 (planned) | đăng ký, đăng nhập, đăng xuất bằng email | giống hoàn toàn | cao | Tái sử dụng | story 1.3 phủ FR-1 | 1 task trọn story (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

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

## 7. Xác nhận của người dùng
Xác nhận, tạo task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit hỏi 4 câu làm rõ (phạm vi, Docker, biểu mẫu, kiểm thử) và tra registry

## 8. Phạm vi và tiêu chí chấp nhận
- Cho Docker Compose và `.env.example` (không bí mật thật), khi chạy `docker compose up -d && pnpm db:migrate`, thì có bốn bảng users, sessions, accounts, verifications và `lib/db.ts` kết nối được.
- Cho trang đăng ký, khi nhập email và mật khẩu hợp lệ, thì tạo tài khoản và đăng nhập; mật khẩu được băm, không lưu dạng rõ.
- Cho người chưa đăng nhập, khi vào bất kỳ Khu vực nào, thì `proxy.ts` chuyển về `/login` rồi quay lại trang đó sau đăng nhập; `requireUser()` kiểm tra lại ở server.
- Cho thông tin đăng nhập sai, khi gửi biểu mẫu, thì báo lỗi chung không tiết lộ email có tồn tại; cookie phiên HttpOnly, Secure (production), SameSite.
- Cho điện thoại 390px, khi mở biểu mẫu, thì bàn phím không che nút chính; khi đăng xuất, thì phiên bị hủy.
- `pnpm test`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py` xanh.

## 9. Checklist
- [x] docker-compose.yml + .env.example (giá trị dev giả); docker compose up -d chạy được
- [x] Cài drizzle-orm, drizzle-kit, driver Postgres, better-auth, zod; scripts db:generate/db:migrate; ghi phiên bản vào Stack
- [x] src/db/schema.ts 4 bảng + migration đầu bằng drizzle-kit generate; pnpm db:migrate tạo bảng
- [x] src/lib/db.ts kết nối DB
- [x] src/lib/auth.ts (Better Auth, cookie an toàn) + requireUser() + handler /api/auth/[...all]
- [x] src/proxy.ts: chuyển /login, quay lại trang cũ, chặn open redirect
- [x] Trang /register và /login (Zod, lỗi chung, mobile-first 390px, token màu, chuỗi qua t())
- [x] Đăng xuất hủy phiên
- [x] Vitest cho Zod/logic; kiểm tay curl: đăng ký, đăng nhập, sai mật khẩu, redirect, đăng xuất
- [x] Registry: bảng, requireUser, route planned → active; cập nhật feat:FR-1
- [x] Kiểm: pnpm test, lint, build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:users
~ tbl:sessions
~ tbl:accounts
~ tbl:verifications
~ fn:requireUser
~ route:/login
~ route:/register
~ route:/api/auth/[...all]
+ fn:auth
+ fn:db
+ fn:safeNext
+ fn:isPublicPath
+ act:loginAction
+ act:registerAction
+ act:logoutAction

## 11. Nhật ký task
- 2026-11-23 13:47 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 13:47 · started · ready → in-progress
- 2026-11-23 13:51 · review · in-progress → review
- 2026-11-23 13:52 · done · DB Postgres + Drizzle, đăng ký/đăng nhập email (Better Auth), proxy bảo vệ route, requireUser, đăng xuất

## 12. Kết quả và Report
Đã làm: docker-compose.yml (postgres:17) + .env.example (.env dev đã ignore); drizzle-orm/postgres/better-auth/zod/drizzle-kit, scripts db:generate/db:migrate; src/db/schema.ts 4 bảng + migration 0000 (drizzle-kit generate); src/lib/db.ts; src/lib/auth.ts (Better Auth + requireUser); handler /api/auth/[...all]; src/proxy.ts (chuyển /login?next=, chặn open redirect); server actions login/register/logout, trang /login /register mobile-first, token màu thêm vào globals.css, chuỗi auth trong vi.ts; trang chủ có nút Đăng xuất; e2e smoke đổi sang kiểm chuyển hướng /login. Kiểm thử: Vitest 16 test xanh, lint, tsc, build, registry check, validate xanh; docker compose up + migrate tạo đủ 4 bảng; curl: đăng ký, sai mật khẩu và email lạ cùng thông báo chung 401, cookie HttpOnly SameSite=Lax, mật khẩu băm trong DB, /todo chưa đăng nhập → 307 /login?next=%2Ftodo, đăng xuất hủy phiên (sessions=0); trình duyệt 390px: đăng nhập sai báo lỗi chung, đúng thì quay lại /todo, đăng xuất về /login. Lệch kế hoạch: cột bảng theo tên chuẩn Better Auth (account_id, provider_id, password…) thay vì tên trong data-model.md; Secure bật ở production (dev http). Việc còn lại: bàn phím thật trên điện thoại chưa thử (chỉ giả lập 390px, nút nằm sticky đáy); e2e Playwright chưa chạy; cột data-model.md chưa cập nhật theo tên Better Auth.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát: không phát hiện mở; chưa chạy bmad-code-review đa tác tử

