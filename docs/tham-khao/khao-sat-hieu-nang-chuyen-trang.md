# Khảo sát hiệu năng chuyển trang (đặc biệt trang Thu chi `/finance`)

- **Ngày khảo sát:** 2026-12-03
- **Môi trường:** `http://localhost:3000` (Next.js App Router, kết nối Neon Postgres `ap-southeast-1`)
- **Tài khoản kiểm thử:** `test.user@example.com` (tài khoản mới, dữ liệu gần như rỗng)
- **Phương pháp:** Đo trực tiếp thời gian chuyển trang/chuyển tab trên trình duyệt (`Date.now()`, quan sát skeleton `.animate-pulse`, theo dõi RSC request `?_rsc=...`) kết hợp phân tích mã nguồn.

---

## 1. Tóm tắt kết luận

Ngay cả trên **tài khoản mới chưa có nhiều dữ liệu**, việc chuyển vào trang **Thu chi (`/finance`)** mất **1,03 – 1,35 giây**, và mỗi thao tác đổi tab, đổi tháng hoặc lọc danh mục bên trong `/finance` mất **1,11 – 1,41 giây** trong trạng thái **giao diện đứng im (không skeleton, không spinner)**. Các trang khác (`/`, `/calendar`, `/todo`, `/habits`, `/meals`) mất **564 – 696 ms**.

Nguyên nhân cốt lõi **không phải do lượng dữ liệu lớn**, mà do ứng dụng kết nối DB từ xa (Neon `ap-southeast-1`, mỗi vòng truy vấn nối tiếp — sequential DB RTT — cộng thẳng ~50–100+ ms độ trễ mạng) kết hợp với:
1. **`ensureFinanceDefaults()`** chạy 5 RTT nối tiếp kèm khóa độc quyền `pg_advisory_xact_lock` trên **mọi** lần vào/đổi tab `/finance` (và bị gọi lặp thêm 2 lần từ `AppShell`).
2. **`requireUser()`** chưa cache (`React.cache()` / Better Auth `cookieCache`), gây tốn thêm RTT DB ở mọi trang và lặp tới 6 lần khi load/refresh toàn trang.
3. **Truy vấn trùng lặp / dư thừa** trên `/finance` (7–9 đợt RTT, 15+ câu SQL cho tab mặc định `overview`) và một số waterfall nối tiếp ở Dashboard, To-do, Lịch.
4. **`<Suspense>` ở `/finance` thiếu `key`** và toàn bộ `src/app/` chưa có `loading.tsx`, khiến trải nghiệm chuyển tab/tháng/lọc bị cảm giác "đơ".

---

## 2. Kết quả đo thực tế trên trình duyệt

### 2.1. Chuyển giữa các trang ở thanh điều hướng

| Chuyển trang | Click → Đổi URL | Click → Hiện nội dung | Skeleton (`.animate-pulse`) | Ghi chú mạng |
|---|---:|---:|---|---|
| `/` → `/calendar` (Lịch) | 582 ms | **611 ms** | Không (`0`) | `GET /calendar?_rsc=...` (200) + JS chunks |
| `/calendar` → `/todo` (To-do) | 622 ms | **638 ms** | Không (`0`) | `GET /todo?_rsc=...` (200) + JS chunks |
| `/todo` → `/finance` (Thu chi — lần 1) | 517 ms | **1.049 ms** | Không bắt kịp | `GET /finance?_rsc=...` (200) + JS chunks |
| `/finance` → `/` (Dashboard) | 630 ms | **696 ms** | Không (`0`) | `GET /?_rsc=...` (200) |
| `/` → `/finance` (Thu chi — lần 2, warm) | 554 ms | **1.351 ms** | **Có** (9 block ở ~574 ms) | `GET /finance?_rsc=...` (200) |
| `/finance` → `/habits` (Thói quen) | 642 ms | **667 ms** | Không (`0`) | `GET /habits?_rsc=...` (200) + JS chunks |
| `/habits` → `/meals` (Thực đơn) | 532 ms | **564 ms** | **Có** (16 block) | `GET /meals?_rsc=...` (200) + JS chunks |
| `/meals` → `/notes` (Ghi chú) | 1.199 ms | **1.216 ms** | Không (`0`) | Chuyển route RSC/client |
| `/notes` → `/finance` (Thu chi — lần 3) | 623 ms | **1.027 ms** | **Có** (9 block ở ~638 ms) | Chuyển route RSC/client |

