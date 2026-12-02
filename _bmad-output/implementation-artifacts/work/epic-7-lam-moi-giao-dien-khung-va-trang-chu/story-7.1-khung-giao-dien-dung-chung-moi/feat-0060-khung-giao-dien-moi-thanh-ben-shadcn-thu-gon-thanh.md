---
id: feat-0060
type: feat
epic: "7"
story: "7.1"
title: "Khung giao diện mới: thanh bên shadcn thu gọn, thanh trên, thanh đầu và ngăn kéo điện thoại"
description: "Khung dùng chung mới: thanh bên thu gọn có Tiện ích, Sáng/Tối, tài khoản; thanh trên desktop; thanh đầu, ngăn kéo trên điện thoại; dùng shadcn sidebar."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 0f2e5ce2
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR10, UX-DR2, UX-DR12]
created: 2026-12-02 20:45
closed: 2026-12-02 21:31
closed_by: agent
speckit_dir: specs/058-ui-app-shell
---

# feat-0060 — Khung giao diện mới: thanh bên shadcn thu gọn, thanh trên, thanh đầu và ngăn kéo điện thoại

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Khung dùng chung mới: thanh bên thu gọn có Tiện ích, Sáng/Tối, tài khoản; thanh trên desktop; thanh đầu, ngăn kéo trên điện thoại; dùng shadcn sidebar.

## 2. Yêu cầu thô
"tạo epic mới sửa/update giao diện, đầu tiên khảo sát các component chưa sử dụng shadcn"

"không quan tâm đến link nữa, tôi đã cung cấp mockup và 057-shadcn-survey, hãy áp dụng
* sử dụng màu của dự án, màu hiện tại của mockup là để tham khảo
* sử dụng component của shadcn
* đọc docs/tham-khao/dashboard... để làm animation (cho phép cài đặt framer-motion)
hỏi lại tôi cho đến khi hiểu rõ"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Mockup đổi cả khung dùng chung, ảnh hưởng mọi trang. Epic 7 mới gồm những gì? | Khung + trang chủ (Recommended) |
| 4 | Phạm vi và loại trừ | Epic 7 gồm 5 story 7.1–7.5; lập task thế nào? | Thêm 5 story, task 7.1 trước (Recommended) |
| 4 | Kiểm thử | Mức kiểm thử cho các task Epic 7? | Vitest + test:db + ảnh (Recommended) |
| 5 | Tái sử dụng registry | Đã có SideNav, TabBar, AppShell, QuickAddButton, UserBadge, NAV_ITEMS, updateThemeAction. Dựng khung mới thế nào? | shadcn sidebar, mở rộng cũ (Recommended) |
| 3 | Bố cục | Khung trên điện thoại có thanh đầu mới và nút "Thêm nhanh" dạng viên? | Thanh đầu, giữ nút tròn |
| 3 | Bố cục | Thanh bên desktop thêm những phần nào? | Nút thu gọn 240↔72px, Nút Sáng / Tối, Nhóm Tiện ích, Thẻ tài khoản có email |
| 5 | Bố cục | Tablet 768–1023px dùng khung nào? | Thanh bên gọn 72px (Recommended) |
| 5 | Bố cục | Avatar điện thoại mở ngăn kéo; tab "Thêm" ở đáy thì sao? | Giữ trang /more (Recommended) |
| 5 | Chế độ sáng tối | Nút Sáng/Tối trên khung hoạt động sao? | Bật/tắt Sáng ↔ Tối (Recommended) |
| 6 | Dữ liệu và cách ly người dùng | Thu gọn lưu cookie trên thiết bị; tên, email chỉ của người đang đăng nhập; Thư viện sách mở thói quen Đọc sách đầu tiên, chưa có thì /habits. Đồng ý? | Đồng ý (Recommended) |
| 6 | Lỗi và ca biên | Chưa có thói quen Đọc sách; đang tải tài khoản; lưu giao diện lỗi hoặc mất mạng. Quy tắc như trên? | Đồng ý (Recommended) |
| 6 | Trạng thái lỗi, rỗng, tải | Đang tải tài khoản hiện khung chờ; lưu giao diện lỗi hoặc mất mạng thì hoàn lại và báo toast. Đồng ý? | Đồng ý (Recommended) |
| 6 | Truy cập | Vùng chạm ≥ 44px; thanh thu gọn có nhãn trợ năng và tooltip; Esc đóng ngăn kéo, trả tiêu điểm; giữ link bỏ qua, banner mất mạng, forced-colors. Đồng ý? | Đồng ý (Recommended) |
| 6 | Nội dung chữ | Chữ trong vi.ts; ngày desktop "Thứ Tư, 02/12/2026", điện thoại "Thứ 4, 02/12/2026". Đồng ý? | Đồng ý (Recommended) |
| 2 | Tài nguyên và banner | Ảnh banner lời chào lấy từ đâu? | Ảnh theo buổi (banner thuộc task 7.2; khung 7.1 không thêm ảnh) |
| 6 | Phụ thuộc và rủi ro | Cài shadcn sidebar (sheet, tooltip, separator, skeleton; token --sidebar-* trỏ token dự án); ảnh hưởng mọi trang; cập nhật DESIGN.md, EXPERIENCE.md; framer-motion để 7.5. Chấp nhận? | Chấp nhận (Recommended) |
| 6 | Duyệt thiết kế | Mockup khung dùng chung (mockup.html và 5 ảnh) ổn chưa? | Ưng, giữ nguyên |

