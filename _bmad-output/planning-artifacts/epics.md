---
title: Life Manager — Epic và Story
status: draft
created: 2026-11-22
updated: 2026-12-10
inputs:
  - prds/prd-life-manager-2026-11-22/prd.md
  - architecture/architecture-life-manager-2026-11-22/ARCHITECTURE-SPINE.md
  - architecture/architecture-life-manager-2026-11-22/data-model.md
  - ux-designs/ux-life-manager-2026-11-22/DESIGN.md
  - ux-designs/ux-life-manager-2026-11-22/EXPERIENCE.md
---

# Life Manager — Epic và Story

> Dựng lại ngày 2026-11-23 theo các bước kiểm của `bmad-create-epics-and-stories` và được Kyle rà soát; thay bản cũ. **Chưa có code.** FR và NFR không chép lại ở đây (nguồn gốc là PRD).
>
> **Truy vết yêu cầu:** hai bảng phủ — "Bản đồ phủ yêu cầu" (FR → story) và "Bản đồ phủ NFR, AR và UX-DR" — là **nguồn duy nhất** cho quan hệ story ↔ yêu cầu; script chỉ đọc hai bảng này. Chú thích `*(FR-n)*` ở tiêu đề story và dòng *Phủ: …* trong story chỉ là diễn giải cho người đọc; `validate.py` báo lỗi khi chúng lệch bảng. Mỗi story epic 1–6 phủ ít nhất một yêu cầu (FR, NFR, AR hoặc UX-DR); `*(không FR)*` nghĩa là story không phủ FR nào (phủ NFR/AR/UX-DR). Task của story nêu yêu cầu qua trường `fr` (mã FR) và `phu` (mã NFR/AR/UX-DR).
>
> Quy ước: tiêu chí chấp nhận dạng **Cho / Khi / Thì**; mỗi story nêu bảng và migration nó tạo.

## Kho yêu cầu bổ sung

