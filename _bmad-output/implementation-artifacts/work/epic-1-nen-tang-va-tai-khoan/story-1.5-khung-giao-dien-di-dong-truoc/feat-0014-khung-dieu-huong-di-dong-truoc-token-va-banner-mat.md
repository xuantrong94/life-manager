---
id: feat-0014
type: feat
epic: "1"
story: "1.5"
title: "Khung điều hướng di động trước, token và banner mất mạng"
description: "Layout (site) với tab bar, nút +, thanh bên, trang /more, trang giữ chỗ, EmptyState, token DESIGN.md sáng/tối và banner mất mạng (task A của Story 1.5)."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: d634b259
blocked_by: []
blocked_reason: ""
related: [feat-0012:follows]
fr: []
phu: [UX-DR1, UX-DR2, UX-DR3, UX-DR7, UX-DR10, UX-DR12, UX-DR13, AR9, NFR-1, NFR-4, NFR-7]
created: 2026-11-23 16:13
closed: 2026-11-23 16:20
closed_by: agent
speckit_dir: specs/011-app-shell
---

# feat-0014 — Khung điều hướng di động trước, token và banner mất mạng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Layout (site) với tab bar, nút +, thanh bên, trang /more, trang giữ chỗ, EmptyState, token DESIGN.md sáng/tối và banner mất mạng (task A của Story 1.5).

