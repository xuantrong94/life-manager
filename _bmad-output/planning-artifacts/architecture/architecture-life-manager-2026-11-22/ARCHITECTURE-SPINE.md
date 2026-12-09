---
name: 'Life Manager'
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: 'Feature-sliced modular monolith (Next.js App Router): route → server action/query → feature module → Drizzle → PostgreSQL'
scope: 'Toàn bộ website Life Manager (MVP): Tài khoản, Dashboard, Lịch, To-do, Thu chi, Thói quen, Thực đơn, Ghi chú, tìm kiếm chung, xuất dữ liệu'
status: draft
created: '2026-11-22'
updated: '2026-12-08'
binds: ['FR-1..FR-48', 'NFR-1..NFR-9']
sources:
  - '../../prds/prd-life-manager-2026-11-22/prd.md'
  - '../../ux-designs/ux-life-manager-2026-11-22/EXPERIENCE.md'
  - '../../ux-designs/ux-life-manager-2026-11-22/DESIGN.md'
companions:
  - 'data-model.md'
---

# Architecture Spine — Life Manager

> Dự thảo tiếng Việt để Kyle duyệt. Phiên bản thư viện bên dưới là **mục tiêu**; khi scaffold phải kiểm tra phiên bản ổn định hiện hành và ghi lại số chính xác (xem mục Stack).

## Design Paradigm

**Modular monolith theo tính năng**, một ứng dụng Next.js duy nhất, không có dịch vụ riêng. Các lớp:

| Lớp | Thư mục | Trách nhiệm |
|---|---|---|
| Route (mỏng) | `src/app/(site)/<khu-vực>/` | Render, đọc `searchParams`, gọi query/action của feature. Không chứa logic nghiệp vụ. |
| Feature | `src/features/<khu-vực>/` | `queries.ts` (đọc), `actions.ts` (Server Actions, ghi), `schema.ts` (Zod), `logic.ts` (hàm thuần), `components/`. |
| Hạ tầng | `src/lib/` | `auth`, `db`, `money`, `dates`, `i18n`. |
| Dữ liệu | `src/db/schema.ts`, `src/db/migrations/` | Bảng Drizzle và migration. |

Các feature **được phép gọi lẫn nhau** qua `queries.ts`/`logic.ts` công khai của nhau (ví dụ Lịch gọi `finance/queries.listBillsDueInRange`). Không import `components/` hay hàm nội bộ của feature khác.

## Invariants & Rules

### AD-1 — Mọi truy cập dữ liệu đi qua người dùng đã xác thực

- **Binds:** FR-2, NFR-3, mọi feature
- **Prevents:** rò rỉ dữ liệu giữa hai tài khoản
- **Rule:** mọi hàm trong `queries.ts`/`actions.ts` bắt đầu bằng `const user = await requireUser()` và **mọi** truy vấn kiểm quyền theo một trong ba loại dữ liệu dưới đây. Hàm query nhận `userId` làm tham số tường minh khi gọi chéo feature. Cấm `db.select()` ngoài `queries.ts`/`actions.ts`. Có test cách ly (hai người dùng) cho mọi feature.
  - **Riêng tư (mặc định):** lọc `eq(table.userId, user.id)`. Mọi bảng không được liệt kê ở hai loại dưới thuộc loại này, gồm `meal_health_profiles`.
  - **Dùng chung:** chỉ `meal_recipes`. Người đã đăng nhập đọc được bản chưa ẩn (người tạo đọc được cả bản đã ẩn; người có Thực đơn đang dùng công thức vẫn đọc được qua Thực đơn đó); tạo, sửa, ẩn, xóa chỉ khi `user_id` (người tạo) khớp, trừ quyền ẩn nội dung rác (chờ quyết). Kết quả không lộ email hay dữ liệu riêng của người tạo. Xóa tài khoản không được làm mất công thức người khác đang dùng.
  - **Theo Phòng:** `meal_rooms`, `meal_room_members`, và `meal_plans`, `meal_plan_items`, `meal_shopping_lists`, `meal_shopping_items` có `room_id IS NOT NULL`. Quyền kiểm bằng tư cách thành viên hiện tại qua lớp kiểm quyền duy nhất `src/features/meals/access.ts` (`getMyRoom`, `requireRoomMember`, `requireRoomOwner`, `planScope`); bản ghi có `room_id IS NULL` vẫn là riêng tư theo `user_id`. Thao tác quản lý Phòng (tạo/đổi mã mời 7 ngày, xóa thành viên, chuyển quyền, xóa Phòng) chỉ cho chủ phòng. Thành viên chỉ đọc được tên hiển thị và `target_kcal` của nhau qua `listRoomMemberKcal`. Người ngoài, người đã rời hoặc bị xóa mất quyền ngay (dữ liệu ở lại Phòng), có `test:db` đủ vai trò.
  - Thêm bảng dùng chung hoặc chia sẻ khác phải sửa AD này trước.