### Yêu cầu từ kiến trúc (AR)
- **AR1** Next.js 16 App Router, TypeScript strict, Tailwind v4 + shadcn/ui, pnpm, Vitest, Playwright, lint; cấu trúc thư mục theo Structural Seed; font Be Vietnam Pro qua `next/font`; ghi phiên bản thật vào mục Stack.
- **AR2** PostgreSQL 17 local bằng Docker Compose; Drizzle + drizzle-kit; `.env.example` không chứa bí mật; production Vercel + Neon.
- **AR3** (AD-1) Mọi truy cập dữ liệu qua `requireUser()` và kiểm quyền: mặc định lọc `user_id`; ngoại lệ chỉ cho dữ liệu dùng chung và dữ liệu theo Phòng khai ở AD-1; cấm `db.select()` ngoài `queries.ts`/`actions.ts`; test cách ly hai người dùng cho mọi feature.
- **AR4** (AD-2) Đọc ở Server Component, ghi bằng Server Action kiểm Zod, trả `{ ok: true, data } | { ok: false, error: { code, message } }` với `message` tiếng Việt.
- **AR5** (AD-3) Tiền là số nguyên VND (`bigint`), hiển thị qua `lib/money.ts`.
- **AR6** (AD-4) Thời điểm lưu UTC, "ngày" theo múi giờ người dùng (mặc định Asia/Ho_Chi_Minh) qua `lib/dates.ts`, tuần bắt đầu thứ Hai, logic nhận `now` làm tham số.
- **AR7** (AD-5) `listCalendarItems`/`listTodoItems` theo feature nguồn; kiểu chuẩn ở `lib/aggregate-types.ts`; bảng ánh xạ `source → handler` ở `features/todo/aggregate.ts`.
- **AR8** (AD-6) Logic nghiệp vụ là hàm thuần trong `logic.ts`, không chạm DB, có Vitest.
- **AR9** (AD-7) Màu, cỡ chữ, bo góc từ token Tailwind (`@theme`) sinh từ DESIGN.md; không hard-code; mobile-first.
- **AR10** (AD-8) Chuỗi giao diện ở `src/lib/i18n/vi.ts`; ngày/số định dạng `Intl` locale `vi-VN`.
- **AR11** `proxy.ts` chặn route chưa đăng nhập; Better Auth cookie phiên; biến môi trường `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.
- **AR12** (AD-9) Lược đồ chỉ đổi qua migration `drizzle-kit generate` được commit; quy ước đặt tên kebab-case/PascalCase, bảng `snake_case`.

### Yêu cầu UX (UX-DR)
- **UX-DR1** Token màu pastel theo khu vực, chữ Be Vietnam Pro, bo góc, spacing từ DESIGN.md vào `@theme`; chế độ sáng/tối theo hệ thống.
- **UX-DR2** Điều hướng: điện thoại tab bar dưới 4 mục + "Thêm" + nút "+" nổi (chừa safe-area, không che nội dung); tablet tab bar hoặc thanh bên thu gọn; desktop thanh bên + "+ Thêm" ở thanh trên. Không hamburger cho điều hướng chính.
- **UX-DR3** Thêm/sửa nhanh bằng bottom sheet (điện thoại) / hộp thoại (desktop): ô đầu tự lấy tiêu điểm, nút "Lưu" dính đáy, vuốt xuống hoặc "Hủy" đóng (hỏi lại nếu nhập dở), giữ tiêu điểm trong sheet, Esc đóng, trả tiêu điểm về nút mở.
- **UX-DR4** Danh sách có hành động: chạm hàng mở chi tiết, hộp kiểm bên trái, sửa/xóa ở menu "⋯" (vuốt ngang không phải cách duy nhất).
- **UX-DR5** Chip lọc cuộn ngang, giữ lựa chọn khi chuyển tháng/ngày.
- **UX-DR6** Chuyển kỳ ‹ Hôm nay › cho ngày (To-do), tháng (Lịch, Thu chi), tuần (Thực đơn).
- **UX-DR7** Thanh tiến độ luôn kèm nhãn chữ và `role="progressbar"` có giá trị; không chỉ dựa vào màu.
- **UX-DR8** Nhập tiền: bàn phím số, phân cách nghìn ngay khi gõ, chip gợi ý số tiền thường dùng.
- **UX-DR9** Xóa bằng hoàn tác (dòng phản hồi tại chỗ "Đã xóa · Hoàn tác" 6 giây kèm vòng đếm ngược; trước feat-0092 là toast) thay vì hỏi xác nhận; trừ xóa nhiều dữ liệu cùng lúc (xóa Thói quen có lịch sử) thì hỏi xác nhận.
- **UX-DR10** Trạng thái: đang tải = skeleton cùng hình dạng (tiêu chí: EXPERIENCE.md, mục "Skeleton"); rỗng = biểu tượng + câu mời + nút (thẻ Dashboard "Chưa có dữ liệu", không hiện "0"); lỗi tải = khối lỗi + "Thử lại"; lỗi lưu = hoàn lại lạc quan + phản hồi lỗi tại chỗ (feat-0092, trước đây là toast), giữ dữ liệu đã nhập; mất mạng = banner "Không có kết nối" và chặn ghi; vượt ngân sách/quá hạn = `danger` kèm chữ; chưa đăng nhập = về `/login` rồi quay lại.
- **UX-DR11** Tương tác: tick lạc quan; menu "+" 5 lựa chọn (Việc, Sự kiện, Giao dịch, Ghi nhận thói quen, Ghi chú) mặc định ngày hôm nay/ngày đang xem; lịch điện thoại chạm ngày → danh sách ngày nửa dưới; kéo thả chỉ desktop và có cách thay thế trên điện thoại; tự lưu Ghi chú sau 800ms kèm "Đã lưu".
- **UX-DR12** Trợ năng: tương phản ≥ 4.5:1 hai chế độ; vùng chạm ≥ 36×36px dưới 640px và ≥ 44×44px từ 640px (`feat-0077`), khoảng cách ≥ 8px; bàn phím (lưới lịch mũi tên + Enter, hộp kiểm Space); `aria-label` cho nút biểu tượng; tôn trọng `prefers-reduced-motion`; bố cục không vỡ ở chữ 200%.
- **UX-DR13** Responsive: thẻ tổng quan 2/3/5 cột; Dashboard điện thoại (lời chào → To-do → Thẻ → Lịch), tablet (Thẻ → Lịch/To-do hai cột), desktop (Thẻ → Lịch trái + To-do phải); Lịch điện thoại chấm màu + danh sách ngày; Thực đơn tuần điện thoại là dải 7 ngày + danh sách bữa trưa, tối, phụ.
- **UX-DR14** Giọng điệu tiếng Việt thân thiện ("bạn"), lỗi nói rõ việc cần làm tiếp, không đổ lỗi, không ngôn ngữ ép buộc; không popup chào mừng, không bảng cuộn ngang, không streak gây áp lực.

## Bản đồ phủ yêu cầu

| FR | Story | FR | Story |
|---|---|---|---|
| FR-1 | 1.3 | FR-22 | 3.5 |
| FR-2 | 1.4 | FR-23 | 3.6 |
| FR-3 | 1.6 | FR-24 | 3.7 |
| FR-4 | 6.1 | FR-25 | 3.1 |
| FR-5 | 6.2 | FR-26 | 4.1 |
| FR-6 | 6.3 | FR-27 | 4.2 |
| FR-7 | 6.4 | FR-28 | 4.3 |
| FR-8 | 2.6 | FR-29 | 4.4 |
| FR-9 | 2.5 | FR-30 | 4.5 |
| FR-10 | 2.7 | FR-31 | 4.6 |
| FR-11 | 3.8, 4.9, 5.3 | FR-32 | 4.7 |
| FR-12 | 2.6 | FR-33 | 4.8 |
| FR-13 | 2.1 | FR-34 | 5.1, 5.13, 5.14 |
| FR-14 | 2.2 | FR-35 | 5.2 |
| FR-15 | 2.3 | FR-36 | 5.3 |
| FR-16 | 3.8, 4.9 | FR-37 | 5.4 |
| FR-17 | 2.4 | FR-38 | 5.5 |
| FR-18 | 3.2 | FR-39 | 5.6 |
| FR-19 | 3.1 | FR-40 | 6.5 |
| FR-20 | 3.4 | FR-41 | 6.6 |
| FR-21 | 3.3 | FR-42 | 6.7 |
| FR-43 | 5.7, 5.13 | FR-44 | 5.8 |
| FR-45 | 5.9 | FR-46 | 5.10 |
| FR-47 | 5.11 | FR-48 | 5.12 |
| FR-49 | 8.1, 8.2 | FR-50 | 8.3 |
| FR-51 | 8.1, 8.2 | FR-52 | 9.1, 9.3 |
| FR-53 | 9.2 |  |  |

## Bản đồ phủ NFR, AR và UX-DR

| Yêu cầu | Story |
|---|---|
| NFR-1 Mobile-first | 1.5 và tiêu chí di động của mọi story giao diện |
| NFR-2 Hiệu năng | 2.2, 6.8, 7.5 |
| NFR-3 Bảo mật | 1.3, 1.4, 8.1, 8.3 |
| NFR-4 Trợ năng | 1.5, 2.6, 6.9 |
| NFR-5 Tiếng Việt | 1.2 |
| NFR-6 Thời gian và tiền | 1.2, 3.1 |
| NFR-7 Giao diện sáng/tối | 1.5 |
| NFR-8 Trình duyệt | 6.11, 8.3 |
| NFR-9 Di chuyển dữ liệu | 6.7 |
| AR1 | 1.1, 6.10, 8.4 |
| AR2 | 1.3, 6.11 |
| AR3 | 1.3, 1.4 |
| AR4 | 1.4, 8.1 |
| AR5 | 3.1, 3.2 |
| AR6 | 1.2, 4.3, 7.11, 8.1 |
| AR7 | 2.1, 2.2, 3.8, 4.9, 6.2, 7.2 |
| AR8 | 2.4, 2.7, 3.5, 4.3, 5.3, 7.3, 8.1 |
| AR9 | 1.5, 7.15 |
| AR10 | 1.2, 7.1, 7.7, 7.8, 7.9, 7.10, 7.12, 7.13, 7.14, 7.15, 8.2 |
| AR11 | 1.3, 6.11 |
| AR12 | 1.1, 1.3, 7.11 |
| UX-DR1 | 1.5 |
| UX-DR2 | 1.5, 7.1, 7.15 |
| UX-DR3 | 1.5, 2.1, 2.5, 6.5, 7.8, 7.9, 7.10, 7.12, 7.13, 7.14, 8.2 |
| UX-DR4 | 2.1, 7.8, 7.9, 7.11 |
| UX-DR5 | 2.3, 2.6 |
| UX-DR6 | 2.3, 3.3, 5.2 |
| UX-DR7 | 1.5, 2.2, 3.4, 7.3, 7.7, 7.8, 7.9, 7.14 |
| UX-DR8 | 3.2 |
| UX-DR9 | 2.1, 2.5, 4.8, 7.14 |
| UX-DR10 | 1.5, 3.4, 6.2, 7.3, 7.6, 7.7, 7.12, 7.13, 7.14, 8.2, 8.3 |
| UX-DR11 | 2.2, 2.3, 2.6, 5.2, 5.4, 6.3, 6.5, 7.4, 7.13, 8.2 |
| UX-DR12 | 1.5, 2.6, 4.4, 6.9, 7.1, 7.5, 7.10, 7.12, 7.13, 7.14, 7.15, 8.2, 8.3 |
| UX-DR13 | 1.5, 2.6, 5.2, 6.1, 6.2, 7.2, 7.4, 7.7, 7.13 |
| UX-DR14 | 1.3, 6.1, 7.2, 7.6 |

---

## Epic 1 — Nền tảng và Tài khoản
**Mục tiêu:** có khung website chạy được, người dùng đăng ký/đăng nhập, dữ liệu mỗi người cách ly, giao diện di động trước. **Phụ thuộc:** không.

### Story 1.1 — Khởi tạo dự án *(không FR)*
Là lập trình viên, tôi có một dự án Next.js chạy được cùng công cụ kiểm tra để mọi story sau làm trên cùng một nền. *Phủ: AR1, AR12.*
- **Cho** máy sạch, **khi** chạy `pnpm install && pnpm dev`, **thì** trang mặc định tải được ở `localhost`.
- **Cho** dự án vừa khởi tạo, **khi** chạy `pnpm test`, `pnpm lint`, `pnpm build`, **thì** cả ba xanh.
- **Cho** cấu trúc thư mục, **khi** so với "Structural Seed" của kiến trúc, **thì** khớp; font Be Vietnam Pro nạp qua `next/font`; không có thư mục `utils/`, `helpers/`, `common/`, `misc/`.
- **Cho** phiên bản thư viện đã cài, **khi** hoàn tất, **thì** số phiên bản thật được ghi vào mục Stack của ARCHITECTURE-SPINE.md.

### Story 1.2 — Chuỗi giao diện và ngày giờ nền tảng *(không FR)*
Là lập trình viên, tôi có một nơi duy nhất cho chuỗi tiếng Việt và hàm ngày giờ để mọi story sau dùng chung, không viết lại. *Phủ: AR6, AR10, NFR-5, NFR-6.*
- **Cho** `src/lib/i18n/vi.ts`, **khi** một component cần chữ, **thì** lấy theo khóa, không hard-code; ngày và số định dạng bằng `Intl` locale `vi-VN` ("Chủ nhật, 22 tháng 11, 2026").
- **Cho** `src/lib/dates.ts` nhận `now` và múi giờ, **khi** quy ngày theo múi giờ `Asia/Ho_Chi_Minh`, **thì** đúng ở biên nửa đêm; tuần bắt đầu thứ Hai.
- **Cho** các hàm thuần trên, **khi** chạy Vitest, **thì** có test cho biên đổi ngày, đổi tuần, đổi tháng và chuyển múi giờ.

### Story 1.3 — Cơ sở dữ liệu, đăng ký và đăng nhập *(FR-1)*
Là người dùng mới, tôi đăng ký và đăng nhập bằng email để có không gian dữ liệu riêng. *Phủ: AR2, AR3, AR11, AR12, NFR-3, UX-DR14. Bảng/migration: `users`, `sessions`, `accounts`, `verifications` (migration đầu tiên).*
- **Cho** Docker Compose và `.env.example` (không chứa bí mật thật), **khi** chạy `docker compose up -d && pnpm db:migrate`, **thì** có bốn bảng trên và `lib/db.ts` kết nối được.
- **Cho** trang đăng ký, **khi** nhập email và mật khẩu hợp lệ, **thì** tạo tài khoản và đăng nhập; mật khẩu được băm, không lưu dạng rõ.
- **Cho** người chưa đăng nhập, **khi** vào bất kỳ Khu vực nào, **thì** `proxy.ts` chuyển về `/login` rồi quay lại trang đó sau đăng nhập; `requireUser()` kiểm tra lại ở server.
- **Cho** thông tin đăng nhập sai, **khi** gửi biểu mẫu, **thì** báo lỗi chung không tiết lộ email có tồn tại; cookie phiên `HttpOnly`, `Secure`, `SameSite`.
- **Cho** điện thoại 390px, **khi** mở biểu mẫu, **thì** bàn phím không che nút chính; **khi** đăng xuất, **thì** phiên bị hủy.

### Story 1.4 — Cách ly dữ liệu giữa người dùng *(FR-2)*
Là người dùng, tôi chỉ thấy dữ liệu của chính mình để thông tin cá nhân không bị lộ. *Phủ: AR3, AR4, NFR-3.*
- **Cho** khuôn truy vấn (`requireUser()` + lọc `user_id`) và khuôn Server Action (kiểm Zod, trả `{ ok, data | error }` với `message` tiếng Việt), **khi** một feature mới viết, **thì** dùng đúng các khuôn này làm mẫu.
- **Cho** hai tài khoản A và B, **khi** A truy vấn hoặc đoán id bản ghi của B, **thì** không đọc hay ghi được; có test tự động dùng lại cho các epic sau.
- **Cho** mã nguồn, **khi** kiểm tra, **thì** không có `db.select()` ngoài `queries.ts`/`actions.ts`.

### Story 1.5 — Khung giao diện di động trước *(không FR)*
Là người dùng điện thoại, tôi có khung điều hướng một tay và giao diện nhất quán để mọi khu vực dùng chung. *Phủ: UX-DR1, UX-DR2, UX-DR3, UX-DR7, UX-DR10, UX-DR12, UX-DR13, AR9, NFR-1, NFR-4, NFR-7.*
- **Cho** layout `(site)` ở điện thoại, **khi** mở trang, **thì** có tab bar dưới 4 mục + "Thêm" + nút "+" nổi, chừa safe-area iPhone, nút "+" không che nội dung; desktop có thanh bên; tablet tab bar hoặc thanh bên thu gọn.
- **Cho** token từ DESIGN.md trong `@theme`, **khi** hệ thống ở chế độ tối, **thì** dùng bộ màu tối; không có mã màu hard-code trong component.
- **Cho** các thành phần dùng chung Card, Chip, ProgressBar (kèm nhãn chữ, `role="progressbar"`), EmptyState, Sheet (bottom sheet/hộp thoại), Skeleton, Toast, **khi** dùng ở bất kỳ trang, **thì** hành vi theo mục State Patterns của EXPERIENCE.md, kể cả banner "Không có kết nối" và chặn ghi khi mất mạng.
- **Cho** màn hình 375px hoặc chữ phóng 200%, **khi** xem, **thì** bố cục không vỡ, vùng chạm ≥ 44px, khoảng cách ≥ 8px; `prefers-reduced-motion` được tôn trọng.

### Story 1.6 — Hồ sơ và cài đặt *(FR-3)*
Là người dùng, tôi đổi tên hiển thị và giao diện sáng/tối để website hợp thói quen của tôi (bỏ tùy chọn múi giờ và ngày đầu tuần vì phiên bản chỉ sử dụng ở Việt Nam, giữ cố định `Asia/Ho_Chi_Minh` và tuần bắt đầu thứ Hai). *Bảng/migration: `user_settings`.*
- **Cho** trang `/settings`, **khi** đổi tên hiển thị hoặc giao diện sáng/tối/hệ thống, **thì** tên hiển thị cập nhật vào `users.name` (hiện ở thanh bên và `/more`), giao diện lưu vào `user_settings` cùng cookie để áp dụng ngay và không nháy màu khi tải lại.
- **Cho** người dùng chưa có bản ghi `user_settings`, **khi** mở `/settings`, **thì** dùng mặc định giao diện Hệ thống; hai tài khoản cách ly dữ liệu theo `user_id`.

---

## Epic 2 — Lịch và To-do
**Mục tiêu:** trục thời gian của website; nền cho việc gộp từ các khu vực khác. **Phụ thuộc:** Epic 1.

### Story 2.1 — Tạo, sửa, xóa Việc *(FR-13)*
Là người dùng, tôi ghi các việc cần làm trong ngày để nhớ và theo dõi. *Phủ: AR7, UX-DR3, UX-DR4, UX-DR9. Bảng/migration: `todos`.*
- **Cho** bottom sheet thêm Việc, **khi** nhập tiêu đề, ngày, giờ tùy chọn, thời lượng tùy chọn, thẻ (ví dụ Routine), **thì** lưu vào `todos` và hiện trong danh sách ngày.
- **Cho** một Việc, **khi** sửa hoặc xóa từ menu "⋯", **thì** cập nhật; xóa hiện toast "Đã xóa · Hoàn tác" 6 giây và Hoàn tác khôi phục lại.
- **Cho** `lib/aggregate-types.ts`, **khi** một khu vực khác cần đưa mục vào Lịch hoặc To-do, **thì** có kiểu chuẩn `TodoItem`, `CalendarItem`.

### Story 2.2 — Tick và tiến độ *(FR-14)*
Là người dùng, tôi tick việc xong và thấy tiến độ đổi ngay để có động lực. *Phủ: AR7, UX-DR7, UX-DR11, NFR-2.*
- **Cho** một Việc, **khi** tick hoặc bỏ tick, **thì** "x/y việc đã xong" và thanh tiến độ đổi ngay (lạc quan, thấy được ≤ 100ms); lưu lỗi thì hoàn lại và báo toast.
- **Cho** `features/todo/aggregate.ts`, **khi** tick một Việc gộp, **thì** gọi handler của nguồn qua bảng ánh xạ `source → handler`; Việc của chính To-do có handler riêng; thêm nguồn mới không phải sửa To-do.

### Story 2.3 — Chuyển ngày và lọc *(FR-15)*
Là người dùng, tôi xem việc theo ngày và lọc để tìm đúng việc. *Phủ: UX-DR5, UX-DR6, UX-DR11. Bảng/migration: bổ sung cột `sort_order` trên `todos` (`0007`).* *(Đã làm ở `feat-0019` và `feat-0026`.)*
- **Cho** trang To-do, **khi** chuyển ‹ Hôm nay ›, **thì** hiện việc của ngày đó *(đã làm ở `feat-0019` qua tham số URL `?date=YYYY-MM-DD`)*.
- **Cho** trang đầy đủ, **khi** lọc Hôm nay / Sắp tới / Quá hạn / Đã xong, **thì** đúng tập việc; lựa chọn lọc được giữ *(đã làm ở `feat-0019` qua tham số URL `?filter=today|upcoming|overdue|done`)*.
- **Cho** việc cần sắp xếp thủ công, **khi** dùng điện thoại, **thì** có cách thay thế không kéo thả; kéo thả chỉ ở desktop *(đã làm ở `feat-0026` với cột `sort_order` trên `todos`, kéo thả `@dnd-kit` qua tay cầm `⋮⋮` từ 768px trở lên, menu "Chuyển lên" / "Chuyển xuống" cho điện thoại và bàn phím, thông báo `aria-live` tiếng Việt và phản hồi lạc quan)*.

### Story 2.4 — Việc lặp (Routine) *(FR-17)*
Là người dùng, tôi lặp việc hằng ngày hoặc hằng tuần để không phải tạo lại. *Phủ: AR8. Bảng/migration: `todo_completions`.* *(Đã làm ở `feat-0022`.)*
- **Cho** một Việc lặp hằng ngày hoặc hằng tuần, **khi** tick một ngày, **thì** chỉ ngày đó hoàn thành (`todo_completions`, mỗi ngày độc lập) *(đã làm ở `feat-0022`)*.
- **Cho** hàm mở rộng lặp (hàm thuần), **khi** chạy Vitest, **thì** đúng ở biên đổi tuần, đổi tháng và múi giờ *(đã làm ở `feat-0022` qua `todoOccursOn` và `isoWeekday`)*.

### Story 2.5 — Tạo, sửa, xóa Sự kiện *(FR-9)*
Là người dùng, tôi ghi sự kiện vào lịch để không bỏ lỡ. *Phủ: UX-DR3, UX-DR9. Bảng/migration: `events`.* *(Đã làm ở `feat-0023`; lưới lịch tháng/tuần và lọc theo loại thuộc Story 2.6.)*
- **Cho** bottom sheet, **khi** nhập tiêu đề, giờ (hoặc cả ngày), màu, ghi chú, **thì** lưu vào `events` *(đã làm ở `feat-0023` với hỗ trợ Sự kiện một ngày hoặc nhiều ngày tối đa 366 ngày, 6 màu token và danh sách theo ngày trên `/calendar`)*.
- **Cho** một Sự kiện, **khi** sửa hoặc xóa, **thì** cập nhật; xóa có toast Hoàn tác 6 giây *(đã làm ở `feat-0023`)*.

### Story 2.6 — Lịch tháng và tuần, lọc theo loại *(FR-8, FR-12)*
Là người dùng, tôi xem lịch tháng và tuần để biết mình có gì. *Phủ: UX-DR5, UX-DR11, UX-DR12, UX-DR13, NFR-4.* *(Đã làm ở `feat-0024` cho nguồn Sự kiện; các nguồn Hóa đơn, Bài tập, Đi chợ sẽ cắm vào `CALENDAR_TYPE_CHIPS` và `listCalendarItems` khi các Epic 3, 4, 6 hoàn thành.)*
- **Cho** trang Lịch, **khi** mở, **thì** mặc định chế độ tháng, có chế độ tuần, nút "Hôm nay", chuyển tháng/tuần, ngày hôm nay được đánh dấu *(đã làm ở `feat-0024` qua `?view=month|week&date=`, `CalendarToolbar`, `CalendarGrid` 6×7 ô tháng / 7 ô tuần)*.
- **Cho** điện thoại, **khi** chạm một ô ngày, **thì** danh sách mục của ngày hiện ở nửa dưới (ô là chấm màu); desktop hiện nhãn trong ô *(đã làm ở `feat-0024`)*.
- **Cho** chip lọc theo loại Mục lịch, **khi** bật/tắt hoặc chuyển tháng, **thì** hiển thị đúng và giữ lựa chọn *(đã làm ở `feat-0024` qua `CalendarTypeChips` và tham số URL `?types=`)*.
- **Cho** lưới lịch, **khi** dùng bàn phím, **thì** mũi tên di chuyển, Enter mở ngày; Lịch gọi `listCalendarItems` của các feature nguồn khi chúng đã có *(đã làm điều hướng bàn phím roving tabindex ở `feat-0024`; các nguồn khác chờ Epic 3, 4, 6)*.

### Story 2.7 — Sự kiện lặp *(FR-10)*
Là người dùng, tôi lặp sự kiện theo chu kỳ để không tạo từng lần. *Phủ: AR8. Bảng/migration: bổ sung cột `repeat`, `repeat_days`, `repeat_until` trên `events` (`0006`).* *(Đã làm ở `feat-0025`.)*
- **Cho** một Sự kiện, **khi** chọn lặp không/ngày/tuần/tháng/năm và ngày kết thúc tùy chọn, **thì** các lần lặp hiện đúng trên lịch, mở rộng khi đọc *(đã làm ở `feat-0025` qua `expandEventOccurrences`, `groupEventsByDate` và `listEventsInRange`)*.
- **Cho** sửa một lần lặp, **khi** lưu, **thì** áp dụng cho cả chuỗi và giao diện ghi rõ điều đó *(đã làm ở `feat-0025` với dòng nhắc "Áp dụng cho cả chuỗi..." trong `EventSheet`, menu "Sửa cả chuỗi" / "Xóa cả chuỗi" và toast Hoàn tác 6 giây)*.
- **Cho** hàm mở rộng sự kiện lặp, **khi** chạy Vitest, **thì** đúng ở biên cuối tháng và năm nhuận *(đã làm ở `feat-0025` với kẹp ngày 29–31 hằng tháng và 29/02 hằng năm qua `addMonths`)*.

---

## Epic 3 — Thu chi và hóa đơn
**Mục tiêu:** quản lý tiền cá nhân, hóa đơn liên thông với Lịch và To-do. **Phụ thuộc:** Epic 1, Epic 2 (Story 3.8).

### Story 3.1 — Ví, Danh mục và định dạng tiền *(FR-19, FR-25)*
Là người dùng, tôi có sẵn Ví và Danh mục và thấy tiền hiển thị nhất quán. *Phủ: AR5, NFR-6. Bảng/migration: `fin_accounts`, `fin_categories` (`0008`).* *(Đã làm ở `feat-0027`.)*
- **Cho** `lib/money.ts` (`formatVnd`, `formatVndShort`, `parseVnd`), **khi** chạy Vitest, **thì** 17.600.000đ ↔ 17,6tr đúng và không dùng số thực *(đã làm ở `feat-0027` bằng số học nguyên `BigInt`, kẹp `0..10^13`)*.
- **Cho** tài khoản mới, **khi** vào Thu chi, **thì** có bộ Danh mục mặc định *(đã làm ở `feat-0027` qua `ensureFinanceDefaults` có `pg_advisory_xact_lock`, gieo Ví "Tiền mặt" + 8 Danh mục chi + 3 Danh mục thu)*.
- **Cho** Ví và Danh mục, **khi** thêm, sửa hoặc ẩn, **thì** lưu đúng; mục đã ẩn không hiện ở danh sách chọn nhưng giữ lịch sử *(đã làm ở `feat-0027` trên `/finance` với 2 tab Ví/Danh mục, sheet thêm/sửa, nhóm "ĐÃ ẨN", `listActiveWallets` và `listActiveCategories`)*.

### Story 3.2 — Ghi Giao dịch *(FR-18)*
Là người dùng, tôi ghi nhanh một khoản thu chi để biết tiền đi đâu. *Phủ: AR5, UX-DR8. Bảng/migration: `fin_transactions` (`0009`).* *(Đã làm ở `feat-0028`.)*
- **Cho** nút "+" ở bất kỳ trang, **khi** chọn "Giao dịch", **thì** bàn phím số mở sẵn; gõ số tiền, chọn Danh mục, bấm Lưu: tổng ≤ 3 thao tác *(đã làm ở `feat-0028` qua `QuickAddSheet` + `TransactionSheet` với `inputMode="numeric"`, `data-autofocus` và toast "Đã lưu giao dịch · Xem" khi lưu ở trang khác)*.
- **Cho** số tiền nhập, **khi** gõ, **thì** hiện phân cách nghìn; số tiền lưu `bigint` đồng, không số thực *(đã làm ở `feat-0028` qua `formatAmountInput`, `parseVnd` và cột `amount_vnd bigint`)*.
- **Cho** một Giao dịch, **khi** sửa hoặc xóa, **thì** cập nhật; thu hoặc chi, Ví, ngày và ghi chú được lưu *(đã làm ở `feat-0028` trên tab Giao dịch `/finance?tab=transactions` với `TransactionList`, `TransactionRowMenu`, xóa mềm `deleted_at` và Hoàn tác 6 giây)*.

### Story 3.3 — Tổng quan tháng và danh sách Giao dịch *(FR-21)*
Là người dùng, tôi xem tổng thu, chi và còn lại theo tháng để nắm tình hình. *Phủ: UX-DR6.* *(Đã làm ở `feat-0029`.)*
- **Cho** một tháng, **khi** mở Tổng quan, **thì** hiện tổng thu, tổng chi, còn lại đúng *(đã làm ở `feat-0029` với tab Tổng quan mặc định trên `/finance`, 3 thẻ chỉ số `bg-card-green`/`bg-card-pink`/`bg-card-blue`, rút gọn `formatVndShort` trên mobile kèm `.sr-only` đầy đủ, nhãn chữ `"Vượt thu"` khi Còn lại âm và phân rã Chi theo danh mục kèm `ProgressBar`)*.
- **Cho** danh sách Giao dịch, **khi** lọc theo tháng, Danh mục, Ví, **thì** đúng tập; ‹ Hôm nay › đổi tháng *(đã làm ở `feat-0029` qua `FinanceMonthNav`, `FinanceFilters`, `getMonthSummary`, `getExpenseByCategory`, `listTransactionsInMonth` và giữ bộ lọc URL `?month=YYYY-MM&category=<id>&wallet=<id>` khi chuyển qua lại giữa Tổng quan và Giao dịch)*.

### Story 3.4 — Ngân sách tháng *(FR-20)*
Là người dùng, tôi đặt ngân sách để biết khi nào chi quá tay. *Phủ: UX-DR7, UX-DR10. Bảng/migration: `fin_budgets` (`0010`).* *(Đã làm ở `feat-0030`.)*
- **Cho** một tháng, **khi** đặt ngân sách tổng và/hoặc theo Danh mục, **thì** lưu (mỗi tháng và Danh mục một hạn mức) *(đã làm ở `feat-0030` trên `/finance?tab=budgets` với 2 chỉ mục duy nhất từng phần trên `fin_budgets`, `setBudgetAction` upsert tuyệt đối, `removeBudgetAction` kèm Hoàn tác 6 giây và `copyBudgetsFromPreviousMonthAction` chỉ thêm dòng thiếu)*.
- **Cho** chi tiêu trong tháng, **khi** xem, **thì** hiện "đã chi / hạn mức" kèm thanh tiến độ có nhãn chữ *(đã làm ở `feat-0030` qua `getBudgetsForMonth`, `describeBudget`, `BudgetList` và `ProgressBar` hiển thị `"Đã chi X / Y"` + `"Còn lại Z"` kèm nhãn `.sr-only` số đầy đủ)*.
- **Cho** chi vượt hạn mức, **khi** hiển thị, **thì** thanh và nhãn đổi `danger` kèm chữ ("Vượt 1,2tr") *(đã làm ở `feat-0030` qua `budgetStatus(spent, limit)` khi `spent > limit`, thanh `ProgressBar` đổi `bg-danger` và chữ trạng thái đổi `text-danger font-semibold` `"Vượt …"`)*.

### Story 3.5 — Hóa đơn định kỳ *(FR-22)*
Là người dùng, tôi theo dõi hóa đơn định kỳ để không trễ hạn. *Phủ: AR8. Bảng/migration: `fin_bills` (`0011`).* *(Đã làm ở `feat-0031`.)*
- **Cho** Hóa đơn (tên, số tiền, chu kỳ tuần/tháng/năm, hạn kế tiếp), **khi** tạo, **thì** lưu vào `fin_bills` *(đã làm ở `feat-0031` trên `/finance?tab=bills` qua `BillSheet`, `createBillAction` kiểm giới hạn 100 hóa đơn có `pg_advisory_xact_lock`, `updateBillAction` và `deleteBillAction` kèm Hoàn tác 6 giây)*.
- **Cho** danh sách Hóa đơn, **khi** xem, **thì** chia Sắp đến hạn / Quá hạn / Đã trả *(đã làm ở `feat-0031` qua `groupBills`, `describeBill` và `BillList` với nhóm Quá hạn đứng đầu màu `danger` kèm chữ `"Trễ n ngày"`, Sắp đến hạn `"Hôm nay"` / `"Còn n ngày"`, và Đã trả chờ Story 3.6)*.
- **Cho** hàm tính kỳ kế tiếp (hàm thuần), **khi** chạy Vitest, **thì** đúng ở tháng 28–31 ngày và năm nhuận *(đã làm ở `feat-0031` qua `nextDueDate(due, recurrence, anchorDay?)` trong `src/features/finance/logic.ts`)*.

### Story 3.6 — Trả hóa đơn *(FR-23)*
Là người dùng, tôi đánh dấu đã trả để hạn tự dời sang kỳ sau. *Bảng/migration: `fin_bill_payments` (`0012`).* *(Đã làm ở `feat-0032`.)*
- **Cho** một Hóa đơn, **khi** đánh dấu đã trả, **thì** ghi lần trả, tùy chọn tạo Giao dịch chi tương ứng và dời hạn sang kỳ kế tiếp trong một thao tác nguyên tử *(đã làm ở `feat-0032` qua `payBillAction` với `pg_advisory_xact_lock`, chỉ mục duy nhất từng phần `(bill_id, due_date)` trên `fin_bill_payments`, gắn `bill_payment_id` vào `fin_transactions`, dời hạn đúng 1 kỳ bằng `nextDueDate` và nút Hoàn tác 6 giây `undoBillPaymentAction`)*.
- **Cho** bottom sheet "Ghi giao dịch chi … ?", **khi** chọn "Bỏ qua", **thì** chỉ đánh dấu đã trả, không tạo Giao dịch *(đã làm ở `feat-0032` qua `BillPaySheet` với hai nút `"Ghi giao dịch"` và `"Bỏ qua"`, hiển thị các lần trả trong tháng ở nhóm `"Đã trả · N trong tháng này"` kèm nhãn chữ `"đã ghi chi"` / `"bỏ qua ghi chi"`)*.
- **Cho** lỗi giữa chừng, **khi** lưu thất bại, **thì** không có thay đổi dở dang *(đã làm ở `feat-0032` trong một giao dịch DB nguyên tử `db.transaction`, tự động rollback khi Ví/Danh mục không hợp lệ hoặc kỳ đã được trả)*.

### Story 3.7 — Mục tiêu tiết kiệm *(FR-24)*
Là người dùng, tôi đặt mục tiêu tiết kiệm để theo dõi mức tích lũy. *Bảng/migration: `fin_savings_goals` (`0013`).* *(Đã làm ở `feat-0033`.)*
- **Cho** mục tiêu (tên, số tiền đích, hạn tùy chọn), **khi** tạo, **thì** lưu *(đã làm ở `feat-0033` trên `/finance?tab=savings` qua `GoalSheet`, `createGoalAction` kiểm giới hạn 50 mục tiêu có `pg_advisory_xact_lock`, `updateGoalAction` đặt tuyệt đối và `deleteGoalAction` kèm Hoàn tác 6 giây)*.
- **Cho** số đã tích lũy, **khi** cập nhật, **thì** thanh tiến độ có nhãn chữ đổi theo *(đã làm ở `feat-0033` qua `GoalContributeSheet`, `contributeGoalAction` cộng dồn nguyên tử có điều kiện `<= 10^13`, `goalStatus`, `groupGoals`, `describeGoal`, `GoalList` và `ProgressBar` hiển thị `"Đã tích X / Y"` + phần trăm làm tròn xuống hoặc `"Đã đạt mục tiêu"`, nhóm Đang thực hiện / Đã đạt)*.

### Story 3.8 — Hóa đơn xuất hiện trên Lịch và To-do *(FR-11, FR-16)*
Là người dùng, tôi thấy hóa đơn đến hạn trên Lịch và To-do để không phải mở Thu chi. *Phủ: AR7.* *(Đã làm ở `feat-0034`.)*
- **Cho** Hóa đơn đến hạn, **khi** xem Lịch, **thì** hiện như Mục lịch chỉ đọc; chạm mở Thu chi/Hóa đơn.
- **Cho** Hóa đơn đến hạn hôm nay hoặc trễ hạn chưa trả, **khi** xem To-do hôm nay, **thì** hiện như Việc gộp có nhãn "Hóa đơn".
- **Cho** Việc gộp Hóa đơn, **khi** tick, **thì** chạy luồng của Story 3.6 qua handler đã đăng ký (Flow 2) và To-do, Hóa đơn, Giao dịch cùng cập nhật.

---

## Epic 4 — Thói quen (Học tập + Đọc sách)
**Mục tiêu:** một khung thói quen chung, hai mẫu có sẵn. **Phụ thuộc:** Epic 1; Story 4.9 cần Epic 2.

### Story 4.1 — Tạo Thói quen tùy chỉnh *(FR-26)*
Là người dùng, tôi tạo thói quen theo cách mình muốn mà không cần sửa code. *Bảng/migration: `habits`.*
- **Cho** biểu mẫu Thói quen, **khi** nhập tên, Kiểu theo dõi (check/duration/count/progress), Kỳ, mục tiêu, đơn vị, màu, **thì** lưu vào `habits`.
- **Cho** Thói quen vừa tạo, **khi** mở danh sách, **thì** hiện đủ thông tin đã nhập.

### Story 4.2 — Ghi nhận nhanh *(FR-27)*
Là người dùng, tôi ghi một lần thực hiện chỉ bằng một chạm. *Bảng/migration: `habit_logs`.*
- **Cho** màn "Hôm nay", **khi** chạm để check, hoặc +15/+30 phút, hoặc +1 lần, **thì** thêm Bản ghi vào `habit_logs`.
- **Cho** Bản ghi, **khi** thêm ghi chú tùy chọn, **thì** lưu cùng Bản ghi; tiến độ cập nhật ngay.

### Story 4.3 — Tiến độ kỳ và Chuỗi ngày *(FR-28)*
Là người dùng, tôi thấy tiến độ trong kỳ và chuỗi ngày để giữ nhịp. *Phủ: AR8, AR6.*
- **Cho** hàm thuần `periodProgress`, `currentStreak`, `longestStreak` (tuần bắt đầu thứ Hai, múi giờ người dùng), **khi** chạy Vitest, **thì** đúng ở biên đổi tuần, đổi tháng và múi giờ.
- **Cho** một Thói quen, **khi** xem chi tiết, **thì** hiện tiến độ kỳ hiện tại, chuỗi hiện tại và dài nhất (không dùng ngôn ngữ gây áp lực).

### Story 4.4 — Biểu đồ nhiệt *(FR-29)*
Là người dùng, tôi nhìn 12 tuần gần nhất để thấy xu hướng. *Phủ: UX-DR12.*
- **Cho** chi tiết Thói quen, **khi** mở, **thì** có biểu đồ nhiệt 12 tuần gần nhất.
- **Cho** biểu đồ nhiệt, **khi** dùng trình đọc màn hình, **thì** có nhãn chữ hoặc `alt`; trạng thái không chỉ biểu thị bằng màu.

### Story 4.5 — Mẫu Học tập và Bài tập *(FR-30)*
Là người học, tôi dùng mẫu Học tập và quản lý bài tập có hạn. *Bảng/migration: `habit_items`.*
- **Cho** mẫu Học tập, **khi** tạo từ mẫu, **thì** Thói quen kiểu duration, kỳ tuần, mục tiêu 10 giờ.
- **Cho** danh sách Bài tập (tên, hạn, trạng thái cần làm/đang làm/xong), **khi** thêm hoặc đổi trạng thái, **thì** lưu vào `habit_items`.

### Story 4.6 — Mẫu Đọc sách và kệ sách *(FR-31)*
Là người đọc, tôi theo dõi sách đã đọc theo năm. *Dùng `habit_items`.*
- **Cho** mẫu Đọc sách, **khi** tạo từ mẫu, **thì** Thói quen kiểu progress, kỳ năm, mục tiêu 24 cuốn.
- **Cho** kệ sách Đang đọc / Muốn đọc / Đã đọc, **khi** thêm sách (tác giả, tổng số trang, trang đã đọc, đánh giá), **thì** lưu đúng.
- **Cho** một cuốn sách, **khi** đánh dấu Đã đọc, **thì** số đếm mục tiêu năm tăng.

### Story 4.7 — Ghi chép khi học và đọc *(FR-32)*
Là người dùng, tôi ghi chép khi học hoặc đọc để xem lại sau. *Bảng/migration: `habit_notes`.*
- **Cho** Thói quen hoặc một Mục theo dõi (Bài tập/Cuốn sách), **khi** thêm Ghi chép, **thì** lưu vào `habit_notes` gắn đúng đối tượng.
- **Cho** danh sách Ghi chép, **khi** xem lại, **thì** sắp theo thời gian.

### Story 4.8 — Lưu trữ Thói quen *(FR-33)*
Là người dùng, tôi ẩn thói quen không dùng nữa mà vẫn giữ lịch sử. *Phủ: UX-DR9.*
- **Cho** một Thói quen, **khi** lưu trữ, **thì** đặt `archived_at`, ẩn khỏi danh sách chính, vẫn giữ Bản ghi.
- **Cho** Thói quen có lịch sử, **khi** xóa, **thì** hỏi xác nhận trước; Thói quen đã lưu trữ khôi phục được.

### Story 4.9 — Thói quen và Bài tập xuất hiện trên To-do và Lịch *(FR-11, FR-16)*
Là người dùng, tôi thấy thói quen hôm nay và hạn bài tập ở To-do và Lịch. *Phủ: AR7.*
- **Cho** Thói quen cần làm hôm nay, **khi** xem To-do hôm nay, **thì** hiện như Việc gộp; tick ghi Bản ghi (Flow 4).
- **Cho** hạn Bài tập, **khi** xem Lịch, **thì** hiện như Mục lịch chỉ đọc; chạm mở Thói quen/Bài tập.

---

## Epic 5 — Thực đơn và Ghi chú
**Mục tiêu:** có thư viện Công thức dùng chung, lên Thực đơn tuần, đi chợ (kể cả nấu chung) và lưu ghi chú. **Phụ thuộc:** Epic 1; Story 5.3 cần Epic 2.

**Thứ tự làm phần Thực đơn (đề xuất, đổi ngày 2026-11-30):** 5.1 → 5.7 → 5.8 → 5.9 → 5.10 → 5.2 → 5.11 → 5.3 → 5.12. Số story không phải thứ tự làm. Story 5.4–5.6 (Ghi chú) không nằm trong chuỗi này. Trước Epic 6 vẫn phải xong cả Epic 5.

**Chờ quyết (chốt trong phỏng vấn trước khi làm story):**
- 5.1: ai được ẩn Công thức sai hoặc rác.
- 5.7: lấy dữ liệu từ link có khả thi không (thử 2026-11-30 chưa tới được trang công thức nào: Điện máy XANH trả 403, `www.cooky.vn` lỗi chứng chỉ, Bếp Gia Đình và Cookpad cấm bot của Anthropic); điều khoản từng trang khi app đọc hoặc gửi nội dung cho AI; kết quả thử Claude Haiku 5.5 với mẫu thật (tiếng Việt, ảnh).
- 5.7, 5.11: giới hạn lượt gọi AI mỗi người và chi phí (5.10 đã chốt 10 lượt mỗi 24 giờ, Gemini trả phí).
- 5.8: bảng dinh dưỡng và bảng đổi đơn vị.
- 5.9: quy định bảo vệ dữ liệu cá nhân (5.10 đã chốt không gửi hồ sơ sức khỏe cho AI).
- 5.12 *(đã chốt 2026-12-02)*: mỗi người tối đa 1 Phòng, tối đa 8 thành viên, mã mời 8 ký tự 7 ngày; chủ phòng mời/đổi mã, xóa thành viên, chuyển quyền, xóa Phòng (gõ tên); rời/bị xóa mất quyền ngay và dữ liệu ở lại Phòng.

### Story 5.1 — Công thức *(FR-34)*
Là người dùng, tôi tự nhập Công thức vào thư viện chung để mình và người khác dùng lại. *Bảng/migration: `meal_recipes`.*
- **Cho** biểu mẫu Công thức, **khi** nhập đủ các trường của FR-34 (kể cả lượng "vừa đủ", loại nguyên liệu chính hoặc gia vị), **thì** lưu vào `meal_recipes`.
- **Cho** hai tài khoản, **khi** B xem Công thức của A, **thì** xem được nhưng không sửa, xóa được; B tạo được bản sao.
- **Cho** người tạo, **khi** sửa hoặc xóa, **thì** cập nhật; xóa có toast Hoàn tác; Công thức đang nằm trong Thực đơn thì chỉ bị ẩn.
- **Cho** thư viện, **khi** lọc theo thẻ, **thì** đúng tập kết quả; chạm một món mở trang chi tiết.

### Story 5.2 — Thực đơn tuần *(FR-35)*
Là người dùng, tôi xếp bữa trong tuần từ Công thức đã lưu để khỏi phải nghĩ mỗi ngày. *Phủ: UX-DR6, UX-DR11, UX-DR13. Bảng/migration: `meal_plans`, `meal_plan_items`.*
- **Cho** tuần mới, **khi** chọn phương án (Đơn giản: nấu tối hoặc nấu sáng; hoặc Phức tạp), số người, khuôn bữa và ngày bận, **thì** lập được bản nháp, mỗi bữa nhiều Công thức, không có bữa sáng.
- **Cho** phương án Đơn giản, **khi** xếp món, **thì** bữa dùng chung có cùng món, số suất gấp theo số bữa, món "Nên ăn ngay" không vào hộp trưa mang đi; trưa Thứ Hai tự nấu (không nối tuần trước); bữa phụ chỉ xếp tay.
- **Cho** bản nháp, **khi** xếp món, **thì** ưu tiên công sức theo ngày và báo món trùng hoặc phải lặp theo FR-35; tổng calo theo FR-44.
- **Cho** điện thoại, **khi** xếp bữa, **thì** dùng dải chọn ngày + nút "Chọn công thức"; desktop có kéo thả.
- **Cho** bản nháp, **khi** duyệt, **thì** lưu trạng thái đã duyệt; xem được hôm nay và cả tuần.

### Story 5.3 — Danh sách đi chợ *(FR-36, FR-11)*
Là người dùng, tôi có danh sách đi chợ tự sinh từ các bữa đã duyệt trong khoảng ngày chọn (tối đa 14 ngày, tối đa 10 danh sách). *Phủ: AR8. Bảng/migration: `meal_shopping_lists`, `meal_shopping_items` (0023).*
- **Cho** các bữa thuộc tuần đã duyệt trong khoảng ngày chọn, **khi** sinh danh sách, **thì** chỉ gồm nguyên liệu chính, nhân theo số suất, tính một lần cho cặp dùng chung, gộp theo (tên bỏ dấu, đơn vị; đổi g↔kg và ml↔l), làm tròn lên đơn vị đếm, "vừa đủ" không có số, phân 6 nhóm có icon SVG; bằng hàm thuần có Vitest.
- **Cho** danh sách, **khi** sửa tay, thêm, xóa, tick đã mua, sao chép hoặc bấm "Cập nhật từ thực đơn", **thì** mục thêm tay và đã mua không bị ghi đè; lượng tăng hiện "Còn thiếu"; dòng không còn trong thực đơn hỏi trước khi xóa.
- **Ghi chú FR-11 (2026-12-02):** Người dùng chọn bỏ ngày Buổi đi chợ ở v1; phần hiển thị Buổi đi chợ trên Lịch (`listCalendarItems@meals`) hoãn sang `deferred-work.md`.

### Story 5.4 — Soạn Ghi chú *(FR-37)*
Là người dùng, tôi viết ghi chú markdown mà không lo mất. *Phủ: UX-DR11. Bảng/migration: `notes`.*
- **Cho** Ghi chú, **khi** tạo, sửa, xóa, **thì** lưu vào `notes`; có xem trước markdown.
- **Cho** đang gõ, **khi** ngừng 800ms, **thì** tự lưu và hiện "Đã lưu" nhỏ.

### Story 5.5 — Ghim, thẻ, tìm kiếm Ghi chú *(FR-38)*
Là người dùng, tôi ghim, gắn thẻ và tìm ghi chú để lấy lại nhanh. *Bảng/migration: `note_tags`.*
- **Cho** Ghi chú, **khi** ghim hoặc gắn thẻ, **thì** lưu (`note_tags`, mỗi cặp ghi chú–thẻ duy nhất).
- **Cho** danh sách, **khi** lọc theo thẻ hoặc tìm theo nội dung và tiêu đề, **thì** đúng tập kết quả.

### Story 5.6 — Câu nói hay *(FR-39)*
Là người dùng, tôi lưu câu nói hay và thấy một câu ngẫu nhiên. *Bảng/migration: `quotes`.*
- **Cho** Câu nói hay (nội dung, nguồn), **khi** lưu và đánh dấu yêu thích, **thì** lưu vào `quotes`.
- **Cho** trang Ghi chú, **khi** mở, **thì** hiện một câu ngẫu nhiên; nếu chưa có câu nào thì hiện trạng thái rỗng.

### Story 5.7 — Lấy Công thức từ link hoặc tệp *(FR-43)*
Là người dùng, tôi dán link công thức mình chọn để khỏi phải nhập lại.
- **Cho** một link, **khi** lấy được, **thì** hiện bản nháp để kiểm tra rồi mới lưu, giữ link nguồn; link đã có trong thư viện thì báo trùng.
- **Cho** link lỗi, **khi** gửi ảnh, HTML, Markdown hoặc văn bản, **thì** cũng ra bản nháp; HTML không bị chạy hay hiển thị nguyên trạng.
- **Cho** nội dung không có công thức, **khi** xử lý, **thì** báo lỗi, không tự sáng tác; luôn nhập tay được.

### Story 5.8 — Ước tính calo *(FR-44)*
Là người dùng, tôi thấy tổng calo ước tính để tham khảo.
- **Cho** Công thức, **khi** tính (hàm thuần có Vitest), **thì** ra calo cả món và mỗi suất từ Bảng thành phần thực phẩm Việt Nam, nêu nguyên liệu chưa tính kèm lý do; không dùng số của trang nguồn.
- **Cho** người tạo Công thức, **khi** chọn nguyên liệu tương ứng, chọn không tính hoặc nhập số gam, **thì** lựa chọn được lưu và calo tính theo đó.
- **Cho** tổng một ngày và mức khuyến nghị đầu vào, **khi** so, **thì** dùng mục tiêu 80% và khoảng 90–110%; thiếu dữ liệu thì không kết luận. Phần hiển thị trong Thực đơn làm ở Story 5.2.

### Story 5.9 — Hồ sơ sức khỏe và mức calo khuyến nghị *(FR-45)*
Là người lớn, tôi nhập mức calo hoặc để app tính mà không lộ dữ liệu sức khỏe.
- **Cho** đủ chiều cao, cân nặng, năm sinh, giới tính, mức vận động, **khi** tính, **thì** ra mức theo Mifflin–St Jeor (hàm thuần có Vitest); hoặc người dùng tự nhập.
- **Cho** trẻ em (dưới 18 tuổi), phụ nữ đang mang thai hoặc cho con bú, người có bệnh nền cần chế độ ăn riêng, **khi** dùng, **thì** app không gợi ý mức calo; người dùng vẫn tự nhập được.
- **Cho** hai tài khoản, **khi** truy cập, **thì** không đọc được hồ sơ của nhau.

### Story 5.10 — AI gợi ý tên món *(FR-46)*
Là người dùng, tôi được gợi ý tên món theo mục tiêu và nguyên liệu rồi tự tìm công thức.
- **Cho** mục tiêu (chip hoặc ô chữ) và nguyên liệu đang có, **khi** hỏi AI, **thì** nhận tối đa 6 tên món kèm lý do và nguyên liệu chính; mỗi món có dán link (Story 5.7), tìm Google, tìm trong thư viện. Không có dị ứng hay kiêng ăn (đã bỏ ngày 2026-12-01).
- **Cho** màn hỏi AI, **khi** gửi, **thì** người dùng thấy dữ liệu nào được gửi; không gửi tên, email, hồ sơ sức khỏe; nhắc app không lọc dị ứng; tối đa 10 lượt mỗi 24 giờ.
- **Cho** AI lỗi, quá lâu hoặc hết lượt, **khi** xảy ra, **thì** giữ dữ liệu đã nhập và cho thử lại hoặc nhập tay.

### Story 5.11 — AI lập bản nháp thực đơn *(FR-47)*
Là người dùng, tôi nhận bản nháp thực đơn tuần từ các Công thức đã lưu. *Cột/migration: `meal_ai_attempts.kind` (0022).*
- **Cho** các Công thức đã chọn (3–60 món) và ràng buộc của Story 5.2, **khi** nhờ AI (chung 10 lượt/24 giờ với 5.10), **thì** nhận bản xem trước gắn nhãn "AI đề xuất" để xem rồi mới Áp dụng (Hoàn tác 6 giây); tuần đã có món thì hỏi trước khi ghi đè.
- **Cho** kết quả AI, **khi** có món ngoài danh sách, sai vai trò, sai Bận/Rảnh hoặc sai định dạng, **thì** code bỏ bữa sai kèm lý do (dưới 50% hợp lệ thì báo lỗi, không lưu).

### Story 5.12 — Nấu cùng nhau *(FR-48)*
Là người nấu chung, tôi cùng xem, sửa thực đơn và chia nhau đi chợ. *Bảng/migration: `meal_rooms`, `meal_room_members`, `meal_plans.room_id`, `meal_shopping_lists.room_id`, `meal_shopping_items.claimed_by` (0024).*
- **Cho** trang `/meals/room`, **khi** tạo Phòng hoặc nhập mã mời 8 ký tự (7 ngày, tối đa 8 người, mỗi người 1 Phòng), **thì** vào Phòng; mã sai/hết hạn/đủ người báo chung một lỗi không lộ mã tồn tại; chủ phòng đổi mã, xóa người, chuyển quyền, xóa Phòng (gõ tên) và không rời được trước khi chuyển quyền.
- **Cho** Thực đơn tuần và Danh sách đi chợ, **khi** gạt công tắc `Riêng tư | Phòng`, **thì** mọi thành viên xem/sửa dữ liệu Phòng như nhau, số người ăn mặc định bằng số thành viên; rời hoặc bị xóa mất quyền ngay và dữ liệu ở lại Phòng.
- **Cho** một mục đi chợ của Phòng, **khi** bấm "Để mình mua" (kể cả đồng thời), **thì** chỉ một người nhận được nguyên tử, hiện chip tên người nhận; chỉ người nhận mới tick "Đã mua" hoặc "Bỏ nhận"; chủ phòng bỏ nhận thay được.
- **Cho** người ngoài Phòng, người đã rời hoặc bị xóa, **khi** đoán id, **thì** không đọc, ghi được; thẻ calo thành viên chỉ chia sẻ tên hiển thị và `target_kcal`.

---

### Story 5.13 — Cách làm tách bước, có ảnh *(FR-34, FR-43; feat-0076)*
Là người dùng, tôi lấy công thức từ link và thấy từng bước rõ ràng kèm ảnh để dễ làm theo.
- **Cho** link có khai bước và ảnh, **khi** lấy rồi lưu, **thì** công thức có ảnh đại diện, từng bước có tên, nội dung và ảnh; ảnh xem trước ở bản nháp đi qua route máy chủ có ký HMAC và được lưu trong Postgres (kèm bản thu nhỏ 320px WebP) khi Lưu.
- **Cho** vài ảnh không tải được, **khi** lưu, **thì** công thức vẫn lưu và báo số ảnh thiếu; bản sao chép ảnh sang dòng riêng, sửa bỏ ảnh thì dọn dòng thừa.
- **Cho** công thức nhập tay hoặc sửa, **khi** soạn Cách làm, **thì** thêm, sửa, xóa (có Hoàn tác), đổi thứ tự từng bước bằng nút lên/xuống; không có tải ảnh từ máy.

### Story 5.14 — Bộ lọc thư viện Công thức *(FR-34; feat-0078)*
Là người dùng, tôi lọc thư viện theo loại món, công sức và cách bảo quản để tìm món nhanh hơn.
- **Cho** thư viện có công thức, **khi** chọn nhiều giá trị trong bảng Bộ lọc rồi Áp dụng, **thì** danh sách đúng "hoặc" trong nhóm và "và" giữa các nhóm, cùng chữ tìm, thẻ và Của tôi.
- **Cho** đang lọc, **khi** bấm chip đang lọc hoặc Xóa lọc, **thì** bỏ lọc ngay; bộ lọc nằm trên địa chỉ trang, giá trị lạ bị bỏ qua.

## Epic 6 — Dashboard và Hoàn thiện
**Mục tiêu:** trang chủ tổng hợp, các chức năng toàn cục, rồi kiểm chứng chất lượng và triển khai. **Phụ thuộc:** Epic 1–5.

### Story 6.1 — Dashboard: khung và lời chào *(FR-4)*
Là người dùng, tôi mở trang chủ và được chào theo giờ cùng ngày hôm nay. *Phủ: UX-DR13, UX-DR14. Module: `mod:dashboard` (`src/features/dashboard/`).*
- **Cho** trang chủ `/`, **khi** mở, **thì** hiện lời chào theo 5 mốc giờ (sáng 5–11, trưa 11–14, chiều 14–18, tối 18–22, khuya còn lại) theo múi giờ người dùng kèm tên hiển thị và ngày đầy đủ tiếng Việt ("Chủ nhật, 22 tháng 11, 2026").
- **Cho** điện thoại/tablet/desktop, **khi** xem, **thì** điện thoại xếp dọc lời chào → To-do → Thẻ → Lịch; tablet Thẻ rồi hai cột; desktop Thẻ rồi Lịch trái + To-do phải.
- **Cho** từng khối trên trang chủ, **khi** đang tải hoặc gặp lỗi, **thì** lời chào vẫn hiện ngay và mỗi khối có khung chờ (`DashboardBlockSkeleton`) và khung lỗi độc lập (`DashboardBlockError` / `DashboardBlockBoundary`) kèm nút "Thử lại".

### Story 6.2 — Thẻ tổng quan *(FR-5)*
Là người dùng, tôi thấy tóm tắt từng khu vực ngay ở trang chủ. *Phủ: AR7, UX-DR10, UX-DR13.*
- **Cho** mỗi feature đã triển khai (Thu chi, Thói quen Học tập, Thực đơn), **khi** Dashboard cần số liệu, **thì** gọi song song `getSummary(userId, today)` của feature đó (Thực đơn ưu tiên Phòng nếu có), mỗi thẻ bọc `Suspense` và `DashboardBlockBoundary` độc lập.
- **Cho** Thẻ, **khi** chạm, **thì** mở Khu vực tương ứng; lưới responsive `auto-fit`.
- **Cho** khu vực chưa có dữ liệu, **khi** hiển thị, **thì** hiện "Chưa có dữ liệu" kèm liên kết chữ gọn mở khu vực, không hiện "0".
- **Thu hẹp tạm thời (2026-12-02):** thẻ Ghi chú (`fn:getSummary@notes`) và dòng Sách của thẻ Thói quen bổ sung bằng task phụ sau khi làm xong Story 4.6 và 5.4–5.6.

### Story 6.3 — To-do hôm nay trên Dashboard *(FR-6)*
Là người dùng, tôi tick việc ngay tại trang chủ. *Phủ: UX-DR11. Hằng/hàm/component: `DASHBOARD_TODO_LIMIT = 8`, `limitTodos`, `TodoTodayBlock`.*
- **Cho** khối To-do, **khi** xem, **thì** hiện tối đa 8 Việc hôm nay (kể cả Việc gộp), "x/y việc đã xong" với thanh tiến độ `role="progressbar"`, và liên kết "Xem tất cả" (còn `n` việc) sang `/todo`; khi rỗng hiện lời mời thêm Việc đầu tiên.
- **Cho** một Việc, **khi** tick ngay tại Dashboard, **thì** tiến độ đổi lạc quan ngay (≤ 100ms) qua `toggleTodoDoneAction`.
- **Cho** khối đang tải hoặc lỗi, **thì** có `DashboardBlockSkeleton` và `DashboardBlockBoundary` kèm "Thử lại" độc lập.

### Story 6.4 — Lịch tháng trên Dashboard *(FR-7)*
Là người dùng, tôi xem lịch tháng thu gọn ở trang chủ. *Hàm/component: `calendarDots`, `CalendarMonthBlock`.*
- **Cho** khối Lịch, **khi** xem, **thì** hiện lưới 42 ô tháng hiện tại với chấm màu theo loại Mục lịch (Sự kiện, Hóa đơn) và ô hôm nay được nhấn; không chuyển tháng tại đây.
- **Cho** một ngày, **khi** chạm, **thì** mở `/calendar?date=YYYY-MM-DD` ở ngày đó.
- **Cho** khối đang tải hoặc lỗi, **thì** có `DashboardBlockSkeleton` và `DashboardBlockBoundary` kèm "Thử lại" độc lập.

### Story 6.5 — Thêm nhanh *(FR-40)*
Là người dùng, tôi thêm nhanh từ bất kỳ trang mà không rời trang. *Phủ: UX-DR3, UX-DR11.*
- **Cho** nút "+" ở mọi khu vực, **khi** chạm, **thì** mở menu: Việc, Sự kiện, Giao dịch, Ghi nhận thói quen, Ghi chú.
- **Cho** một lựa chọn, **khi** chọn, **thì** mở thẳng biểu mẫu, ngày mặc định là hôm nay hoặc ngày đang xem, và không rời trang hiện tại.

### Story 6.6 — Tìm kiếm chung *(FR-41)*
Là người dùng, tôi tìm một nơi cho mọi loại dữ liệu.
- **Cho** ô tìm kiếm, **khi** nhập từ khóa, **thì** gộp kết quả từ Ghi chú, Việc, Sự kiện, Giao dịch, Công thức (thư viện chung, trừ công thức đã ẩn), Cuốn sách (mỗi feature xuất hàm `search`).
- **Cho** kết quả, **khi** chạm, **thì** mở đúng mục; chỉ gồm dữ liệu của người dùng đăng nhập.

### Story 6.7 — Xuất dữ liệu *(FR-42, NFR-9)*
Là người dùng, tôi tải về toàn bộ dữ liệu của mình.
- **Cho** người dùng đăng nhập, **khi** bấm xuất, **thì** tải về một tệp JSON chứa toàn bộ dữ liệu của họ (phạm vi phần Thực đơn theo FR-42).
- **Cho** tệp xuất, **khi** kiểm thử với hai tài khoản, **thì** không chứa dữ liệu riêng tư của người khác (kể cả hồ sơ sức khỏe của thành viên cùng Phòng).

### Story 6.8 — Kiểm chứng hiệu năng *(không FR)*
Là người dùng, tôi thấy Dashboard hiện nhanh và thao tác phản hồi tức thì. *Phủ: NFR-2.*
- **Cho** Dashboard trên 4G giả lập, **khi** đo LCP, **thì** ≤ 2,5 giây.
- **Cho** tick và ghi nhanh, **khi** đo phản hồi, **thì** thấy được ≤ 100ms.

### Story 6.9 — Kiểm chứng trợ năng *(không FR)*
Là người dùng cần trợ năng, tôi dùng được toàn bộ website bằng bàn phím và trình đọc màn hình. *Phủ: NFR-4, UX-DR12.*
- **Cho** mọi trang ở hai chế độ sáng/tối, **khi** kiểm tra, **thì** tương phản chữ ≥ 4.5:1 và trạng thái không chỉ bằng màu.
- **Cho** mọi chức năng, **khi** dùng bàn phím, **thì** thao tác được; nút biểu tượng có `aria-label`, thanh tiến độ có `role="progressbar"`.
- **Cho** chữ phóng 200% và `prefers-reduced-motion`, **khi** xem, **thì** không vỡ bố cục và không chuyển động thừa.

### Story 6.10 — Kiểm thử e2e các luồng chính *(không FR)*
Là nhóm phát triển, tôi có kiểm thử tự động cho các luồng chính để không hồi quy. *Phủ: AR1.*
- **Cho** Flow 1–5 của EXPERIENCE.md, **khi** chạy Playwright ở 390×844 và desktop, **thì** đều xanh.
- **Cho** hai tài khoản, **khi** chạy luồng chính, **thì** không có dữ liệu chéo.

### Story 6.11 — Triển khai và kiểm tra trình duyệt *(không FR)*
Là chủ sản phẩm, tôi có website chạy thật trên hạ tầng đã chọn. *Phủ: NFR-8, AR2, AR11.*
- **Cho** Vercel + Neon với `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, **khi** triển khai và chạy migration, **thì** website truy cập được và đăng nhập được.
- **Cho** Safari iOS 16+ và Chrome Android/desktop hai bản mới nhất, **khi** kiểm tay các luồng chính, **thì** đều dùng được.