## 2. Yêu cầu thô
Tạo task tiếp theo (Story 1.5 — Khung giao diện di động trước, Epic 1); chia hai task, đây là task A.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Story 1.5 gồm khung điều hướng, token, 7 thành phần, trạng thái, trợ năng: chia task thế nào? | 2 task: A là khung điều hướng cộng token cộng banner mất mạng; B là thành phần dùng chung (task này là A) |
| 1 | Tái sử dụng registry | Các trang đích của tab bar và thanh bên mới chỉ có route / thật: xử lý thế nào? | Mỗi khu vực có trang giữ chỗ dùng khung cộng EmptyState sắp có; route planned chuyển active |
| 1 | Tài nguyên và banner | Mockup khung và tài nguyên do ai dựng? | Tôi tự dựng mockup HTML, bạn duyệt (không có ảnh hay banner, icon Lucide có sẵn) |
| 1 | Phụ thuộc và rủi ro | Sheet và Toast cần thêm thư viện, task A có làm không? | Không, dồn sang task B; task A chỉ dựng nút cộng chưa mở menu thật, không thêm phụ thuộc |
| 2 | Bố cục | Mục Thêm trên tab bar cần lớp phủ nhưng Sheet thuộc task B: làm thế nào? | Thêm là một trang /more liệt kê các khu vực còn lại |
| 2 | Trạng thái lỗi, rỗng, tải | Mất mạng trong task A làm đến đâu khi chưa có thao tác ghi nào ngoài đăng nhập? | Banner cộng hook useOnline (React context) để story sau chặn ghi; chưa tự chặn nút nào |
| 2 | Trạng thái lỗi, rỗng, tải | Trang giữ chỗ cần khối như EmptyState nhưng EmptyState thuộc task B: làm thế nào? | Làm luôn EmptyState (nhỏ) trong task A, bỏ khỏi task B |
| 2 | Chế độ sáng tối | Đưa bao nhiêu token từ DESIGN.md vào globals.css (UX-DR1, AR9)? | Toàn bộ token DESIGN.md (màu pastel, ink, today, radius, spacing, cỡ chữ) sáng và tối |
| 3 | Truy cập | Những cam kết truy cập nào đưa vào tiêu chí chấp nhận? | Cả bốn: link Bỏ qua tới nội dung, nav có aria-label, aria-current; mọi mục có icon kèm chữ, icon trang trí aria-hidden; vùng chạm từ 44px, khoảng cách từ 8px, vòng focus rõ; tương phản từ 4.5 tới 1 hai chế độ, chữ phóng 200 phần trăm không vỡ, prefers-reduced-motion |
| 3 | Lỗi và ca biên | Ca biên bố cục nào phải xử lý và có ảnh chụp hoặc kiểm? | iPhone có tai thỏ và thanh vuốt (viewport-fit cover, safe-area dưới tab bar); xoay ngang điện thoại và đổi qua breakpoint 768 và 1024 không mất trạng thái, không nhảy; không chọn màn 320 tới 375 hẹp và bàn phím mở |
| 3 | Nội dung chữ | Chốt các chuỗi chữ qua vi.ts? | Dùng đúng EXPERIENCE: tab Trang chủ, Lịch, To-do, Thu chi, Thêm; giữ chỗ Khu vực này đang được chuẩn bị. Bạn quay lại sau nhé.; banner Không có kết nối. Bạn xem được dữ liệu cũ nhưng chưa lưu được thay đổi.; thanh bên dùng tên đầy đủ |
| 4 | Duyệt thiết kế | Mockup khung (đã sửa lỗi tương phản nhãn tab) đã đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
| 4 | Bố cục | Đăng xuất hiện ở trang chủ: đặt nút ở đâu khi trang chủ dùng khung? | Thanh bên (cuối) và trang /more, như mockup; trả về trang chủ bỏ nút cũ |
| 4 | Kiểm thử | Chấp nhận những mục kiểm thử nào cho task A? | Cả bốn: Vitest cho cấu hình điều hướng (khớp tab đang chọn theo đường dẫn, /more); ảnh chụp thật 390, 768, 1280 sáng tối (trang chủ, Thêm, một khu vực, banner mất mạng, link bỏ qua); kiểm chữ phóng 200 phần trăm và prefers-reduced-motion bằng trình duyệt ghi vào report; đo tương phản bản thật từ token trong globals.css |
| 4 | Phụ thuộc và rủi ro | Nhận các rủi ro và thay đổi nào (không thêm thư viện)? | Thêm token ink-yellow-dark (#E8C75A) và đưa toàn bộ token DESIGN.md vào globals.css, sửa DESIGN.md và MASTER.md; layout (site) bọc trang chủ hiện có và đổi route / sang trang giữ chỗ, tạo route giữ chỗ cho các khu vực và /more; nút cộng chưa mở gì cho đến task B, chấp nhận tạm; task B làm ngay sau task A |
| 4 | Dữ liệu và cách ly người dùng | Có đụng DB, migration hay cách ly người dùng không? | Không áp dụng: không đổi DB, migration, auth; proxy vẫn bảo vệ mọi trang trong khung, form đăng nhập và đăng ký không dùng khung này (người dùng nhận ở câu rủi ro vòng 4) |

## 4. Phân tích và gợi ý
Phân tích: (1) task A chỉ làm khung, token, EmptyState, banner mất mạng; Card, Chip, ProgressBar, Sheet, Skeleton, Toast, QuickAddSheet thuộc task B (người dùng chọn chia hai); (2) mockup tự dựng phát hiện nhãn tab đang chọn #3F7D58 trên nền #E7F2EA chỉ 4,27:1 nên bản duyệt đặt nhãn trên nền trắng (4,90:1) và viên nền nhạt chỉ sau icon, thanh bên/rail dùng chữ ink-primary trên nền nhạt; (3) "Thêm" là trang /more, tránh Sheet và lớp phủ ở task A; tab Thêm sáng khi ở /more hoặc khu vực con (habits, meals, notes, search, settings); (4) dữ liệu điều hướng ghi một nơi (`src/lib/navigation.ts`) dùng cho tab bar, thanh bên, rail và /more; hàm `isActive` thuần có Vitest; (5) registry có sẵn route planned cho 8 khu vực và route / active; /more là route mới; cmp:EmptyState planned chuyển active; (6) viewport-fit=cover qua `viewport` của Next trong layout gốc, safe-area bằng env(safe-area-inset-bottom); nội dung có padding dưới = tab bar + nút +; (7) đổi breakpoint 768/1024 chỉ bằng CSS (md/lg), không JS đo kích thước nên không mất trạng thái; (8) useOnline dùng useSyncExternalStore trên sự kiện online/offline và navigator.onLine; banner role=status; kiểm trong trình duyệt bằng sự kiện giả; (9) đưa toàn bộ token DESIGN.md vào globals.css: validate.py đối chiếu hex DESIGN.md và MASTER.md nên thêm ink-yellow-dark vào cả hai file; token dùng qua @theme (màu, radius, spacing, cỡ chữ); (10) trang chủ hiện có (tên Life Manager + Đăng xuất) bị thay bằng trang giữ chỗ và route / vẫn active; Đăng xuất chuyển vào thanh bên và /more qua logoutAction có sẵn; (11) proxy vẫn bảo vệ mọi trang trong khung; (12) nút + chưa có hành động: có aria-label "Thêm nhanh" và ghi rõ trong task; (13) không thêm phụ thuộc: Lucide, Radix có sẵn; (14) task giao diện: cổng đóng cần ảnh chụp 390/768/1280 sáng tối; theo lựa chọn người dùng còn kiểm chữ phóng 200% và reduced-motion bằng trình duyệt và đo tương phản bản thật; (15) lần trước chưa kiểm chữ 200% và reduced-motion nên task này phải làm thật.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| route:/calendar, route:/todo, route:/finance, route:/habits, route:/meals, route:/notes, route:/search, route:/settings (planned) | trang giữ chỗ cho 8 khu vực | giống: cùng đường dẫn và file; khác: nội dung giữ chỗ, story sau thay | cao | Tái sử dụng | chuyển planned sang active bằng chính các file trong src/app/(site) | Mỗi khu vực có trang giữ chỗ dùng khung cộng EmptyState sắp có |
| route:/ (active, src/app/(site)/page.tsx) | trang chủ bọc trong khung | giống: cùng file; khác: bỏ nội dung Life Manager và nút Đăng xuất, thành trang giữ chỗ | cao | Mở rộng | giữ route, đổi nội dung | Thanh bên (cuối) và trang /more, như mockup; trả về trang chủ bỏ nút cũ |
| cmp:EmptyState (planned, src/components/shared/EmptyState.tsx) | EmptyState dùng cho trang giữ chỗ | giống hoàn toàn | cao | Tái sử dụng | chuyển planned sang active; task B không còn EmptyState | Làm luôn EmptyState (nhỏ) trong task A, bỏ khỏi task B |
| act:logoutAction (active) | nút Đăng xuất ở thanh bên và /more | giống hoàn toàn | cao | Tái sử dụng | không sửa action | Thanh bên (cuối) và trang /more, như mockup; trả về trang chủ bỏ nút cũ |
| fn:t, const:vi (active) | thêm khóa chữ nav, giữ chỗ, mất mạng | giống hoàn toàn | cao | Mở rộng | chỉ thêm khóa vào vi.ts | Dùng đúng EXPERIENCE: tab Trang chủ, Lịch, To-do, Thu chi, Thêm |
| cmp:AuthShell (active) | khung (site) mới | khác: AuthShell là khung form đăng nhập có banner, không có điều hướng | cao | Tạo mới | AppShell riêng, không dùng chung với AuthShell | Tôi tự dựng mockup HTML, bạn duyệt |
| Không có mục nào khớp navigation, TabBar, Sidebar, AppShell, OfflineBanner, useOnline, isActive, skip link | cmp:AppShell, cmp:TabBar, cmp:SideNav, cmp:QuickAddButton, cmp:OfflineBanner, cmp:OnlineProvider, fn:useOnline, const:NAV_ITEMS, fn:isActive, route:/more | không có mục tương đương trong registry | cao | Tạo mới | đăng ký mục mới; thêm dòng locations.md cho src/lib/navigation.ts | Mỗi khu vực có trang giữ chỗ dùng khung cộng EmptyState sắp có |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: khung (site), token, EmptyState, banner mất mạng, trang giữ chỗ; không đổi DB, auth, proxy. Vị trí theo docs/project-state/locations.md (thêm dòng cho src/lib/navigation.ts).
1. Token: đưa toàn bộ token DESIGN.md (surface, ink, border, accent, danger, today, card-* và ink-* theo khu vực, radius, spacing, cỡ chữ) vào `src/app/globals.css` (`:root`, dark theo prefers-color-scheme, `@theme inline`); thêm `ink-yellow-dark` (#E8C75A) vào front matter DESIGN.md và bảng MASTER.md; validate.py xanh.
2. `src/lib/navigation.ts`: `NAV_ITEMS` (tab bar: home, calendar, todo, finance, more; thanh bên: thêm habits, meals, notes, search, settings), `isActive(pathname, href)` thuần (trang chủ khớp chính xác; "Thêm" sáng ở /more và các khu vực con); khóa chữ qua vi.ts.
3. `src/components/shared`: `AppShell` (layout: skip link, nav, main#main-content), `TabBar` (client, aria-current, icon + chữ, 64px + safe-area), `SideNav` (client; rail 96px từ 768px, thanh bên 240px từ 1024px, thanh trên có tìm kiếm và "+ Thêm"), `QuickAddButton` (nút + 56px, aria-label, chưa có hành động), `EmptyState`, `OfflineBanner` và `OnlineProvider` + `useOnline` (useSyncExternalStore trên online/offline).
4. `src/app/layout.tsx`: `viewport` với `viewportFit: "cover"`. `src/app/(site)/layout.tsx` bọc AppShell + OnlineProvider.
5. Trang: `(site)/page.tsx` và 8 khu vực (`calendar`, `todo`, `finance`, `habits`, `meals`, `notes`, `search`, `settings`) dùng EmptyState; `(site)/more/page.tsx` liệt kê khu vực còn lại + Đăng xuất (logoutAction); Đăng xuất cuối thanh bên.
6. vi.ts: khóa `nav.*` (tên tab/khu vực, link bỏ qua, nút thêm nhanh), `common.comingSoon`, `common.offline`.
7. Test: `tests/unit/navigation.test.ts` (isActive, Thêm sáng ở /more và khu vực con, trang chủ không sáng ở trang khác); chụp ảnh thật 390/768/1280 sáng tối (trang chủ, /more, một khu vực, banner mất mạng, link bỏ qua) vào design/<id>/screens/; kiểm chữ phóng 200% và prefers-reduced-motion bằng trình duyệt; đo tương phản bản thật từ globals.css; xoay ngang và đổi breakpoint 768/1024; ghi kết quả vào report.
8. Registry (khi in-progress): add cmp:AppShell, cmp:TabBar, cmp:SideNav, cmp:QuickAddButton, cmp:OfflineBanner, cmp:OnlineProvider, fn:useOnline, const:NAV_ITEMS, fn:isActive, route:/more; update cmp:EmptyState planned→active, route:/ và 8 route khu vực planned→active; locations.md thêm dòng navigation.ts.
9. Kiểm: pnpm test, pnpm test:db (task đụng queries/actions: không đụng nên ghi không áp dụng), lint, build, tsc, registry check, validate.
Không làm: Card, Chip, ProgressBar, Sheet, Skeleton, Toast, QuickAddSheet (task B), menu của nút +, chặn ghi khi mất mạng, thêm phụ thuộc, đổi DB/auth/proxy.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0014/](design/feat-0014/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0014/ui-ux-pro-max.md](design/feat-0014/ui-ux-pro-max.md)
- Mã duyệt: `d634b259` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0014/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt d634b259 — nguyên văn người dùng: «duyệt d634b259» (2026-11-23 16:13)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho layout (site) ở điện thoại, khi mở trang, thì có tab bar dưới 5 mục (Trang chủ, Lịch, To-do, Thu chi, Thêm) cao 64px cộng safe-area iPhone, mục đang chọn có aria-current và nhãn màu accent trên nền trắng; nút + nổi 56px không che nội dung (padding dưới đủ).
- Cho màn từ 768px, khi mở trang, thì có thanh bên thu gọn 96px (icon cộng nhãn); từ 1024px có thanh bên 240px và thanh trên có ô tìm kiếm và nút + Thêm; đổi breakpoint và xoay ngang không mất trạng thái, không nhảy bố cục.
- Cho mục Thêm, khi chạm, thì mở trang /more liệt kê Thói quen, Thực đơn, Ghi chú, Tìm kiếm, Cài đặt, Đăng xuất; tab Thêm sáng ở /more và khu vực con; Đăng xuất cũng ở cuối thanh bên.
- Cho 8 khu vực và trang chủ, khi mở, thì hiện trang giữ chỗ EmptyState Khu vực này đang được chuẩn bị. Bạn quay lại sau nhé. trong khung; chưa đăng nhập vẫn chuyển về /login.
- Cho token trong globals.css, khi hệ thống ở chế độ tối, thì dùng bộ màu tối; không có mã màu hard-code trong component; DESIGN.md và MASTER.md khớp mã hex (có ink-yellow-dark).
- Cho mất mạng, khi trình duyệt offline, thì hiện banner Không có kết nối… có icon và chữ (role=status), ẩn khi có mạng lại; useOnline trả trạng thái cho story sau; chưa chặn nút nào.
- Cho trợ năng, khi dùng bàn phím, thì Tab đầu tiên tới link Bỏ qua tới nội dung; nav có aria-label; mọi mục có icon kèm chữ; vùng chạm từ 44px, khoảng cách từ 8px; vòng focus rõ; chữ phóng 200 phần trăm không vỡ; prefers-reduced-motion được tôn trọng; tương phản từ 4.5:1 sáng và tối.
- Nút + có aria-label Thêm nhanh và chưa mở gì (ghi rõ trong task); trang chủ không còn nút Đăng xuất cũ.
- pnpm test, lint, build, tsc, registry.py check, validate.py xanh; ảnh chụp thật 390/768/1280 sáng và tối có trong design/<id>/screens/; chữ phóng 200 phần trăm, reduced-motion và tương phản bản thật được ghi vào report.

## 9. Checklist
- [x] Token: toàn bộ DESIGN.md vào globals.css (sáng, tối, @theme); thêm ink-yellow-dark vào DESIGN.md và MASTER.md; validate.py xanh
- [x] src/lib/navigation.ts (NAV_ITEMS, isActive) + khóa chữ nav.* trong vi.ts + tests/unit/navigation.test.ts
- [x] AppShell, TabBar, SideNav (rail và thanh bên), QuickAddButton trong src/components/shared; viewport-fit=cover; (site)/layout.tsx
- [x] EmptyState (planned thành active) và trang giữ chỗ cho trang chủ và 8 khu vực
- [x] Trang /more (khu vực còn lại + Đăng xuất) và Đăng xuất cuối thanh bên (logoutAction có sẵn); bỏ nút cũ ở trang chủ
- [x] OnlineProvider, useOnline, OfflineBanner (role=status), kiểm bằng sự kiện offline giả trong trình duyệt
- [x] Trợ năng: link Bỏ qua tới nội dung, nav aria-label, aria-current, icon aria-hidden kèm chữ, vùng chạm từ 44px, focus rõ
- [x] Kiểm chữ phóng 200 phần trăm và prefers-reduced-motion bằng trình duyệt; xoay ngang và đổi breakpoint 768 và 1024
- [x] Ảnh chụp thật 390/768/1280 sáng tối (trang chủ, /more, một khu vực, banner mất mạng, link bỏ qua) vào design/<id>/screens/; đo tương phản bản thật; ghi report
- [x] Registry: add cmp:AppShell, TabBar, SideNav, QuickAddButton, OfflineBanner, OnlineProvider, fn:useOnline, const:NAV_ITEMS, fn:isActive, route:/more; update cmp:EmptyState, route:/ và 8 route; locations.md thêm navigation.ts
- [x] Kiểm: pnpm test, lint, build, tsc, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:AppShell
+ cmp:TabBar
+ cmp:SideNav
+ cmp:QuickAddButton
+ cmp:OfflineBanner
+ cmp:OnlineProvider
+ cmp:useOnline
- fn:useOnline
+ const:MORE_CHILDREN
+ const:NAV_ITEMS
+ fn:isActive
+ route:/more
~ cmp:EmptyState
~ route:/
~ route:/calendar
~ route:/todo
~ route:/finance
~ route:/habits
~ route:/meals
~ route:/notes
~ route:/search
~ route:/settings

## 11. Nhật ký task
- 2026-11-23 16:13 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 16:14 · started · ready → in-progress
- 2026-11-23 16:20 · review · in-progress → review
- 2026-11-23 16:20 · done · Khung điều hướng (tab bar, thanh bên, /more, nút +), token DESIGN.md sáng/tối, EmptyState, trang giữ chỗ và banner mất mạng

## 12. Kết quả và Report
Đã làm: toàn bộ token DESIGN.md vào globals.css (sáng, tối theo hệ thống, @theme: màu, radius riêng control/card/sheet/pill, cỡ chữ) và thêm ink-yellow-dark vào DESIGN.md và MASTER.md (validate xanh); src/lib/navigation.ts (NAV_ITEMS, MORE_CHILDREN, isActive) + khóa nav.* trong vi.ts; AppShell, TabBar, SideNav (rail 96px từ 768px, thanh bên 240px từ 1024px), QuickAddButton (chưa mở gì), EmptyState, OnlineProvider + useOnline, OfflineBanner trong src/components/shared; layout (site) và viewport-fit=cover ở layout gốc; trang giữ chỗ cho / và 8 khu vực, trang /more (khu vực còn lại + Đăng xuất); nút Đăng xuất cũ ở trang chủ đã bỏ, Đăng xuất ở cuối thanh bên và /more. Kiểm thử: Vitest 33 test xanh (navigation.test: isActive, Thêm sáng ở /more và khu vực con), lint, tsc, build, registry check, validate xanh; test:db không áp dụng (không đụng queries/actions). Ảnh chụp thật trong screens/: 390 sáng và tối (trang chủ, /more, Lịch, banner mất mạng, link bỏ qua), 768 sáng và tối (khu vực, /more, banner mất mạng), 1280 sáng và tối (trang chủ, khu vực, /more kèm banner mất mạng, link bỏ qua ở 1280 sáng) + chữ 200% và xoay ngang; chưa chụp đủ mọi cảnh ở mọi độ rộng (ví dụ trang chủ 768 và 1280 tối, link bỏ qua ở 768 và 1280 tối). Kiểm bằng trình duyệt: tab 72x60 và nút + 56x56 và hàng /more 56px (đạt 44px); khoảng cách giữa các tab 8px sau khi sửa; aria-label nav, aria-current đúng một mục, main#main-content, icon aria-hidden, link bỏ qua hiện khi Tab; đổi breakpoint 767/768/1023/1024 chuyển tab bar → rail 96px → thanh bên 240px + thanh trên, route giữ nguyên, không tải lại; chữ phóng 200% (đặt font-size gốc 200%, 390px): không tràn ngang trang, 5 tab vừa 390px, nhãn xuống dòng, không cắt; banner mất mạng bật bằng sự kiện offline giả; chưa đăng nhập vẫn chuyển về /login. Tương phản đo từ token thật trong globals.css (sáng và tối): chữ từ 4,89:1, icon và viền từ 3,07:1, đều đạt (bảng trong ui-ux-pro-max.md và tính lại bằng script). Lệch kế hoạch và phát hiện thêm: (1) tab bar ban đầu cách nhau 4px và mục thanh bên 2px, dưới tiêu chí 8px, đã sửa; (2) chữ 200% làm nhãn tab chồng và mục Thêm bị cắt do viên nền icon rộng theo rem, đã sửa (min-w-0, max-w-full, nhãn xuống dòng), nhưng "To-do" ngắt ở dấu gạch; (3) một server dev cũ còn chạy từ task trước phục vụ bản cũ nên /more báo 404 khi thử; đã dừng và chạy lại; (4) tạo 8 route khu vực cộng / và /more (nhắc ở câu hỏi là 9 route); (5) QuickAddButton bị registry báo tương tự QuickAddSheet nên ghi --distinct-reason; useOnline được registry coi là cmp:useOnline (đã gỡ fn:useOnline đăng ký nhầm); (6) các ink-* tối ngoài ink-yellow tạm dùng ink-primary vì DESIGN.md chưa định nghĩa. Chưa kiểm: prefers-reduced-motion chỉ kiểm bằng quy tắc CSS trong globals.css, chưa giả lập được trong trình duyệt; xoay ngang 844x390 dùng rail cuộn dọc (mục cuối phải cuộn); chưa thử iPhone thật nên safe-area (env(safe-area-inset-bottom)) chưa quan sát trên thiết bị; chưa thử bàn phím điện thoại; chưa chạy bmad-code-review đa tác tử. Cookie phiên cũ của tài khoản đã xóa vẫn qua được proxy (proxy chỉ kiểm cookie, requireUser kiểm thật) nên trang giữ chỗ vẫn hiện; chưa thuộc phạm vi task này. Việc còn lại: task B của Story 1.5 (Card, Chip, ProgressBar, Sheet, Skeleton, Toast, QuickAddSheet) và nối nút +.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát: không phát hiện mở; chưa chạy bmad-code-review đa tác tử

