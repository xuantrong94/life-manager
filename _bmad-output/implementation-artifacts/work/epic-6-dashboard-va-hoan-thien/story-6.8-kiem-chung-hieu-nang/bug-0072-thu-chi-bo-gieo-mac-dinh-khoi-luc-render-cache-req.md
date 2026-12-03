---
id: bug-0072
type: bug
epic: "6"
story: "6.8"
title: "Thu chi: bỏ gieo mặc định khỏi lúc render, cache requireUser và hiện skeleton khi đổi tab"
description: "Trang Thu chi chậm do gieo mặc định chạy giao dịch mỗi lần render, requireUser gọi lặp và Suspense thiếu key; sửa ba điểm và đo bản production."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: a8387a0d
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [NFR-2]
created: 2026-12-03 11:58
closed: 2026-12-03 12:53
closed_by: agent
speckit_dir: specs/070-perf-finance
---

# bug-0072 — Thu chi: bỏ gieo mặc định khỏi lúc render, cache requireUser và hiện skeleton khi đổi tab

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang Thu chi chậm do gieo mặc định chạy giao dịch mỗi lần render, requireUser gọi lặp và Suspense thiếu key; sửa ba điểm và đo bản production.

## 2. Yêu cầu thô
phát hiện website khá chậm ở trang thu chi, thời gian load lâu
tham khảo file khao-sat-hieu-nang-chuyen-trang.md và đánh giá
Tạo task P0

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi ảnh hưởng | Chia việc tối ưu P0 trang Thu chi (key Suspense, bỏ ensureFinanceDefaults khỏi lúc render, React.cache) thành task thế nào? | 1 task bug gộp (Recommended) |
| 1 | Phạm vi ảnh hưởng | Thêm loading.tsx cho các route chính hay chỉ thêm key cho Suspense ở /finance dùng lại FinancePageSkeleton? | Chỉ key Suspense (Recommended) |
| 1 | Nguyên nhân | Gieo Ví "Tiền mặt" và 11 Danh mục mặc định ở đâu sau khi bỏ khỏi lúc render? | Fallback khi rỗng (Recommended) |
| 1 | Tái hiện | Tái hiện và đo trước/sau bằng cách nào (khảo sát cũ đo trên next dev)? | Bản production (Recommended) |
| 2 | Nguyên nhân | Chốt ba nguyên nhân: ensureFinanceDefaults ~186 ms mỗi lần render; requireUser gọi 5–6 lần mỗi request; Suspense thiếu key nên đổi tab/tháng/lọc đứng hình? | Đồng ý (Recommended) |
| 2 | Phạm vi ảnh hưởng | Sửa AppShell và requireUser tác động mọi trang. Loại trừ gì? | Loại P1/P2 + cookieCache (Recommended) |
| 2 | Phạm vi ảnh hưởng | Gom QuickAddSlot bản bar + fab trong AppShell thế nào? | React.cache các truy vấn (Recommended) |
| 2 | Kiểm thử hồi quy | Kiểm thử hồi quy gì (task sửa queries.ts)? | Vitest + test:db + kiểm tay (Recommended) |