### 2.2. Thao tác bên trong trang Thu chi (`/finance`)

Mọi thao tác đổi tab, đổi tháng hoặc lọc danh mục đều kích hoạt `GET /finance?...&_rsc=...` (HTTP `200`) mất **~1,1 – 1,4 giây** với **0 skeleton / 0 spinner**:

| Thao tác trong `/finance` | Click → Đổi URL | Thời gian `_rsc` | Click → Hiện nội dung | Trạng thái UI |
|---|---:|---:|---:|---|
| Tab: Tổng quan → Giao dịch (`?tab=transactions`) | 1.091 ms | 1.091 ms | **1.107 ms** | Đơ, không skeleton |
| Tab: Giao dịch → Ngân sách (`?tab=budgets`) | 1.166 ms | 1.166 ms | **1.178 ms** | Đơ, không skeleton |
| Tab: Ngân sách → Hóa đơn (`?tab=bills`) | 1.401 ms | 1.401 ms | **1.411 ms** | Đơ, không skeleton |
| Tab: Hóa đơn → Tổng quan (`/finance`) | 378 ms | 1.111 ms | **1.173 ms** | Đơ, không skeleton |
| Đổi tháng: `12/2026` → `11/2026` (`?month=2026-11`) | 1.178 ms | 1.178 ms | **1.189 ms** | Đơ, không skeleton |
| Đổi tháng: `11/2026` → `12/2026` (`/finance`) | 363 ms | 1.101 ms | **1.159 ms** | Đơ, không skeleton |
| Đổi tháng: `12/2026` → `01/2027` (`?month=2027-01`) | 1.097 ms | 1.097 ms | **1.109 ms** | Đơ, không skeleton |
| Đổi tháng: `01/2027` → `12/2026` (`Hôm nay`) | 303 ms | 1.133 ms | **1.185 ms** | Đơ, không skeleton |
| Lọc danh mục: `Tất cả` → `Ăn uống` (`?category=...`) | 1.118 ms | 1.061 ms | **1.179 ms** | Đơ, không skeleton |

### 2.3. Quan sát Console & Network
- **0 lỗi JavaScript** trên console trong toàn bộ phiên kiểm tra.
- Xuất hiện nhiều `net::ERR_ABORTED` trên `GET /finance?...&_rsc=...` khi Next.js App Router hủy các request prefetch/navigation bị ghi đè.

---

## 3. Phân tích nguyên nhân gốc rễ trong mã nguồn

### 3.1. [Nghiêm trọng — Riêng `/finance`] `ensureFinanceDefaults()` thêm 5 RTT nối tiếp + tranh chấp advisory lock trên MỌI request
- **Vị trí:**
  - `src/app/(site)/finance/page.tsx` (dòng 107)
  - `src/features/finance/queries.ts` (dòng 196–235)
  - `src/components/shared/AppShell.tsx` (dòng 57–71, 124, 146)
- **Cơ chế gây chậm:**
  - Mỗi lần vào `/finance` hoặc đổi tab/tháng/bộ lọc, `FinancePageContent` đều `await ensureFinanceDefaults(user.id)` **trước khi** bắt đầu bất kỳ truy vấn dữ liệu nào của trang.
  - `ensureFinanceDefaults()` mở một Postgres transaction thực thi **5 RTT nối tiếp**:
    1. `BEGIN`
    2. `SELECT pg_advisory_xact_lock(hashtext(userId))` (`queries.ts:198`)
    3. `SELECT id FROM fin_accounts WHERE user_id = $1 LIMIT 1` (`queries.ts:200-204`)
    4. `SELECT id FROM fin_categories WHERE user_id = $1 LIMIT 1` (`queries.ts:214-218`)
    5. `COMMIT`
  - Ngoài ra, `AppShell.tsx` cũng gọi `ensureFinanceDefaults(user.id)` **2 lần song song** trong `QuickAddSlot` (`variant="bar"` ở dòng 124 và `variant="fab"` ở dòng 146 — cả hai đều được render trên server tree dù một cái bị ẩn bằng CSS). Khi load lần đầu hoặc `router.refresh()`, 3 lời gọi đồng thời đụng cùng khóa `pg_advisory_xact_lock(hashtext(userId))` và bị xếp hàng nối tiếp thành tới **15 RTT**.