---

## Epic 7 — Làm mới giao diện khung và trang chủ
**Mục tiêu:** áp dụng bố cục mockup trong `specs/057-ui-shadcn-survey/design/` bằng token màu của dự án, component shadcn và animation nhẹ (`docs/tham-khao/dashboard-crm-v10-adaptation.md` mục 4). **Phụ thuộc:** Epic 6 (story 6.1–6.4). Màn hình khác chỉ đổi phần khung dùng chung, riêng trang Thu chi được làm lại ở story 7.7–7.9 và module Thực đơn ở story 7.12–7.14 theo mockup lưu cạnh task của các story đó.

### Story 7.1 — Khung giao diện dùng chung mới *(không FR)*
Là người dùng, tôi điều hướng bằng khung mới trên mọi trang. *Phủ: AR10, UX-DR2, UX-DR12.*
- **Cho** desktop (≥ 1024px), **khi** xem, **thì** thanh bên 240px thu gọn được còn 72px và nhớ lựa chọn, có nhóm Tiện ích (Hóa đơn định kỳ, Thư viện sách), nút Sáng/Tối, thẻ tài khoản (tên, email, đăng xuất); thanh trên có ngày hôm nay, lối tìm kiếm và một nút "Thêm nhanh".
- **Cho** điện thoại, **khi** xem, **thì** có thanh đầu (logo, ngày, tìm kiếm, sáng/tối, avatar mở ngăn kéo), tab bar 5 mục và nút tròn "+" không che nội dung.