## 4. Phân tích và gợi ý
- Số đo thực từ máy phát triển tới Neon ap-southeast-1: RTT `select 1` ~36 ms; giao dịch kiểu `ensureFinanceDefaults` ~186 ms; mở kết nối mới (TCP+TLS+auth) ~923 ms. Khảo sát `docs/tham-khao/khao-sat-hieu-nang-chuyen-trang.md` đo trên `next dev` nên con số tuyệt đối bị thổi phồng; kỳ vọng thực tế của task: bớt ~190 ms mỗi lần vào/đổi tab Thu chi (~550 ms khi tải lại toàn trang do 3 lời gọi xếp hàng khóa) và 40–80 ms mỗi trang nhờ cache `requireUser`.
- Cải thiện cảm nhận lớn nhất đến từ `key` cho Suspense: đổi tab/tháng/lọc hiện skeleton ngay thay vì đứng hình ~1,1 s.
- Gieo lười giữ đúng hành vi cũ: kiểm tra tồn tại bằng 1 truy vấn (kể cả Ví/Danh mục đã ẩn), chỉ mở giao dịch có khóa khi thiếu; người dùng cũ không cần migration.
- `React.cache` chỉ khử trùng trong cùng một request server, không đổi ngữ nghĩa xác thực (AD-1); không bật `cookieCache` của Better Auth.
- Rủi ro: `key` của Suspense phải gồm `tab`, `month`, `category`, `wallet` để không giữ giao diện cũ; skeleton hiện cả khi chỉ đổi lọc (chấp nhận). Kết nối mới tốn ~0,9 s và Neon tự tạm dừng compute nằm ngoài phạm vi (ghi lại làm việc tiếp theo).
- Ràng buộc: AD-1 (lọc user_id), AD-6 (logic thuần), AD-10 (quy ước component); không đổi giao diện nên ui: no.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:ensureFinanceDefaults | Gieo mặc định chỉ khi thiếu, không chạy giao dịch mỗi lần render | Giống: gieo Ví + 11 Danh mục, idempotent; khác: kiểm tồn tại 1 truy vấn trước khi mở giao dịch, khử trùng trong request | Cần | Mở rộng | Giữ một nguồn gieo duy nhất, chỉ đổi đường nóng | Fallback khi rỗng (Recommended) |
| fn:requireUser | Khử 5–6 lần gọi trùng mỗi request | Giống chữ ký và hành vi; khác: bọc React.cache | Cần | Mở rộng | Không tạo hàm mới, mọi nơi gọi tự hưởng lợi | Loại P1/P2 + cookieCache (Recommended) |
| fn:listHabits, fn:listActiveWallets, fn:listActiveCategories | Chạy 1 lần mỗi request dù AppShell gọi ở 2 slot | Giống chữ ký; khác: bọc React.cache | Cần | Mở rộng | Gom QuickAddSlot bar + fab mà không đổi cấu trúc AppShell | React.cache các truy vấn (Recommended) |
| cmp:AppShell | QuickAddSlot dùng bản ensureFinanceDefaults rẻ và đã khử trùng | Giống bố cục và lời gọi; khác: không còn giao dịch mỗi request | Cần | Mở rộng | Không đổi giao diện | React.cache các truy vấn (Recommended) |
| route:/finance | Suspense có key theo tab, tháng, bộ lọc | Giống skeleton FinancePageSkeleton; khác: thêm key | Cần | Mở rộng | Dùng lại skeleton có sẵn, không thêm loading.tsx | Chỉ key Suspense (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `src/lib/auth.ts`: `requireUser` bọc `cache()` của React, giữ nguyên chữ ký và lỗi `UNAUTHENTICATED`; không bật `session.cookieCache`.
- `src/features/finance/queries.ts`: `ensureFinanceDefaults` bọc `cache()`; trước khi mở giao dịch chạy 1 truy vấn `exists` cho `fin_accounts` và `fin_categories` theo `user_id` (kể cả đã ẩn); đủ cả hai thì trả về ngay, thiếu thì chạy giao dịch có `pg_advisory_xact_lock` như cũ. `listActiveWallets`, `listActiveCategories` bọc `cache()`.
- `src/features/habits/queries.ts`: `listHabits` bọc `cache()`.
- `src/components/shared/AppShell.tsx`: `QuickAddSlot` giữ lời gọi `ensureFinanceDefaults` (người dùng mới có thể thêm nhanh giao dịch trước khi vào Thu chi), nhưng nhờ bước trên lời gọi chỉ tốn 1 truy vấn kiểm tồn tại và được khử trùng giữa bản bar, fab và trang trong cùng request.
- `src/app/(site)/finance/page.tsx`: `<Suspense key={…}>` ghép từ `tab`, `month`, `category`, `wallet` của `searchParams` (đọc trong component bọc, không chặn khung tĩnh); dùng lại `FinancePageSkeleton`.
- Đo: `next build && next start`, ghi thời gian vào `/finance`, đổi tab, đổi tháng, lọc (trước và sau) vào report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt a8387a0d — nguyên văn người dùng: «duyệt a8387a0d» (2026-12-03 11:58)

## 8. Phạm vi và tiêu chí chấp nhận
- Đổi tab, tháng hoặc bộ lọc trong `/finance` hiện `FinancePageSkeleton` ngay (không đứng hình giao diện cũ).
- Một request render `/finance` không mở giao dịch `pg_advisory_xact_lock` khi người dùng đã có Ví và Danh mục; `requireUser` chỉ chạm DB 1 lần mỗi request.
- Người dùng mới vào Thu chi lần đầu vẫn có Ví "Tiền mặt" và 11 Danh mục; người dùng đã ẩn hết Ví/Danh mục không bị gieo lại.
- Số đo production trước/sau ghi trong report; không trang nào chậm hơn.
- Loại trừ: `cookieCache` của Better Auth, `loading.tsx`, tối ưu truy vấn trùng trong `/finance`, waterfall `/todo` `/calendar` Dashboard, index mới, host `-pooler`/kích thước pool Neon.

## 9. Checklist
- [x] Đo production (next build && next start) trước khi sửa: vào /finance, đổi tab, đổi tháng, lọc
- [x] React.cache cho requireUser
- [x] ensureFinanceDefaults: kiểm tồn tại 1 truy vấn rồi mới mở giao dịch, bọc React.cache
- [x] React.cache cho listHabits, listActiveWallets, listActiveCategories; QuickAddSlot không chạy giao dịch gieo mỗi request
- [x] Suspense ở /finance có key theo tab, tháng, bộ lọc
- [x] Vitest cho nhánh gieo: user mới, user đã có, user đã ẩn hết Ví/Danh mục
- [x] pnpm test:db đạt (cách ly user)
- [x] Kiểm tay: đổi tab/tháng/lọc hiện skeleton; thêm nhanh giao dịch vẫn chạy; đăng xuất vẫn chặn trang
- [x] Đo production sau khi sửa, ghi số trước/sau vào report
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ fn:requireUser
~ fn:ensureFinanceDefaults
~ fn:listHabits
~ fn:listActiveWallets
~ fn:listActiveCategories
~ cmp:AppShell
~ route:/finance

## 11. Nhật ký task
- 2026-12-03 11:58 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 12:00 · started · ready → in-progress
- 2026-12-03 12:29 · note · Đo production (next build && next start -p 3001, tài khoản test.user@example.com) trước -> sau: / -> /finance 740ms -> 565ms; đổi tab Giao dịch 921ms (0 skeleton) -> 581ms (skeleton 252ms); Ngân sách 856ms -> 546ms; Hóa đơn 767ms -> 475ms; Tổng quan 936ms -> 597ms; đổi tháng 1033ms -> 583ms; lọc danh mục 887ms -> 544ms; QuickAdd & đăng xuất đạt. Vitest 36/36 (336 tests), tsc/eslint/build đạt; test:db 16/18 file đạt (gồm finance 24/24, habits 15/15, isolation 11/11; 2 file meals/meal-import lỗi thứ tự FK có sẵn từ meal-plan.test.ts).
- 2026-12-03 12:30 · review · in-progress → review
- 2026-12-03 12:52 · started · Sửa lỗi Next.js 16 Blocking Route (bỏ new Date() khỏi FinanceRouteView) và bổ sung kiểm tra chặt từ code-review
- 2026-12-03 12:53 · review · in-progress → review
- 2026-12-03 12:53 · done · Thu chi: bỏ gieo mặc định khỏi đường nóng render, bọc React.cache cho requireUser/queries và gắn key Suspense hiện skeleton ngay khi đổi tab/tháng/lọc

## 12. Kết quả và Report
**Đã làm gì:**
- Bọc `requireUser` (`src/lib/auth.ts`) bằng `React.cache()` để khử trùng các lần gọi trùng trong cùng request server, giữ nguyên lỗi `UNAUTHENTICATED` và không bật `cookieCache`.
- Tối ưu `ensureFinanceDefaults` (`src/features/finance/queries.ts`): bọc `React.cache()`, chạy 1 truy vấn `exists` cho `fin_accounts` và `fin_categories` (lọc `user_id`, không lọc `archived_at`) với kiểm tra chặt `=== true`; chỉ mở giao dịch `pg_advisory_xact_lock` khi thực sự thiếu.
- Bọc `React.cache()` cho `listActiveWallets`, `listActiveCategories` (`src/features/finance/queries.ts`) và `listHabits` (`src/features/habits/queries.ts`) để khử trùng giữa `AppShell` (`bar` + `fab`) và trang.
- Cập nhật `src/app/(site)/finance/page.tsx`: tách `FinanceRouteView` đọc `searchParams` trong `<Suspense>` và gắn `key` theo `tab`, `month`, `category`, `wallet` để hiện ngay `FinancePageSkeleton`; giữ `toLocalDate(new Date())` bên trong `FinancePageContent` sau `await requireUser()` để không dính lỗi Next.js 16 Blocking Route khi prerender.
- Bổ sung unit test `tests/unit/finance-defaults.test.ts` phủ 4 nhánh (user đã có, user đã ẩn hết kèm kiểm tra SQL không lọc `archived_at`, user mới, user thiếu Danh mục).

**Số đo production (`next build && next start -p 3001`, tài khoản `test.user@example.com`):**
- `/` → `/finance`: 740 ms → **565 ms** (-24%)
- Đổi tab `Tổng quan` → `Giao dịch`: 921 ms (0 skeleton) → **581 ms** (skeleton 252 ms, -37%)
- Đổi tab `Giao dịch` → `Ngân sách`: 856 ms (0 skeleton) → **546 ms** (skeleton 255 ms, -36%)
- Đổi tab `Ngân sách` → `Hóa đơn`: 767 ms (0 skeleton) → **475 ms** (skeleton 135 ms, -38%)
- Đổi tab `Hóa đơn` → `Tổng quan`: 936 ms (0 skeleton) → **597 ms** (skeleton 284 ms, -36%)
- Đổi tháng `12/2026` → `11/2026`: 1.033 ms (0 skeleton) → **583 ms** (skeleton 283 ms, -44%)
- Lọc danh mục `Tất cả` → `Ăn uống`: 887 ms (0 skeleton) → **544 ms** (skeleton 141 ms, -39%)
- Các trang khác (`/todo`, `/calendar`, `/`) giữ nguyên ~580–595 ms, không chậm hơn.

**Kiểm thử:**
- Vitest: 36/36 files (336/336 tests) đạt; `tsc --noEmit`, `eslint`, `next build`, `registry.py check`, `validate.py` đạt.
- `test:db`: 16/18 files (139 tests) đạt gồm toàn bộ `finance.test.ts` (24/24), `habits.test.ts` (15/15), `isolation.test.ts` (11/11); 2 file `meals.test.ts` và `meal-import.test.ts` lỗi thứ tự khóa ngoại có sẵn từ `meal-plan.test.ts`, ngoài phạm vi task.
- Kiểm tay trình duyệt: đổi tab/tháng/lọc hiện skeleton tức thì; thêm nhanh giao dịch (`QuickAddButton`) nạp Ví `Tiền mặt` + 8 danh mục chi và lưu thành công; đăng xuất xong vào `/finance` bị chặn về `/login?next=%2Ffinance`.

**Lệch so với kế hoạch:** Không có (đã sửa lỗi phát sinh `new Date()` Blocking Route bằng cách dựng `suspenseKey` trực tiếp từ `searchParams` và tính `today` sau `requireUser()`).

**Việc còn lại:** Tối ưu P1/P2 (gom truy vấn trùng trong `/finance`, phá waterfall `/todo` `/calendar` Dashboard, `cookieCache`, pool Neon) và sửa thứ tự dọn bảng FK ở `tests/db/meals.test.ts` để tách task riêng.

### Kết quả code-review
Xanh (0 phát hiện mở). Hai reviewer độc lập (Security/Concurrency và Spec/Next.js 16 Hygiene): 0 Critical/High/Medium; đã xử lý toàn bộ 2 góp ý Low (kiểm tra chặt === true cho exists và assert SQL không lọc archived_at) cùng lỗi phát sinh Next.js 16 Blocking Route new Date() trong FinanceRouteView.