## 4. Phân tích và gợi ý
- Khung mới thay đổi mọi trang trong `(site)`: kiểm lại header dính, lề dưới và nút "+" ở từng khu vực.
- `cacheComponents` đang bật: đọc cookie thu gọn ở máy chủ trong layout có thể chặn prerender. Đọc trong `Suspense` hoặc đặt thuộc tính trên `<html>` bằng script sớm như `ThemeScript` để không nhấp nháy độ rộng.
- Tên, email lấy từ `requireUser()` (AD-1); không có truy vấn nhận id từ client.
- shadcn CLI từng lỗi khi thêm component (gói `cn`): nếu lặp lại, tải JSON registry `new-york-v4`, đổi import sang `@/lib/cn`; dùng `/opt/homebrew/bin/pnpm`.
- `components/ui/skeleton` của shadcn trùng vai trò với `shared/Skeleton`: chỉ để `ui/sidebar` dùng nội bộ; mã dự án tiếp tục dùng `shared/Skeleton`.
- Thanh bên tablet đổi từ 96px (biểu tượng + chữ) sang 72px (chỉ biểu tượng, có tooltip và nhãn trợ năng).
- Mục Tiện ích không tô active (isActive so theo pathname); "Thu chi" hoặc "Thói quen" vẫn sáng.
- Loại trừ: nội dung trang chủ (7.2–7.4), animation framer-motion (7.5), chuyển form cũ sang shadcn.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:SideNav | Thanh bên thu gọn, Tiện ích, Sáng/Tối, tài khoản | Giống: thanh bên; khác: thu gọn được, thêm khối | Cần | Mở rộng | Giữ tên, dựng trên shadcn sidebar | shadcn sidebar, mở rộng cũ (Recommended) |
| cmp:AppShell | Thanh trên mới, thanh đầu điện thoại | Giống: khung trang | Cần | Mở rộng | Vẫn là khung duy nhất | shadcn sidebar, mở rộng cũ (Recommended) |
| const:NAV_ITEMS | Thêm nhóm Tiện ích | Giống: dữ liệu điều hướng một nơi | Cần | Mở rộng | Thêm nhóm, không tạo danh sách thứ hai | shadcn sidebar, mở rộng cũ (Recommended) |
| cmp:UserBadge | Thẻ tài khoản có email | Giống: avatar chữ cái và tên | Cần | Mở rộng | Thêm email tùy chọn | Nút thu gọn 240↔72px, Nút Sáng / Tối, Nhóm Tiện ích, Thẻ tài khoản có email |
| cmp:QuickAddButton, cmp:TabBar | Nút "Thêm nhanh", tab bar, nút tròn | Giống hoàn toàn về chức năng | Cần | Tái sử dụng | Chỉnh nhãn và vị trí nếu cần | Thanh đầu, giữ nút tròn |
| act:updateThemeAction, const:THEME_COOKIE, cmp:ThemeScript | Nút Sáng/Tối trên khung | Giống: lưu giao diện | Cần | Tái sử dụng | Không tạo action mới | Bật/tắt Sáng ↔ Tối (Recommended) |
| cmp:ThemePicker | Áp giao diện lên DOM và cookie | Giống: hàm applyDomTheme đang nằm riêng trong ThemePicker | Cần | Mở rộng | Tách applyDomTheme ra dùng chung | Bật/tắt Sáng ↔ Tối (Recommended) |
| fn:formatLongDate | Ngày dạng "Thứ Tư, 02/12/2026" và "Thứ 4, 02/12/2026" | Giống: định dạng ngày tiếng Việt; khác: dạng số | Cần | Tạo mới | Hai dạng mới trong lib/dates, giữ hàm cũ | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Cài shadcn `sidebar` (kèm `sheet`, `tooltip`, `separator`, `skeleton`, hook mobile) vào `src/components/ui/`; hook mobile đặt cạnh trong `src/components/ui/use-mobile.ts`, không tạo `src/hooks/`. Biến `--sidebar-*` trong `globals.css` trỏ về token dự án (AD-7).
- `cmp:SideNav` (`src/components/shared/SideNav.tsx`): ≥ 1024px 240px thu gọn 72px; 768–1023px cố định 72px; < 768px ẩn.
- `const:SIDEBAR_COOKIE` (`src/lib/sidebar-cookie.ts`): cookie trạng thái thu gọn.
- `cmp:MobileHeader`, `cmp:AccountDrawer` (`src/components/shared/`): dùng `ui/drawer`.
- `cmp:ThemeToggle` (`src/components/shared/ThemeToggle.tsx`) và `fn:applyDomTheme` (`src/lib/theme-dom.ts`) tách từ `ThemePicker`; lưu qua `updateThemeAction`, `useRequireOnline`, lỗi thì hoàn lại và `notifyError`.
- `fn:formatShellDate` (`src/lib/dates.ts`): nhận ngày và dạng dài/ngắn, hàm thuần (AD-4).
- `fn:readingLibraryHref` (`src/features/habits/logic.ts`): từ `listHabits(userId)`, thói quen preset Đọc sách đầu tiên → `/habits/<id>`, không có → `/habits`.
- Hóa đơn định kỳ → `/finance?tab=bills`.
- Chuỗi mới trong `src/lib/i18n/vi.ts` (AD-8). Class gốc trùng tên component (AD-10).
- Cập nhật `DESIGN.md`, `EXPERIENCE.md` (điều hướng) và `design-system/life-manager/MASTER.md` nếu nêu bề rộng thanh bên.
- Trước khi viết code Next.js, đọc hướng dẫn trong `node_modules/next/dist/docs/` về cookie với Cache Components.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0060/](design/feat-0060/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0060/ui-ux-pro-max.md](design/feat-0060/ui-ux-pro-max.md)
- Mã duyệt: `0f2e5ce2` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0060/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 0f2e5ce2 — nguyên văn người dùng: «duyệt 0f2e5ce2» (2026-12-02 20:45)