### Story 7.2 — Lời chào, ảnh theo buổi và bốn thẻ chỉ số *(không FR)*
Là người dùng, tôi thấy tình hình trong ngày ngay đầu trang chủ. *Phủ: AR7, UX-DR13, UX-DR14.*
- **Cho** trang chủ, **khi** mở, **thì** có lời chào kèm một dòng tóm tắt ngày và ảnh theo năm buổi.
- **Cho** bốn thẻ nền pastel (Thu chi tháng, Việc hôm nay, Học tập, Đọc sách & Nhắc), **khi** có dữ liệu, **thì** hiện số, thanh tiến độ và dòng phụ; thẻ "Việc hôm nay" ghi số việc còn lại; thẻ "Đọc sách & Nhắc" ghi số trang kỳ này và số hóa đơn quá hạn hoặc đến hạn trong 7 ngày; chạm thẻ mở khu vực tương ứng.
- **Cho** thẻ chưa có dữ liệu, **khi** đã tải xong, **thì** thẻ ẩn; cả bốn thẻ rỗng thì ẩn hàng thẻ; thẻ lỗi vẫn hiện khung lỗi. Thẻ Thực đơn cũ giữ đến Story 7.4.

### Story 7.3 — Biểu đồ thu chi và đồng hồ ngân sách *(không FR)*
Là người dùng, tôi thấy nhịp chi tiêu so với ngân sách. *Phủ: AR8, UX-DR7, UX-DR10.*
- **Cho** khối biểu đồ, **khi** chọn Tuần này hoặc Tháng này, **thì** vẽ tổng chi cộng dồn theo ngày cùng đường hạn mức (tuần: hạn mức tháng chia theo số ngày).
- **Cho** tháng chưa đặt ngân sách, **khi** xem, **thì** đồng hồ hiện lời mời đặt ngân sách kèm liên kết, biểu đồ vẫn vẽ chi tiêu và không có đường hạn mức.