### AD-2 — Server Components + Server Actions là mặc định

- **Binds:** NFR-2, mọi feature
- **Prevents:** lan rộng API trần và state client không cần thiết
- **Rule:** đọc dữ liệu trong Server Component; ghi bằng Server Action, kiểm tra đầu vào bằng Zod, rồi `revalidatePath`/`revalidateTag`. Client Component chỉ cho tương tác (tick lạc quan, bottom sheet, lịch chọn ngày). Chỉ thêm Route Handler khi cần (auth, xuất JSON).

### AD-3 — Tiền là số nguyên VND

- **Binds:** FR-18, FR-20, FR-22, FR-24, FR-25, NFR-6
- **Prevents:** sai số làm tròn
- **Rule:** cột tiền là `bigint` (đơn vị: đồng), kiểu TS `number` nguyên an toàn (< 2^53). Không dùng số thực. Mọi hiển thị đi qua `lib/money.ts` (`formatVnd`, `formatVndShort`, `parseVnd`).

### AD-4 — Thời gian lưu UTC, ngày theo múi giờ người dùng

- **Binds:** FR-8, FR-14, FR-28, NFR-6
- **Prevents:** lệch ngày, lệch chuỗi ngày
- **Rule:** thời điểm lưu `timestamptz` (UTC). "Ngày" của Việc/Bản ghi/Giao dịch lưu kiểu `date` đã quy theo múi giờ người dùng (mặc định `Asia/Ho_Chi_Minh`) bằng `lib/dates.ts`. Tuần bắt đầu thứ Hai. Không gọi `new Date()` trực tiếp trong logic nghiệp vụ; nhận `now` làm tham số để kiểm thử được.

### AD-5 — Mục gộp (Việc gộp, Mục lịch) qua hàm tổng hợp công khai

- **Binds:** FR-11, FR-16
- **Prevents:** Lịch và To-do biết chi tiết nội bộ của Thu chi/Thói quen/Thực đơn
- **Rule:** mỗi feature nguồn xuất `listCalendarItems(userId, range)` và/hoặc `listTodoItems(userId, date)` trả về kiểu chuẩn `CalendarItem`/`TodoItem` (`src/lib/aggregate-types.ts`) gồm `source`, `sourceId`, `title`, `date`, `href`, và với Việc gộp có thêm `complete(userId, sourceId, done)` được gọi qua một bảng ánh xạ `source → handler` ở `features/todo/aggregate.ts`. Lịch/To-do chỉ gọi các hàm này.

### AD-6 — Logic nghiệp vụ là hàm thuần, có test đơn vị

- **Binds:** FR-10, FR-20, FR-23, FR-28, FR-36
- **Prevents:** lỗi khó thấy ở chuỗi ngày, lặp hóa đơn, gộp nguyên liệu
- **Rule:** các phép tính (mở rộng sự kiện lặp, kỳ hóa đơn kế tiếp, tiến độ kỳ, chuỗi ngày, gộp nguyên liệu, tính ngân sách) nằm trong `logic.ts` của feature, không chạm DB, nhận `now`/múi giờ làm tham số, có Vitest.

### AD-7 — Giao diện dùng token và thành phần chung

- **Binds:** NFR-1, NFR-4, NFR-7, DESIGN.md
- **Prevents:** lệch giao diện giữa các khu vực
- **Rule:** màu, cỡ chữ, bo góc lấy từ token Tailwind (`@theme`) sinh từ DESIGN.md/design-system; không hard-code mã màu trong component. Thành phần dùng chung ở `src/components/ui/` (shadcn) và `src/components/shared/` (Card, Chip, ProgressBar, QuickAddSheet, EmptyState). Mobile-first: viết kiểu mặc định cho điện thoại, mở rộng bằng `sm:`/`lg:`.

### AD-8 — Chuỗi giao diện tách khỏi code

