---
title: Triển khai lên Vercel
status: draft
created: 2026-12-01
updated: 2026-12-01
---

# Triển khai lên Vercel + Neon

Hạ tầng đã chốt trong [Architecture Spine](../_bmad-output/planning-artifacts/architecture/architecture-life-manager-2026-11-22/ARCHITECTURE-SPINE.md): Vercel chạy ứng dụng, Neon Postgres lưu dữ liệu. Làm theo thứ tự từ trên xuống.

> Tính đến 2026-12-01, các bước trên Vercel và Neon **chưa được chạy thử**. Tên nút và menu của hai dịch vụ có thể khác.

Không ghi mật khẩu, khóa hay chuỗi kết nối thật vào file nào trong repo.

## 1. Đưa mã nguồn lên GitHub

Repo `xuantrong94/life-manager` là **public**: push sẽ công khai toàn bộ lịch sử commit, gồm cả `docs/`, `_bmad-output/`, `.claude/` và các mật khẩu chỉ dành cho máy dev (`docker-compose.yml`, file `test-account.md`). Không dùng lại những mật khẩu đó ở production hay dịch vụ khác.

Trước khi push:

- Chạy `git status`. File chưa commit sẽ không được deploy.
- Thêm file theo từng đường dẫn, không dùng `git add .`. File tài khoản thử và file tạm của máy bạn không nên lên repo.
- Chạy `git ls-files | /usr/bin/grep -E '(^|/)\.env'`. Không được có kết quả nào.

Thêm remote một lần (`github-personal` là alias SSH trong `~/.ssh/config` của máy chủ dự án; máy khác thì dùng địa chỉ SSH của mình):

```bash
git remote add origin git@github-personal:xuantrong94/life-manager.git
```

```bash
git push -u origin main
```

## 2. Tạo project Vercel và database Neon

1. Trên Vercel, tạo project mới bằng cách import repo trên. Framework là Next.js; giữ lệnh cài và lệnh build mặc định.
2. Tạo database Neon (qua mục Storage hoặc Marketplace của Vercel, hoặc trên neon.com).
3. Đặt database và Functions **cùng một vùng**, chẳng hạn Singapore.

Lấy hai chuỗi kết nối của Neon:

| Loại | Nhận biết | Dùng cho |
|---|---|---|
| Pooled | tên máy chủ có `-pooler` | ứng dụng trên Vercel |
| Trực tiếp (unpooled) | tên máy chủ không có `-pooler` | chạy migration từ máy bạn |

## 3. Đặt biến môi trường

Đặt trong phần cài đặt Environment Variables của project, cho môi trường **Production**. Phải đặt trước lần deploy đầu: `next build` dừng nếu thiếu `DATABASE_URL`.