### 3.2. [Nghiêm trọng — Toàn bộ website] `requireUser()` không cache và bị gọi lặp nhiều lần
- **Vị trí:**
  - `src/lib/auth.ts` (dòng 8–32)
  - `src/components/shared/AppShell.tsx` (dòng 24, 35, 48, 58)
  - Tất cả các trang trong `src/app/(site)/**/page.tsx`
- **Cơ chế gây chậm:**
  - `requireUser()` gọi thẳng `auth.api.getSession({ headers: await headers() })`, chưa bọc `React.cache()` và chưa bật `session.cookieCache` của Better Auth.
  - Mỗi lần chuyển trang đều phải chờ +1 RTT DB xác thực trước khi chạy truy vấn chính.
  - Khi tải lần đầu / reload / `router.refresh()`, `AppShell.tsx` gọi `requireUser()` **5 lần riêng biệt** qua 5 Suspense slot (`SideNavSlot`, `MobileHeaderSlot`, `DesktopDate`, `QuickAddSlot("bar")`, `QuickAddSlot("fab")`) + 1 lần ở trang = **6 truy vấn session sống tới Neon**.
  - `AppShell.tsx` cũng gọi trùng 2× `listHabits(user.id)` (`SideNavSlot` dòng 25, `MobileHeaderSlot` dòng 36) và 2× `listActiveWallets` + `listActiveCategories` (`QuickAddSlot` dòng 60–63).
- **Ghi chú về cache Next.js:** `next.config.ts` (dòng 5–6) bật `cacheComponents: true` và `partialPrefetching: true`, nhưng hiện tại chưa sử dụng `"use cache"` ở đâu trong `src/`, nên mọi điều hướng đều stream dữ liệu động mới hoàn toàn từ Neon.

### 3.3. [Cao — Riêng `/finance`] Truy vấn dư thừa, trùng lặp & waterfall khi có bộ lọc
- **Vị trí:**
  - `src/app/(site)/finance/page.tsx` (dòng 98–122)
  - `src/features/finance/queries.ts` (dòng 348–387, 415–779)
  - `src/lib/db.ts` (dòng 12)
- **Chuỗi truy vấn trên tab mặc định `overview`:**
  - Đợt 1: `requireUser()` (1 RTT)
  - Đợt 2–6: `ensureFinanceDefaults(user.id)` (5 RTT nối tiếp)
  - Đợt 7: `Promise.all` của 6 helper (`finance/page.tsx:114-122`) bắn **9 câu SQL cùng lúc**, trong đó có các truy vấn thừa/trùng:
    - `listTransactionsInMonth(..., 5)`: chạy **2 truy vấn** (`SELECT ... LIMIT 5` + `SELECT count(*)` có 2 inner join), dù `overview` (dòng 155) không dùng `total` hay `truncated`.
    - `getBudgetsForMonth`: chạy **3 truy vấn** (ngân sách tháng hiện tại, tổng chi theo danh mục, ngân sách tháng trước), dù:
      - `overview` (dòng 156–157) không dùng `previousHasBudgets`.
      - Truy vấn tổng chi theo danh mục (`queries.ts:651-679`) **trùng lặp** với `getExpenseByCategory()` (`queries.ts:470-505`).
    - `getExpenseByCategory`: 1 truy vấn (trùng với `getBudgetsForMonth`).
    - `listWallets` + `listCategories`: 2 truy vấn.