### Story 7.4 — Lịch, To-do, Thực đơn tối và tab trên điện thoại *(không FR)*
Là người dùng, tôi xử lý việc trong ngày ở trang chủ. *Phủ: UX-DR11, UX-DR13.*
- **Cho** điện thoại, **khi** xem, **thì** dưới bốn thẻ có tab "Hôm nay | Thu chi | Lịch tháng".
- **Cho** lịch tháng, **khi** xem, **thì** ngày ngoài tháng được làm nhạt.
- **Cho** thẻ Thực đơn tối, **khi** có dữ liệu, **thì** hiện món, tiến độ đi chợ và Phòng; thẻ Ghi chú ghim ẩn đến khi có tính năng Ghi chú (Story 5.5).

### Story 7.5 — Animation và phản hồi vi mô *(không FR)*
Là người dùng, tôi thấy giao diện chuyển trạng thái mượt mà không bị làm phiền. *Phủ: NFR-2, UX-DR12.*
- **Cho** trang chủ và thanh bên, **khi** tải hoặc chuyển mục, **thì** nội dung hiện dần (≤ 250ms), vạch mục đang chọn trượt, biểu đồ vẽ một lần; rê chuột không làm xê dịch bố cục.
- **Cho** người chọn giảm chuyển động, **khi** xem, **thì** tắt toàn bộ animation.