- **Binds:** NFR-5
- **Prevents:** chuỗi tiếng Việt rải rác khó sửa
- **Rule:** văn bản hiển thị đặt trong `src/lib/i18n/vi.ts` (hoặc cạnh feature) và gọi bằng khóa; ngày/số định dạng qua `Intl` với locale `vi-VN`.

### AD-9 — Migration là nguồn sự thật của lược đồ

- **Binds:** mọi bảng
- **Prevents:** lệch lược đồ giữa môi trường
- **Rule:** thay đổi lược đồ chỉ qua `drizzle-kit generate` + migration được commit; không sửa DB bằng tay. Xóa mềm bằng `archivedAt` cho Thói quen; các bảng khác xóa cứng (có hoàn tác ở tầng UI trong 6 giây bằng cách trì hoãn lệnh xóa hoặc khôi phục từ bản chụp trong bộ nhớ).

### AD-10 — Quy ước viết component giao diện

- **Binds:** mọi component trong `src/`
- **Prevents:** component tự chế lệch nhau; khó nhận ra component trong cây DOM
- **Rule (shadcn bắt buộc):** trước khi tự viết, tra theo thứ tự: `src/components/ui/` → `src/components/shared/` → thư viện shadcn (thêm bằng CLI). Component dùng chung dựng trên component nền shadcn nếu có cái phù hợp. Tab điều hướng bằng URL vẫn dùng `Link` với kiểu shadcn, không đổi sang tab đổi nội dung tại chỗ.
- **Áp dụng shadcn:** phần giao diện viết mới. Component hoặc thẻ HTML viết tay đã có chỉ chuyển khi task yêu cầu.
- **Ngoại lệ shadcn:** `input type="hidden"`; phần bên trong `src/components/ui/`; trường hợp shadcn không đáp ứng (ghi lý do trong task).
- **Rule (class gốc):** `className` của phần tử cấp cao nhất bắt đầu bằng đúng tên component (PascalCase), ví dụ `cn("TodoRow flex gap-2", className)`. Gốc là component khác thì truyền tên qua `className`; trường hợp này chỉ yêu cầu `className` **có** tên component (component con đã đặt tên của nó ở đầu). Class này chỉ để nhận diện, không dùng để viết CSS.
- **Ngoại lệ class gốc:** fragment; component không render phần tử DOM; file trong `src/components/ui/`.
- **Áp dụng class gốc:** component mới và component được sửa trong task.

### AD-11 — Gọi AI và nội dung bên ngoài