| Biến | Giá trị |
|---|---|
| `DATABASE_URL` | chuỗi kết nối **pooled** |
| `BETTER_AUTH_SECRET` | chuỗi ngẫu nhiên mới cho production, tạo bằng lệnh bên dưới; không dùng lại của máy dev |
| `BETTER_AUTH_URL` | địa chỉ chính thức của ứng dụng, bắt đầu bằng `https://`, không có dấu `/` ở cuối. Trước lần deploy đầu chưa biết chắc địa chỉ thì điền địa chỉ dự kiến `https://<tên-project>.vercel.app`, rồi đối chiếu lại ở bước 5 |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1`, để Vercel dùng đúng bản pnpm ghi ở `packageManager` trong `package.json` |

```bash
openssl rand -base64 32
```

Nếu tích hợp Neon đã tự tạo `DATABASE_URL`, kiểm lại đó là chuỗi pooled.

Với cách đặt này, bản Preview (nhánh khác, pull request) không có `DATABASE_URL` nên build sẽ lỗi; bản Production không bị ảnh hưởng. Muốn dùng Preview thì đặt biến riêng cho nó, trỏ tới database riêng, **không** dùng chung database production. Preview chạy ở địa chỉ khác nên còn phải đặt `BETTER_AUTH_URL` khớp địa chỉ đó, nếu không đăng ký và đăng nhập có thể bị từ chối. Nếu tích hợp Neon tự thêm biến, kiểm xem nó có gán database production cho Preview không.

## 4. Tạo bảng (migration)

Lệnh build **không** tự chạy migration. Chạy từ máy bạn, **trước khi dùng ứng dụng**, và chạy lại mỗi khi bản sắp deploy có migration mới trong `src/db/migrations/`.

- Đứng ở đúng phiên bản sẽ deploy: `git status` không có thay đổi trong `src/db/` và đã `pnpm install`.
- Dùng chuỗi **trực tiếp**. Ba lệnh dưới giữ chuỗi này khỏi lịch sử shell. Lệnh đầu chờ bạn dán chuỗi rồi nhấn Enter; chữ dán vào không hiện lên.

```bash
read -rs DATABASE_URL && export DATABASE_URL
```

```bash
pnpm db:migrate
```

```bash
unset DATABASE_URL
```

Biến đã `export` được ưu tiên hơn `DATABASE_URL` trong `.env`. Nếu bỏ qua lệnh đầu, migration có thể chạy vào database trong `.env` (máy dev) mà không báo lỗi. Vì vậy hãy mở Neon và kiểm rằng các bảng đã được tạo. Nhớ `unset` khi xong, để lệnh sau không trỏ nhầm vào database production.

Với bản cập nhật sau này, migrate trước rồi mới đưa mã mới lên `main`, vì push lên `main` thường kích hoạt deploy ngay. Cách này chỉ an toàn khi migration không làm hỏng bản đang chạy (ví dụ chỉ thêm bảng, thêm cột có giá trị mặc định hoặc cho phép trống).

## 5. Deploy và kiểm tra

1. Deploy project. Xem log: bước cài thư viện và `next build` phải thành công.
2. So địa chỉ Production thật với `BETTER_AUTH_URL`. Nếu khác, sửa biến rồi **deploy lại** (đổi biến không tự áp dụng cho bản đã deploy).
3. Mở ứng dụng và kiểm:
   - Chưa đăng nhập mà vào trang chủ thì bị chuyển sang `/login`.
   - Đăng ký tài khoản mới bằng mật khẩu chỉ dùng cho ứng dụng này, đăng xuất, đăng nhập lại.
   - Mở từng trang: Dashboard, Lịch, To-do, Thu chi, Thói quen, Thực đơn, Ghi chú, Cài đặt. Với trang đã có tính năng, tạo thử một mục rồi tải lại trang.
   - Khi đã đăng nhập, `/dev/components` phải hiện trang không tìm thấy.

Việc kiểm trên Safari iOS và Chrome theo Story 6.11 trong [epics.md](../_bmad-output/planning-artifacts/epics.md) làm riêng.

## 6. Thông báo Telegram (FR-52)

Tính năng cần bạn tự tạo bot và đặt secret; mã nguồn không làm thay. Không dán token vào chat hay commit vào repo.

1. **Tạo bot:** mở Telegram, nhắn @BotFather, gửi `/newbot`, đặt tên và username (kết thúc bằng `bot`). Ghi lại token và username (không có `@`).
2. **Biến môi trường trên Vercel** (Production), sau đó **deploy lại**:
   - `TELEGRAM_BOT_TOKEN`: token của bot.
   - `TELEGRAM_BOT_USERNAME`: username của bot, không có `@`.
   - `TELEGRAM_WEBHOOK_SECRET`: chuỗi ngẫu nhiên, ví dụ `openssl rand -hex 24`.
   - `CRON_SECRET`: chuỗi ngẫu nhiên khác.
3. **Đăng ký webhook** một lần (thay phần trong ngoặc; chạy trên máy của bạn):

```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -d "url=https://<địa-chỉ-app>/api/telegram/webhook" \
  -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```

4. **Bộ kích hoạt theo giờ:** Vercel Hobby chỉ cron 1 lần/ngày, nên workflow `.github/workflows/notify.yml` gọi `/api/cron/notify` mỗi 10 phút (GitHub có thể trễ vài phút; hệ thống gửi bù trong 30 phút). Vào repo GitHub › Settings › Secrets and variables › Actions, thêm `APP_URL` (ví dụ `https://ten-app.vercel.app`, không có dấu `/` cuối) và `CRON_SECRET` (cùng giá trị với Vercel). Chạy thử bằng Actions › notify › Run workflow.
5. **Kiểm tra:** mở Cài đặt › Thông báo, bấm Liên kết Telegram, bấm Start trong bot, bấm Gửi tin thử.