### Story 7.6 — Hướng dẫn sử dụng cho người mới *(không FR)*
Là người dùng mới, tôi thấy cách dùng app ngay ở trang chủ. *Phủ: UX-DR10, UX-DR14.*
- **Cho** người chưa từng tạo dữ liệu nào (Ví, Danh mục tạo sẵn không tính), **khi** mở trang chủ, **thì** thấy hướng dẫn gồm bắt đầu nhanh và từng khu vực đã có; không viết tính năng chưa có.
- Nút mở hướng dẫn dạng popup thuộc task khác, người dùng bổ sung sau.

### Story 7.7 — Thu chi: khung trang và Tổng quan mới *(không FR)*
Là người dùng, tôi xem tình hình thu chi trong tháng trên một màn hình gọn. *Phủ: AR10, UX-DR7, UX-DR10, UX-DR13.*
- **Cho** trang `/finance`, **khi** mở, **thì** có tiêu đề kèm câu phụ, ba tab Tổng quan, Giao dịch, Ngân sách và menu "Khác" (Hóa đơn, Tiết kiệm, Ví, Danh mục), thanh chọn tháng và bộ lọc.
- **Cho** tab Tổng quan, **khi** xem, **thì** có ba thẻ Tổng thu, Tổng chi, Còn lại, thẻ năm giao dịch mới nhất và thẻ ngân sách tháng; desktop hai cột, điện thoại một cột.
- **Cho** tháng chưa đặt ngân sách tổng, **khi** xem, **thì** thẻ ngân sách hiện chi theo danh mục và liên kết đặt ngân sách.