- **Waterfall khi có bộ lọc:** `resolveOwnedFilters()` (`queries.ts:348-387`) chạy tối đa **2 truy vấn nối tiếp** (`finCategories` rồi `finAccounts`) trước truy vấn chính, và bị gọi **3 lần độc lập** (trong `getMonthSummary`, `listTransactionsInMonth`, `getExpenseByCategory`), cộng thêm **+1 đến +2 đợt RTT** và tối đa 6 truy vấn trùng.
- **Áp lực connection pool:** `src/lib/db.ts:12` dùng mặc định `postgres(url)` (`max: 10`), việc bắn 9–15+ truy vấn đồng thời dễ chạm trần pool hoặc phải mở thêm kết nối TLS tới Neon.

### 3.4. [Cao — Trải nghiệm UX] `<Suspense>` thiếu `key` trên `/finance` & chưa có `loading.tsx`
- **Vị trí:** `src/app/(site)/finance/page.tsx` (dòng 319), `src/app/(site)/**`
- **Cơ chế:**
  - `<Suspense fallback={<FinancePageSkeleton />}>` (`finance/page.tsx:319`) **không có `key`** (khác với `HabitsPage` tại `src/app/(site)/habits/page.tsx:102` dùng `<Suspense key={tab}>`). Khi đổi `?tab=...`, `?month=...`, hoặc `?category=...` trong cùng route `/finance`, React giữ nguyên giao diện cũ đóng băng suốt 1,1–1,4 giây cho tới khi toàn bộ RSC trả về.
  - Toàn bộ `src/app/` chưa có file `loading.tsx`. Chuyển giữa các route phụ thuộc vào `src/app/(site)/template.tsx` remount `<Suspense>` bên trong từng trang; nếu route đích chưa kịp prefetch, trang cũ đứng im cho tới khi nhận được RSC.

### 3.5. [Trung bình — Các trang khác] Bảng đối chiếu waterfall theo route

| Route | Đợt RTT nối tiếp (soft nav) | Điểm nghẽn chính & vị trí mã nguồn |
|---|---|---|
| **`/finance` (overview)** | **7 đợt** (8–9 đợt khi lọc), **15+ SQL** | `requireUser` (1) → `ensureFinanceDefaults` (5) → 9 truy vấn song song (thừa `count(*)`, `prevBudgetRows`, trùng tổng chi theo danh mục; `resolveOwnedFilters` thêm 1–2 đợt nối tiếp). |
| **`/` (Dashboard)** | **4 đợt**, **25+ SQL** | `requireUser` (L227) → `hasAnyUserData` (L232, chặn toàn trang) → trùng truy vấn nặng giữa các card: `listTodosByDate` + `listBillTodoItems` gọi **3×** (nối tiếp trong `TodoSummaryCard` & `TodoTodaySection`); `getHabitsSummary` gọi **2×**; `listDailyExpenses` + `getBudgetsForMonth` gọi **2× nối tiếp** (`DashboardViewsSection` → `BudgetRowSection.tsx:28-31`) và `getBudgetsForMonth` lần **3** ở `FinanceSummaryCard`; `listEventsInRange` → `listBillCalendarItems` nối tiếp (`CalendarMonthSection` L126-134). Ngoài ra có tải `recharts` (`spend-chart-canvas.tsx`). |
| **`/todo`** | **3–5 đợt** | `requireUser` (L44) → `listTodosForView` (L49; +1 RTT nếu có việc lặp lại ở `todo/queries.ts:157`) → `listBillTodoItems` **nối tiếp** (L56) → `BillPayProvider` (`BillPayProvider.tsx:30-34`) chạy thêm 3 truy vấn **nối tiếp** khi có hóa đơn chưa trả. |
| **`/calendar`** | **3 đợt** | `requireUser` (L77) → `listEventsInRange` (L92) → `listBillCalendarItems` **nối tiếp** (L101) thay vì `Promise.all`. |
| **`/habits`** | **2 đợt** | `requireUser` (L89) → `listHabitsToday` (3 truy vấn song song). Đã có `<Suspense key={tab}>` (L102) nên đổi tab hiện skeleton tức thì. |
| **`/meals`** | **2 đợt** | `requireUser` (L54) → `Promise.all([listRecipes, getImportQuota])` (3 truy vấn song song). |
| **`/notes`** | **0 đợt** | `EmptyState` tĩnh (`notes/page.tsx`). |