Migration `0031_notifications.sql` thêm ba bảng `notification_*` (chỉ thêm bảng, an toàn với bản đang chạy).

## 7. Thông báo Web Push (FR-53)

Kênh thứ hai cạnh Telegram: thông báo hiện ngay trên trình duyệt hoặc trên điện thoại. Bạn tự tạo cặp khóa VAPID và đặt biến môi trường; không dán khóa riêng vào chat hay commit.

1. **Tạo khóa VAPID** một lần trên máy của bạn:

```bash
pnpm dlx web-push generate-vapid-keys
```

2. **Biến môi trường trên Vercel** (Production), sau đó **deploy lại**:
   - `VAPID_PUBLIC_KEY`: khóa công khai (Public Key) vừa tạo.
   - `VAPID_PRIVATE_KEY`: khóa riêng (Private Key), chỉ để trên máy chủ.
   - `VAPID_SUBJECT`: liên hệ của bạn, dạng `mailto:ban@example.com` hoặc địa chỉ https của app.
3. **Cron:** dùng chung workflow `notify.yml` của mục 6, không cần thêm gì.
4. **Android và máy tính:** mở Cài đặt › Thông báo, bấm Bật thông báo trên thiết bị này, cho phép quyền.
5. **iPhone (iOS 16.4 trở lên):** Safari › Chia sẻ › Thêm vào Màn hình chính, mở Life Manager từ biểu tượng mới rồi bật như trên. Mở trong tab Safari thường sẽ không nhận được thông báo.
6. **Kiểm tra:** bấm Gửi tin thử ở thẻ Thông báo trên trình duyệt. Thiết bị hết hạn sẽ tự bị xóa.

Migration `0032_web_push.sql` thêm bảng `push_subscriptions`, cột `channel` cho `notification_log` (mặc định `telegram`) và đổi chỉ mục chống trùng; an toàn với bản đang chạy. Service worker `public/sw.js` chỉ nhận thông báo, không lưu đệm trang.

## 8. Lưu ý

- **Đăng ký đang mở:** ai có địa chỉ ứng dụng cũng tạo được tài khoản. Giới hạn tần suất của Better Auth trên môi trường serverless chưa được kiểm tra; không nên dựa vào nó để chặn dò mật khẩu hay tạo tài khoản hàng loạt. Cân nhắc xử lý trước khi chia sẻ địa chỉ rộng rãi.
- **Cài thư viện lỗi trên Vercel:** dự án dùng pnpm 12 và chưa thử trên Vercel. Kiểm xem `ENABLE_EXPERIMENTAL_COREPACK=1` đã đặt chưa và log đang dùng bản pnpm nào. Vẫn lỗi thì giữ log lại và tạo task mới; đừng tự hạ phiên bản pnpm.
- **`ERR_PNPM_IGNORED_BUILDS`:** một thư viện có script cài đặt chưa được khai trong `allowBuilds` của `pnpm-workspace.yaml`. Xem kỹ thư viện đó rồi mới đặt `true` hoặc `false`.