### Story 7.8 — Thu chi: tab Giao dịch và Ngân sách theo kiểu mới *(không FR)*
Là người dùng, tôi ghi và rà giao dịch, ngân sách bằng giao diện đồng nhất. *Phủ: AR10, UX-DR3, UX-DR4, UX-DR7.*
- **Cho** tab Giao dịch và Ngân sách cùng biểu mẫu của chúng, **khi** dùng, **thì** giao diện dựng trên component shadcn theo kiểu thẻ mới, hành vi giữ nguyên.

### Story 7.9 — Thu chi: Hóa đơn, Tiết kiệm, Ví, Danh mục theo kiểu mới *(không FR)*
Là người dùng, tôi quản lý hóa đơn, mục tiêu, ví và danh mục bằng giao diện đồng nhất. *Phủ: AR10, UX-DR3, UX-DR4, UX-DR7.*
- **Cho** bốn mục này và biểu mẫu của chúng, **khi** dùng, **thì** giao diện dựng trên component shadcn theo kiểu thẻ mới, hành vi giữ nguyên.

### Story 7.10 — Ô chọn ngày dùng chung bằng Date Picker shadcn *(không FR)*
Là người dùng, tôi chọn ngày bằng cùng một lịch ở mọi biểu mẫu. *Phủ: AR10, UX-DR3, UX-DR12.*
- **Cho** mọi ô ngày trong app, **khi** mở, **thì** lịch bật ra (tuần bắt đầu thứ Hai, chọn nhanh tháng và năm, ngày hiện dd/mm/yyyy), giữ nguyên giới hạn ngày và lỗi như trước; ô không bắt buộc có "Xoá ngày".

### Story 7.11 — Thu chi: giờ giao dịch và thứ tự trong ngày *(không FR)*
Là người dùng, tôi thấy giao dịch xếp theo thời điểm giao dịch, không theo lúc nhập. *Phủ: AR6, AR12, UX-DR4.*
- **Cho** một giao dịch, **khi** thêm hoặc sửa, **thì** có ô giờ tùy chọn cạnh ô ngày (thêm mới điền sẵn giờ hiện tại).
- **Cho** danh sách giao dịch, **khi** xem, **thì** xếp theo ngày rồi giờ, mới nhất ở trên; khoản không có giờ nằm cuối ngày.

### Story 7.12 — Thực đơn: Công thức, Gợi ý món, Hồ sơ sức khỏe theo kiểu mới *(không FR)*
Là người dùng, tôi tra cứu, soạn công thức, hỏi gợi ý món và đặt mục tiêu calo trên giao diện đồng nhất. *Phủ: AR10, UX-DR3, UX-DR10, UX-DR12.*
- **Cho** các trang Công thức, Gợi ý món, Hồ sơ sức khỏe và biểu mẫu của chúng, **khi** dùng, **thì** giao diện theo mockup, đủ trạng thái tải, rỗng, lỗi, hành vi giữ nguyên.

### Story 7.13 — Thực đơn: Thực đơn tuần theo kiểu mới *(không FR)*
Là người dùng, tôi lập và chỉnh thực đơn tuần dễ dàng trên cả điện thoại lẫn máy tính. *Phủ: AR10, UX-DR3, UX-DR10, UX-DR11, UX-DR12, UX-DR13.*
- **Cho** trang Thực đơn tuần và các hộp thoại của nó, **khi** dùng, **thì** giao diện theo mockup và đặc tả, kéo thả có cách thay thế, hành vi giữ nguyên.

### Story 7.14 — Thực đơn: Đi chợ và Phòng nấu chung theo kiểu mới *(không FR)*
Là người dùng, tôi đi chợ và quản lý phòng nấu chung trên giao diện đồng nhất. *Phủ: AR10, UX-DR3, UX-DR7, UX-DR9, UX-DR10, UX-DR12.*
- **Cho** các trang Đi chợ, Phòng và hộp thoại của chúng, **khi** dùng, **thì** giao diện theo mockup và đặc tả, hành vi giữ nguyên.