- **Binds:** FR-43, FR-46, FR-47, FR-49, FR-51
- **Prevents:** công thức bịa, lộ dữ liệu cá nhân, phụ thuộc một nhà cung cấp, nội dung ngoài chạy được trong app
- **Rule:** chỉ gọi AI từ máy chủ, qua một lớp riêng trong từng feature dùng AI (`features/meals`, `features/assistant`) để đổi được nhà cung cấp; mặc định Google Gemini `gemini-3.5-flash-lite` qua gói trả phí (đổi ngày 2026-12-01; gói miễn phí cho Google dùng nội dung gửi lên nên không dùng), không đạt bộ 10 mẫu thì thử `gemini-3.8-flash`; Story 5.7 phải thử mẫu thật (tiếng Việt, ảnh) trước khi làm. Khóa API ở biến môi trường. Chỉ gửi dữ liệu cần cho việc đang làm, không gửi tên, email. Kết quả AI được kiểm bằng Zod; tham chiếu công thức ngoài danh sách đã gửi bị loại; không ghi vào DB khi người dùng chưa xác nhận. Trang web và tệp người dùng gửi là dữ liệu không tin cậy: không làm theo chỉ dẫn trong đó, không chạy hay hiển thị HTML nguyên trạng; máy chủ tải link và tải ảnh ngoài (`fetchPublicPage`, `fetchPublicImage`) phải chặn địa chỉ nội bộ (SSRF), kiểm `robots.txt`, kiểm định dạng ảnh bằng magic bytes (JPEG/PNG/WebP), giới hạn kích thước (≤ 2 MB/ảnh, ≤ 40 ảnh và 10 MB/công thức) và số pixel đầu vào qua `sharp`. Đường dẫn ảnh trong bản nháp phải ký HMAC theo người dùng, xem trước qua `/api/meals/images/preview` có giới hạn tần suất; ảnh đã lưu nằm trong bảng `meal_recipe_images` (bytea) và phục vụ qua `/api/meals/images/[id]` có xác thực. Giới hạn lượt gọi mỗi người: gợi ý tên món (FR-46) 10 lượt mỗi 24 giờ, đếm ở máy chủ bằng bảng `meal_ai_attempts` (chỉ lưu thời điểm); các tính năng AI khác chốt khi làm. Chờ tối đa 30 giây, không tự gọi lại. Với Ô nhập thông minh (FR-49..51): trình duyệt tự chuyển giọng nói thành chữ, máy chủ chỉ nhận chữ → Gemini phân tích → kiểm Zod và đối chiếu dữ liệu của người dùng → ghi ngay → trả tóm tắt. **Ngoại lệ của yêu cầu xác nhận trước khi ghi:** việc bấm gửi là chủ ý ghi, với điều kiện chỉ tạo mới (không sửa, xóa dữ liệu đã có) và hoàn tác được. `features/assistant` chỉ có bảng đếm lượt `assistant_ai_attempts`; dữ liệu để khớp tên lấy qua `queries.ts` công khai, ghi nghiệp vụ qua Server Action hoặc hàm ghi sẵn có của khu vực đích (AD-1, AD-2).

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Đặt tên | Thư mục/file `kebab-case`; component `PascalCase`; bảng DB `snake_case` số nhiều; cột `snake_case` trong DB, `camelCase` trong TS (Drizzle map). Tên khu vực dùng tiếng Anh trong code (`calendar`, `todo`, `finance`, `habits`, `meals`, `notes`), tiếng Việt trong giao diện. |
| Mã định danh | `id` kiểu `uuid` (v7 nếu có) cho mọi bảng nghiệp vụ; Better Auth giữ kiểu id của nó. |
| Ngày & số | `date` cho ngày, `timestamptz` cho thời điểm, tiền `bigint` (đồng). JSON xuất dùng ISO 8601. |
| Lỗi | Server Action trả `{ ok: true, data } \| { ok: false, error: { code, message } }`; `message` là tiếng Việt thân thiện. Không ném lỗi thô ra giao diện. |
| Xác thực | Better Auth cookie phiên; `proxy.ts` chặn route chưa đăng nhập; `requireUser()` kiểm tra lần nữa ở server. |
| Kiểm tra đầu vào | Zod ở mọi Server Action; schema đặt cạnh feature. |
| Đồng thời | Tick và ghi nhanh dùng cập nhật lạc quan ở client; server là nguồn sự thật. |
| Ghi log | `console` có cấu trúc ở server, không log dữ liệu cá nhân hay mật khẩu. |
| Kiểm thử | Vitest cho `logic.ts` và cách ly dữ liệu; Playwright cho luồng chính ở khung nhìn điện thoại (390×844) và desktop. |

## Stack

<!-- Phiên bản mục tiêu; ghi số chính xác khi scaffold (story 1.1). -->

| Name | Version |
| --- | --- |
| Node.js | 24 LTS (máy phát triển: v26.11.1) |
| pnpm | 12.3.4 |
| Next.js (App Router, Turbopack) | 16.4.6 |
| React | 19.3.0 |
| TypeScript | 5.9.3 (strict) |
| Tailwind CSS | 4.3.3 |
| shadcn/ui + Radix | shadcn CLI mới nhất (new-york), radix-ui 1.8.1, class-variance-authority 0.7.1 |
| Sheet và Toast | vaul 1.1.2 (Drawer), sonner 2.0.8 (Toast); tương thích React 19.3 và Next 16.4.6 |
| PostgreSQL | 17 |
| Drizzle ORM + drizzle-kit | drizzle-orm 0.45.4 (driver postgres 4.1.1), drizzle-kit 0.31.11 |
| Better Auth | 1.7.27 |
| Zod | 4.6.7 |
| date-fns (+ @date-fns/tz) | date-fns 4.4.0, @date-fns/tz 1.5.0 |
| Vitest, Playwright | Vitest 5.1.1, Playwright 1.65.1 |
| ESLint, Prettier | ESLint 9.x (eslint-config-next 16.4.6), Prettier 3.10.1 |
| Font | Be Vietnam Pro (qua `next/font`) |
| Biểu tượng | lucide-react 1.77.0 |
| Xử lý ảnh | sharp 0.35.5 (kiểm pixel đầu vào, tạo bản thu nhỏ WebP 320px) |