## 8. Phạm vi và tiêu chí chấp nhận
- Desktop ≥ 1024px: thanh bên 240px có 7 khu vực, nhóm Tiện ích, Cài đặt, nút Sáng/Tối, thẻ tài khoản (tên, email, menu Đăng xuất); thu gọn 72px và giữ sau khi tải lại, không nhấp nháy độ rộng.
- Thanh trên desktop: ngày "Thứ Tư, 02/12/2026", lối vào /search, một nút "Thêm nhanh".
- Tablet: thanh bên 72px, mục chỉ biểu tượng có nhãn trợ năng và tooltip; lối tìm kiếm và nút tròn "+".
- Điện thoại: thanh đầu (logo, ngày "Thứ 4, 02/12/2026", tìm kiếm, Sáng/Tối, avatar); ngăn kéo gồm Thói quen, Thực đơn, Ghi chú, Hóa đơn định kỳ, Thư viện sách, Cài đặt, Đăng xuất; tab bar 5 mục và nút tròn "+" không che nội dung.
- Nút Sáng/Tối đổi ngay và lưu; lỗi hoặc mất mạng thì hoàn lại, báo toast.
- Giữ link bỏ qua nội dung, banner mất mạng, forced-colors; vùng chạm ≥ 44px; chữ 200% không vỡ.
- Mọi trang trong (site) dùng khung mới, không bị che nội dung.

## 9. Checklist
- [x] Cài shadcn sidebar và phụ thuộc; token --sidebar-* trỏ token dự án; không còn gói `cn` thừa
- [x] SideNav: 240/72px, tooltip, nhóm Tiện ích, Cài đặt, tài khoản có email, Đăng xuất
- [x] Lưu trạng thái thu gọn bằng cookie, không nhấp nháy
- [x] ThemeToggle và applyDomTheme dùng chung với ThemePicker
- [x] Thanh trên desktop/tablet và formatShellDate (Vitest)
- [x] MobileHeader và AccountDrawer (Esc, trả tiêu điểm)
- [x] readingLibraryHref (Vitest); test:db xác nhận chỉ đọc thói quen của người đăng nhập
- [x] Chuỗi vi.ts; class gốc component; forced-colors; vùng chạm 44px; chữ 200%
- [x] Kiểm từng trang (site): không che nội dung, banner mất mạng, link bỏ qua
- [x] Cập nhật DESIGN.md, EXPERIENCE.md, MASTER.md
- [x] Ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:SideNav
~ cmp:AppShell
~ cmp:UserBadge
~ const:NAV_ITEMS
~ cmp:ThemePicker
+ cmp:MobileHeader
+ cmp:AccountDrawer
+ cmp:ThemeToggle
+ fn:applyDomTheme
+ fn:formatShellDate
+ fn:readingLibraryHref
+ const:SIDEBAR_COOKIE