### Story 7.15 — Cỡ control gọn trên điện thoại *(không FR)*
Là người dùng điện thoại, tôi thấy nút, tab, ô nhập gọn lại để mỗi màn hình chứa được nhiều nội dung hơn. *Phủ: AR9, AR10, UX-DR2, UX-DR12.*
- **Cho** màn dưới 640px, **khi** xem, **thì** nút, ô nhập, ô chọn, tab, nút biểu tượng tròn và hàng menu một dòng cao 36px (cả phần nhìn và vùng chạm); khung bao tabs giảm bán kính tương ứng, nút dạng viên thuốc giữ bo tròn hẳn.
- **Cho** màn dưới 640px, **khi** xem khung điều hướng, **thì** tab bar cao 56px, nút "+" 48px và không che nội dung.
- **Cho** màn từ 640px, **khi** xem, **thì** kích thước giữ như trước.
- **Cho** hàng hai dòng, ô lịch và biểu đồ nhiệt, **khi** xem, **thì** vẫn cao theo nội dung.

---

## Epic 8 — Ô nhập thông minh có giọng nói (phiên bản 3)
**Mục tiêu:** nói hoặc gõ một câu tiếng Việt, bấm gửi, app ghi ngay Giao dịch, Sự kiện, Việc, Bản ghi thói quen, Ghi chú và tóm tắt lại. **Phụ thuộc:** Story 6.5 (menu Thêm nhanh). **Thứ tự làm:** 8.1 → 8.2 → 8.3 → 8.4.

### Story 8.1 — Gemini phân tích câu và ghi dữ liệu *(FR-49, FR-51)*
Là người dùng, tôi gửi một câu và dữ liệu được ghi đúng khu vực. *Bảng/migration: `assistant_ai_attempts`.* *Phủ: NFR-3, AR4, AR6, AR8.*
- **Cho** một câu chữ, **khi** gửi, **thì** máy chủ gọi Gemini một lần với lược đồ JSON, kiểm bằng Zod, chỉ nhận Danh mục, Ví, Thói quen của người dùng, số tiền phải có trong câu, rồi ghi ngay không hỏi lại; chỉ tạo mới.
- **Cho** câu nhiều thao tác, **thì** mỗi thao tác ghi riêng và kết quả liệt kê mục đã ghi (kèm giá trị mặc định) và mục chưa ghi kèm lý do.
- **Cho** mục thiếu thông tin bắt buộc, **thì** không ghi mục đó, các mục khác vẫn ghi.
- **Cho** thiếu khóa AI, hết giờ chờ, bị chặn, sai định dạng hoặc quá 50 lượt trong 24 giờ, **thì** không ghi gì và trả mã lý do.

### Story 8.2 — Ô nhập và tóm tắt kết quả trong menu Thêm nhanh *(FR-49, FR-51)*
Là người dùng, tôi gửi câu mà không rời trang và biết ngay app đã ghi gì. *Phủ: AR10, UX-DR3, UX-DR10, UX-DR11, UX-DR12.*
- **Cho** menu "+", **khi** mở, **thì** ô nhập ở trên cùng, năm lựa chọn cũ ở dưới.
- **Cho** gửi thành công, **thì** hiện tóm tắt từng mục kèm liên kết tới khu vực và nút "Hoàn tác"; không có bước xác nhận.
- **Cho** mục chưa ghi, **thì** nêu lý do và giữ đoạn đó trong ô; AI lỗi hoặc mất mạng thì giữ nguyên câu.
- **Cho** đang gửi, **thì** không gửi lặp được.

### Story 8.3 — Micro nhận dạng giọng nói bằng trình duyệt *(FR-50)*
Là người dùng, tôi nói thay vì gõ. *Phủ: NFR-3, NFR-8, UX-DR10, UX-DR12.*
- **Cho** nút micro, **khi** nói, **thì** chữ tiếng Việt hiện trong ô; người dùng tự bấm gửi.
- **Cho** bị từ chối quyền hoặc lỗi, **thì** có thông báo nói rõ việc làm tiếp; trình duyệt không hỗ trợ thì ẩn micro.
- **Cho** mọi trường hợp, **thì** app không nhận và không lưu âm thanh.

### Story 8.4 — Kiểm thử e2e luồng ô nhập thông minh *(không FR)*
Là nhóm phát triển, tôi chắc các luồng nhập nhanh không hỏng khi đổi mã. *Phủ: AR1.*
- **Cho** AI được giả lập, **khi** chạy e2e, **thì** gõ câu → gửi → tóm tắt → Hoàn tác đạt cho cả năm loại và cho câu nhiều thao tác.

---

## Epic 9 — Thông báo nhắc việc trên điện thoại (phiên bản 3)
**Mục tiêu:** nhận nhắc Sự kiện, Việc và Thói quen ngay trên điện thoại bằng kênh miễn phí, người dùng tự chọn loại tin. **Phụ thuộc:** Epic 1 (Cài đặt), Epic 2 (Lịch, To-do), Epic 4 (Thói quen). **Thứ tự làm:** 9.1 → 9.2 → 9.3. Story 9.2 cần bổ sung (không thay) mục "Giai đoạn v3 — Thông báo/PWA" vào AGENTS.md và constitution trước khi tạo task.

### Story 9.1 — Telegram và danh mục loại thông báo *(FR-52)*
Là người dùng, tôi liên kết Telegram và chọn loại tin muốn nhận. *Bảng/migration: `notification_channels`, `notification_prefs`, `notification_log`.*
- **Cho** trang Cài đặt › Thông báo, **khi** bấm Liên kết Telegram và Start trong bot, **thì** tài khoản gắn đúng một cuộc trò chuyện bằng mã dùng một lần hết hạn sau 10 phút; liên kết lại thay cuộc trò chuyện cũ.
- **Cho** danh mục loại thông báo, **khi** bật một loại và chỉnh tùy chọn, **thì** lưu ngay; mặc định tắt hết; chưa liên kết vẫn lưu được kèm dòng nhắc.
- **Cho** bộ kích hoạt gọi route có `CRON_SECRET`, **khi** tới mốc nhắc của loại đã bật, **thì** gửi một tin có tiêu đề đầy đủ, không gửi trùng, bù trong 30 phút nếu trễ, bỏ qua giờ yên lặng.
- **Cho** người dùng A và B, **thì** tin của A không bao giờ chứa dữ liệu của B; Thu chi, Ghi chú không bao giờ được gửi.
- **Cho** Telegram từ chối (bot bị chặn) hoặc lỗi mạng, **thì** kênh tạm tắt và báo ở trang Thông báo; app vẫn dùng bình thường.

### Story 9.2 — Web Push *(FR-53)*
Là người dùng, tôi nhận thông báo gốc của trình duyệt trên điện thoại. *Bảng/migration: `push_subscriptions`.*
- **Cho** nút bật Web Push, **khi** người dùng cho phép, **thì** lưu đăng ký và gửi cùng danh mục loại thông báo, giờ yên lặng và nhật ký chống trùng của 9.1.
- **Cho** service worker và manifest tối thiểu (`display: standalone`), **thì** service worker chỉ xử lý sự kiện nhận tin và bấm vào tin (mở trang liên quan); không lưu đệm trang, không ngoại tuyến.
- **Cho** trình duyệt không hỗ trợ hoặc từ chối quyền, **thì** ẩn hoặc báo rõ; iPhone nhắc Thêm vào Màn hình chính.

### Story 9.3 — Việc đến giờ và Sự kiện đúng giờ *(FR-52)*
Là người dùng, tôi được nhắc Việc có giờ đúng lúc (hoặc trước X phút) và Sự kiện đúng giờ bắt đầu. *Không thêm bảng; thêm loại `todo_time` vào danh mục.*
- **Cho** loại "Việc đến giờ" bật, **khi** Việc có giờ chưa xong (kể cả từng lần lặp) đến mốc trước X phút (0/5/15/30/60), **thì** gửi một tin theo giờ Việt Nam, mỗi kênh một lần; Việc đã tick hoặc đã xóa không nhắc.
- **Cho** loại "Sự kiện sắp tới", **thì** có thêm lựa chọn "Đúng giờ" (0 phút).
- **Cho** danh sách Loại thông báo, **thì** ô chọn dùng shadcn Select thay thẻ select gốc.

---

## Epic 0 — Quy trình và công cụ

> Epic phục vụ quy trình làm việc (không thuộc MVP sản phẩm, không phủ yêu cầu nào trong hai bảng phủ). Task của epic này để `fr: []` và `phu: []`.

### Story 0.1 — Nguồn luật duy nhất và gỡ số liệu cứng
- Luật quy trình có một nguồn (constitution), quy trình có một nguồn (`docs/quy-trinh-task.md`); các file khác dẫn link. Mục lục đúng thực tế; không còn số liệu chép tay.

### Story 0.2 — Tra cứu task và đồng bộ FR
- `tasks.py` tra theo story/yêu cầu/trạng thái/từ khóa; INDEX nhóm theo epic/story; trường `fr` (FR) và `phu` (NFR/AR/UX-DR) trong task, mã phải thuộc story của task theo bảng phủ; `features.md` cấp FR sinh từ PRD + epics + task, có kiểm lệch.

### Story 0.3 — Mục giữ chỗ registry hợp lệ
- Mục `planned` có id hợp lệ, chuyển được sang `active`; hỗ trợ loại `type:` và hậu tố `@feature`; kiểm lệch hiểu kiểu `type`.

### Story 0.4 — Dọn skill thừa, thuật ngữ và kiểm tra token giao diện
- Bảy skill không dùng chuyển sang `.claude/skills-disabled/`; bảng màu trong tài liệu ngữ cảnh dẫn link tới DESIGN.md; `validate.py` so tập mã hex DESIGN.md với MASTER.md (task feat của story này); mục Thuật ngữ trong quy trình.

### Story 0.5 — Cổng thiết kế UI, phỏng vấn đủ sâu và xác nhận kiểm chứng được
- Task có giao diện (`--ui yes`) phải có mockup được duyệt, lưu ở `design/<task-id>/` và liên kết trong task, kèm bằng chứng đã chạy `ui-ux-pro-max`; phỏng vấn đạt số vòng và chủ đề bắt buộc theo loại task; xác nhận tạo task do hook ghi lại tin nhắn của người dùng (mã hash nội dung), agent không tự khai; task UI khi đóng có ảnh chụp 390/768/1280 sáng và tối.

### Story 0.6 — Quy ước giao diện dùng chung
- Quy ước shadcn, class gốc trùng tên component, trạng thái active của tab/chip, chữ tab/chip/nút không xuống dòng và skeleton khớp giao diện đã tải xong có một nơi ghi chính, không mâu thuẫn, được nạp cho agent lập trình và rà soát; mã hiện có được sửa cho khớp bằng các task của story này.

### Story 0.7 — Cập nhật kế hoạch khi đổi phạm vi
- Khi người dùng đổi phạm vi sản phẩm, PRD, epics, kiến trúc, data-model, UX và hiến chương được sửa nhất quán trước khi tạo task code; điểm chưa chốt được ghi thành mục chờ quyết, gắn với story phải chốt.