### 3.6. [Thấp — Client & Schema]
- `QuickAddSheet.tsx` (dòng 143–159) mount sẵn cả `TodoSheet`, `EventSheet`, `TransactionSheet` **2 lần** trong `AppShell` (`bar` + `fab`).
- `src/db/schema.ts`: các index chính trên `fin_*` đã có (`(user_id, date)`, `(user_id, category_id, date)`), chỉ thiếu thêm index `(user_id, account_id, date)` cho trường hợp lọc theo ví (tác động nhỏ so với RTT waterfall).

---

## 4. Đề xuất kế hoạch tối ưu (theo thứ tự ưu tiên)

### P0 — Tác động lớn nhất, xử lý ngay cho `/finance` và toàn app
1. **Loại `ensureFinanceDefaults()` khỏi hot path render**
   - Chỉ gọi khi tạo user mới hoặc fallback lười khi `listWallets`/`listCategories` thực sự trả rỗng (thay vì mở transaction + `pg_advisory_xact_lock` trên mọi request).
   - Loại bỏ việc gọi lặp `ensureFinanceDefaults()` và `listActiveWallets`/`listActiveCategories` 2 lần ở `AppShell` (`bar` + `fab`), gom về 1 nguồn dữ liệu dùng chung cho cả desktop và mobile.
   - *Kỳ vọng:* giảm ngay **~500–700 ms** cho mọi lần vào và đổi tab/tháng/lọc trên `/finance`.
2. **Cache `requireUser()` trong request và phiên đăng nhập**
   - Bọc `requireUser()` bằng `React.cache()` để khử 6 lần gọi trùng trong cùng một request.
   - Cân nhắc bật `session.cookieCache` của Better Auth (TTL ngắn, ví dụ 5 phút) để tránh 1 RTT DB xác thực ở mỗi lần chuyển trang.
   - *Kỳ vọng:* giảm **~100–250 ms** trên **tất cả các trang**.
3. **Sửa UX đơ khi chuyển tab/tháng/lọc trên `/finance`**
   - Thêm `key` phụ thuộc vào `tab`, `month`, bộ lọc cho `<Suspense fallback={<FinancePageSkeleton />}>` tại `src/app/(site)/finance/page.tsx:319` (hoặc dùng `useTransition` báo trạng thái đang tải).
   - Bổ sung `loading.tsx` cho các route chính dưới `src/app/(site)/`.

### P1 — Giảm số truy vấn thừa & phá waterfall
4. **Tối ưu truy vấn trong `/finance`**
   - Tái sử dụng kết quả tổng chi theo danh mục giữa `getBudgetsForMonth` và `getExpenseByCategory`.
   - Không chạy `count(*)` và `prevBudgetRows` khi tab `overview` không cần dùng.
   - Giải quyết `resolveOwnedFilters()` 1 lần duy nhất ở tầng page (hoặc song song trong `Promise.all`) rồi truyền ID đã xác thực xuống các helper.
5. **Phá waterfall ở `/todo`, `/calendar`, và Dashboard (`/`)**
   - Dùng `Promise.all` cho `listTodosForView` + `listBillTodoItems` (`/todo`), `listEventsInRange` + `listBillCalendarItems` (`/calendar`), và các truy vấn bên trong `BillPayProvider`.
   - Bọc `React.cache()` cho các query bị nhiều card/section gọi trùng trên Dashboard (`listTodosByDate`, `listBillTodoItems`, `getBudgetsForMonth`, `listDailyExpenses`, `getHabitsSummary`).

### P2 — Dọn dẹp nhẹ
6. Chỉ mount 1 bộ `QuickAddSheet` (hoặc lazy-load dialog khi người dùng bấm mở) thay vì mount kép `bar` + `fab`.
7. Cân nhắc thêm index `(user_id, account_id, date)` cho bảng `fin_transactions` khi dữ liệu giao dịch lớn dần.