## 11. Nhật ký task
- 2026-12-02 20:45 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 20:48 · started · ready → in-progress
- 2026-12-02 21:31 · review · in-progress → review
- 2026-12-02 21:31 · done · Khung giao diện dùng chung mới: thanh bên shadcn thu gọn 240↔72px, thanh trên desktop/tablet, thanh đầu và ngăn kéo tài khoản điện thoại, nút Sáng/Tối dùng chung

## 12. Kết quả và Report
Đã làm: cài đặt shadcn `sidebar` cùng các phụ thuộc (`sheet`, `tooltip`, `separator`, `skeleton`, `use-mobile`) vào `src/components/ui/` từ registry `new-york-v4` (đổi import sang `@/lib/cn`, không phát sinh gói `cn` thừa) và ánh xạ các biến `--sidebar-*`, `--border` trong `src/app/globals.css` về token màu dự án (AD-7); tách `applyDomTheme` (`src/lib/theme-dom.ts`) dùng chung cho `ThemePicker` và `ThemeToggle` (`src/components/shared/ThemeToggle.tsx`, đổi Sáng ↔ Tối ngay, lưu qua `updateThemeAction`, chặn khi mất mạng bằng `useRequireOnline`, lỗi thì hoàn lại và `notifyError`); thêm `SIDEBAR_COOKIE` (`src/lib/sidebar-cookie.ts`) và đọc sớm trong `ThemeScript` + CSS `html[data-sidebar="collapsed"]` kết hợp `useSyncExternalStore` trong `SideNav` để thu gọn 240↔72px trên desktop và cố định 72px trên tablet mà không nhấp nháy độ rộng hay chặn prerender Cache Components; mở rộng `NAV_ITEMS` thêm nhóm Tiện ích (`Hóa đơn định kỳ` → `/finance?tab=bills`, `Thư viện sách` → `readingLibraryHref` trong `src/features/habits/logic.ts`), mở rộng `UserBadge` hỗ trợ `iconOnly`, xây dựng `SideNav` trên shadcn `Sidebar`, `MobileHeader` và `AccountDrawer` trên `ui/drawer` (Esc đóng và trả tiêu điểm qua `onCloseAutoFocus`), cập nhật `AppShell` với thanh trên desktop/tablet hiển thị ngày từ `formatShellDate` (`src/lib/dates.ts`), lối tìm kiếm `/search` và nút "Thêm nhanh"; bổ sung chuỗi tiếng Việt trong `src/lib/i18n/vi.ts`; cập nhật `DESIGN.md`, `EXPERIENCE.md`, `design-system/life-manager/MASTER.md` và 12 mục registry. Kiểm thử: `vitest run` 34/34 file (322/322 test xanh, gồm unit test `formatShellDate` và `readingLibraryHref`), `test:db` `tests/db/habits.test.ts` 15/15 test xanh (xác nhận `readingLibraryHref` chỉ đọc thói quen Đọc sách của người đăng nhập), `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `registry.py check` và `validate.py` xanh; kiểm thử trình duyệt (Playwright + Cốc Cốc trên localhost:3000) xác nhận 9 trang `(site)` trả HTTP 200, không tràn ngang, thu gọn thanh bên giữ 72px sau khi tải lại, ngăn kéo điện thoại mở/đóng Esc, đã xóa tài khoản thử tạm; ảnh chụp thật 6 màn hình (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`) lưu trong `design/feat-0060/screens/`. Lệch so với kế hoạch: (1) cài component shadcn từ JSON registry `new-york-v4` do CLI shadcn vẫn gặp lỗi gói `cn` như đã dự báo ở mục 4; (2) lệnh `next build` gặp lỗi nội bộ Turbopack (`node process exited before we could connect to it`) trong môi trường shell khi `next dev` đang chạy song song trên `.next`, trong khi `next dev` biên dịch `globals.css` và phục vụ đủ các trang `(site)` bình thường — cần chạy lại `pnpm build` sau khi tắt `next dev` nếu muốn xác minh production bundle. Việc còn lại: nội dung trang chủ mới (Story 7.2–7.4) và hiệu ứng `framer-motion` (Story 7.5).

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát AD-1..10, DESIGN.md Trạng thái active, i18n, cách ly người dùng, truy cập bàn phím/focus và đối chiếu registry: đã khắc phục font-weight active ở SideNav và trả tiêu điểm Esc cho AccountDrawer; 0 phát hiện mở.