## Structural Seed

```text
life-manager/
  AGENTS.md                      # quy ước cho agent
  docs/                          # tri thức dự án (BMAD project_knowledge)
  _bmad/ _bmad-output/           # BMAD
  design-system/life-manager/    # UI UX Pro Max (--persist)
  docker-compose.yml             # Postgres local
  drizzle.config.ts
  proxy.ts                       # chặn route chưa đăng nhập (Next 16)
  src/
    app/
      (auth)/login, register
      (site)/layout.tsx          # tab bar dưới (mobile) / thanh bên (desktop), nút "+"
      (site)/page.tsx            # Dashboard
      (site)/{calendar,todo,finance,habits,meals,notes,search,settings}/
      api/auth/[...all]/route.ts
      api/export/route.ts        # FR-42
    features/{calendar,todo,finance,habits,meals,notes,dashboard,search,assistant}/
    components/{ui,shared}/
    lib/{auth.ts,db.ts,money.ts,dates.ts,aggregate-types.ts,i18n/vi.ts}
    db/{schema.ts,migrations/}
  tests/{unit,e2e}/
```

```mermaid
flowchart LR
  Browser -->|RSC / Server Action| Route["app/(site)/…"]
  Route --> Feature["features/<khu vực>"]
  Feature -->|queries / logic công khai| Feature2["features/<khu vực khác>"]
  Feature --> DB[(PostgreSQL)]
  Route --> Auth["lib/auth (Better Auth)"]
  Auth --> DB
```

```mermaid
flowchart TD
  Todo[features/todo] -->|listTodoItems| Finance[features/finance]
  Todo -->|listTodoItems| Habits[features/habits]
  Calendar[features/calendar] -->|listCalendarItems| Finance
  Calendar -->|listCalendarItems| Habits
  Calendar -->|listCalendarItems| Meals[features/meals]
  Dashboard[features/dashboard] -->|getSummary| Finance
  Dashboard -->|getSummary| Habits
  Dashboard -->|getSummary| Meals
  Dashboard -->|getSummary| Notes[features/notes]
  Dashboard --> Todo
  Dashboard --> Calendar
```

Triển khai: local = Next dev + Postgres Docker Compose; production = Vercel + Neon Postgres (một database, biến môi trường `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`).

## Capability → Architecture Map

| Khu vực / FR | Nằm ở | Chịu ràng buộc |
| --- | --- | --- |
| Tài khoản FR-1..3 | `lib/auth`, `app/(auth)`, `proxy.ts` | AD-1, AD-2 |
| Dashboard FR-4..7 | `features/dashboard` | AD-5, AD-7 |
| Lịch FR-8..12 | `features/calendar` | AD-4, AD-5, AD-6 |
| To-do FR-13..17 | `features/todo` | AD-4, AD-5 |
| Thu chi FR-18..25 | `features/finance` | AD-3, AD-6 |
| Thói quen FR-26..33 | `features/habits` | AD-4, AD-6 |
| Thực đơn FR-34..36, FR-43..48 | `features/meals` | AD-1, AD-6, AD-11 |
| Ghi chú FR-37..39 | `features/notes` | AD-2 |
| Toàn cục FR-40..42 | `components/shared/QuickAddSheet`, `features/search`, `app/api/export` | AD-1, AD-7 |
| Ô nhập thông minh FR-49..51 | `features/assistant` (tên chốt khi tra registry ở task code), `components/shared/QuickAddSheet`; giọng nói chạy ở trình duyệt | AD-1, AD-2, AD-6, AD-11 |
| NFR-1, NFR-4, NFR-7 | toàn bộ UI | AD-7 |

## Deferred

- Đăng nhập Google, quên mật khẩu qua email: v2 (cần nhà cung cấp email).
- Thông báo nhắc việc, ngoại tuyến/PWA: không thuộc MVP.
- Tìm kiếm toàn văn nâng cao (Postgres FTS/`pg_trgm`): MVP dùng `ILIKE` kèm chỉ mục `pg_trgm` nếu cần hiệu năng; quyết định ở epic Hoàn thiện.
- Bộ soạn thảo rich-text cho Ghi chú: MVP dùng markdown + xem trước.
- Giới hạn tốc độ/chống brute-force đăng nhập chi tiết: dùng mặc định của Better Auth ở MVP.
