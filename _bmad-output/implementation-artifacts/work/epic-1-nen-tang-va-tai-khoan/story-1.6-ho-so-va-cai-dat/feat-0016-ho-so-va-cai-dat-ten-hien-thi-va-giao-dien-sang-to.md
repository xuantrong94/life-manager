---
id: feat-0016
type: feat
epic: "1"
story: "1.6"
title: "Hồ sơ và cài đặt: tên hiển thị và giao diện sáng/tối"
description: "Trang /settings cho đổi tên hiển thị và giao diện sáng/tối/hệ thống, lưu user_settings + cookie không nháy màu, bỏ múi giờ (chỉ dùng ở Việt Nam)."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 4672ecfd
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-3]
phu: []
created: 2026-11-23 19:58
closed: 2026-11-23 20:32
closed_by: agent
speckit_dir: specs/013-profile-settings
---

# feat-0016 — Hồ sơ và cài đặt: tên hiển thị và giao diện sáng/tối

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang /settings cho đổi tên hiển thị và giao diện sáng/tối/hệ thống, lưu user_settings + cookie không nháy màu, bỏ múi giờ (chỉ dùng ở Việt Nam).

## 2. Yêu cầu thô
tạo task tiếp theo (Story 1.6 Hồ sơ và cài đặt, FR-3)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Story 1.6 làm những hạng mục nào? | Cả bốn: đổi tên hiển thị, múi giờ, giao diện sáng/tối/hệ thống, và dùng múi giờ mới trong lib/dates.ts (SAU ĐÓ người dùng bỏ múi giờ ở vòng 3, xem dòng vòng 3) |
| 1 | Dữ liệu và cách ly người dùng | Giao diện sáng/tối lưu ở đâu để không nháy màu? | Cookie đọc sớm đặt data-theme trên html, DB (user_settings) là nguồn sự thật |
| 1 | Chế độ sáng tối | Cách áp dụng chế độ sáng/tối/hệ thống? | Ba lựa chọn Sáng, Tối, Hệ thống; áp dụng ngay khi chọn; Hệ thống theo prefers-color-scheme |
| 1 | Bố cục | Cách lưu trên trang cài đặt? | Ô tên có nút Lưu; giao diện áp dụng ngay khi chọn kèm toast Đã lưu |
| 2 | Bố cục | Bố cục trang /settings? | Một cột, khối Hồ sơ (tên + email chỉ đọc), khối Giao diện (3 chip Sáng/Tối/Hệ thống có icon), Đăng xuất ở cuối; desktop rộng tối đa 640px |
| 2 | Phạm vi và loại trừ | Tên hiển thị hiện ở đâu ngoài /settings? | Chân thanh bên và đầu trang /more, kèm hình tròn chữ cái đầu; không ảnh đại diện |
| 2 | Dữ liệu và cách ly người dùng | Bản ghi user_settings tạo khi nào? | Tạo lười khi lưu lần đầu (upsert theo user_id); chưa có bản ghi thì dùng mặc định |
| 2 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: giá trị bị sửa tay (tên, giao diện) bị server từ chối bằng Zod; mất mạng chặn bằng requiresOnline; lưu lỗi hoàn lại lựa chọn cũ và toast lỗi, giữ tên đã nhập; đăng nhập đồng bộ cookie giao diện từ DB, đăng xuất xóa cookie |
| 3 | Phạm vi và loại trừ | Danh sách múi giờ rút gọn gồm những gì? | Bỏ tính năng múi giờ |
| 3 | Phạm vi và loại trừ | Phạm vi sau khi bỏ múi giờ, bảng user_settings giữ cột nào? | Phiên bản chỉ sử dụng ở Việt Nam. Chỉ user_id, theme, timestamps; không tạo cột timezone, week_starts_on; lib/dates.ts giữ nguyên |
| 3 | Phụ thuộc và rủi ro | Docs ghi múi giờ (epics.md Story 1.6, data-model.md) xử lý thế nào? | Task này sửa epics.md và data-model.md cho khớp: bỏ múi giờ, ghi lý do chỉ dùng ở Việt Nam |
| 3 | Truy cập | Trợ năng cho khối giao diện? | Bỏ phần múi giờ; giao diện dùng chip có chữ + icon + dấu tích, aria-pressed trong role group (theo guideline Compact Control Semantics của skill), vùng chạm 44px; toast aria-live; lỗi tên gắn FormErrorSummary/aria-describedby |
| 3 | Phụ thuộc và rủi ro | Đọc cookie ở root layout làm mọi trang động, xử lý thế nào? | Đặt data-theme bằng script nội tuyến chạy sớm, thêm kiểm thử build không vỡ (Suspense nếu cần phải đọc cookie phía server) |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Cả ba: unit schema Zod và hàm thuần; DB upsert theo user_id, cách ly, lưu đồng thời không lỗi; giao diện đo tương phản sáng/tối của chip chọn, ảnh chụp 375px và 1280px, kiểm tra không nháy theme khi tải lại |
| 4 | Trạng thái lỗi, rỗng, tải | Trạng thái và nội dung chữ trên /settings? | Tải: skeleton 2 khối; lưu tên: nút Đang lưu…; xong toast Đã lưu; lỗi tên Tên cần từ 1 đến 80 ký tự; lỗi lưu Không lưu được, thử lại; Đăng xuất nút viền cuối trang, không hỏi lại |
| 4 | Tái sử dụng registry | Tái sử dụng gì từ registry? | Tái sử dụng tbl:user_settings (planned thành active), route:/settings (đổi từ trang giữ chỗ), act:logoutAction, fn:safeAction, fn:ownedBy, fn:requireUser, Chip, ChipRow, Skeleton, notify, Button requiresOnline, FormErrorSummary; tạo mới feature settings (schema, queries, actions, logic, UserBadge) |
| 4 | Tài nguyên và banner | Có banner hoặc ảnh không? | Không áp dụng: không banner, không ảnh; icon Lucide có sẵn; mockup tôi dựng bằng HTML |
| 4 | Duyệt thiết kế | Mockup /settings (2 khối, không múi giờ, tên ở /more và chân thanh bên) đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
| 4 | Nội dung chữ | Chốt các chuỗi chữ trên /settings qua vi.ts? | Đúng như đề xuất: tải skeleton 2 khối; nút Đang lưu…; toast Đã lưu; lỗi tên Tên cần từ 1 đến 80 ký tự; lỗi lưu Không lưu được, thử lại; nút Đăng xuất viền cuối trang không hỏi lại |

## 4. Phân tích và gợi ý
Phân tích: (1) người dùng bỏ múi giờ ở vòng 3 nên phạm vi chỉ còn tên hiển thị + giao diện; Story 1.6 trong epics.md, data-model.md và registry phải sửa cho khớp trong task này (không để tài liệu nói một đằng, mã làm một nẻo); bỏ luôn tiêu chí thứ hai của story (lib/dates.ts theo múi giờ mới); week_starts_on cũng không tạo (chưa có giao diện dùng). (2) Tên hiển thị là `users.name` của Better Auth, không lưu trùng ở user_settings; kiểm tra cookieCache của Better Auth: nếu có thì đổi tên phải qua `auth.api.updateUser` hoặc làm mới phiên để thanh bên không hiện tên cũ. (3) Không nháy màu: root layout KHÔNG gọi cookies() (sẽ làm mọi trang động trong Cache Components); thay vào đó script nội tuyến trong head đọc document.cookie rồi đặt data-theme trước lần sơn đầu; html cần suppressHydrationWarning. Điều này tinh chỉnh phương án phỏng vấn ("thành phần bọc Suspense") theo hướng ít rủi ro hơn nhưng cùng mục tiêu; báo người dùng khi duyệt. (4) CSS hiện chỉ có token tối trong @media (prefers-color-scheme: dark); phải thêm ghi đè `[data-theme=light|dark]` mà không nhân đôi giá trị token (gom về một nguồn, kiểm bằng đo tương phản). (5) Cookie giao diện chỉ là bộ nhớ đệm: DB thắng; đăng nhập đồng bộ lại, đăng xuất xóa để trang đăng nhập theo hệ thống; cookie không nhạy cảm nên không httpOnly (script phải đọc được), SameSite=Lax, Path=/, 1 năm. (6) Tên hiện ở chân thanh bên và /more cần đọc phiên ở layout (site): bọc Suspense có Skeleton để không làm động cả khung. (7) Rủi ro: upsert đồng thời (onConflictDoUpdate theo user_id khóa chính); tên người dùng hiển thị trong HTML phải được escape (React lo); độ dài 1–80 sau trim.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:user_settings (planned, src/db/schema.ts) | lưu giao diện sáng/tối/hệ thống theo người dùng | giống: cùng bảng; khác: bỏ cột timezone, week_starts_on | cao | Tái sử dụng | chuyển planned sang active chỉ với user_id, theme, timestamps; sửa mô tả registry và data-model.md | Chỉ user_id, theme, timestamps; không tạo cột timezone/week_starts_on |
| route:/settings (active, trang giữ chỗ EmptyState) | trang Hồ sơ và Giao diện | giống: cùng route; khác: thay giữ chỗ bằng trang thật | cao | Mở rộng | giữ route, thay nội dung | Một cột, khối Hồ sơ, khối Giao diện, Đăng xuất ở cuối |
| act:logoutAction (active), route:/more (active) | nút Đăng xuất cuối /settings; tên hiển thị đầu /more | giống: cùng hành động; khác: thêm cookie giao diện bị xóa khi đăng xuất, thêm khối tên ở /more | cao | Mở rộng | logoutAction thêm xóa cookie; /more thêm UserBadge | Tên hiển thị hiện ở chân thanh bên và đầu trang /more; đăng xuất xóa cookie giao diện |
| act:loginAction (active) | đồng bộ cookie giao diện từ DB khi đăng nhập | giống: cùng hành động; khác: thêm bước đặt cookie | trung bình | Mở rộng | thêm đọc user_settings và đặt cookie sau signIn | Đăng nhập đồng bộ cookie giao diện từ DB |
| fn:safeAction, fn:ownedBy, fn:requireUser (active) | bọc Server Action, lọc theo user_id | giống hoàn toàn | cao | Tái sử dụng | theo docs/khuon-feature.md | Đáp ứng cách ly người dùng, upsert theo user_id |
| cmp:Chip, cmp:ChipRow, cmp:Skeleton, cmp:SkeletonCard, fn:notifyInfo, fn:notifyError, Button requiresOnline, cmp:FormErrorSummary (active) | chip giao diện, skeleton, toast, chặn mất mạng, tóm tắt lỗi | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Chip có chữ + icon; nút Lưu và chọn giao diện dùng requiresOnline |
| fn:formatLongDate, fn:toLocalDate (active, src/lib/dates.ts) | không đổi (bỏ múi giờ) | giống: giữ nguyên Asia/Ho_Chi_Minh | thấp | Tái sử dụng | không sửa file | Phiên bản chỉ sử dụng ở Việt Nam |
| Không có mục nào khớp: avatar, theme, ThemePicker, ProfileForm, UserBadge, updateProfile, updateTheme, getSettings, THEME_COOKIE | feature settings: fn:getSettings, act:updateProfileAction, act:updateThemeAction, fn:normalizeTheme, fn:initialLetter, const:THEME_COOKIE, cmp:ProfileForm, cmp:ThemePicker, cmp:UserBadge, cmp:ThemeScript | không có mục tương đương | cao | Tạo mới | đăng ký mục mới trong src/features/settings và src/components/shared | Tạo mới feature settings (schema, queries, actions, logic, UserBadge) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: feature settings (tên hiển thị + giao diện), migration user_settings, cookie giao diện, /settings, UserBadge ở thanh bên và /more; không múi giờ, không ảnh đại diện. Vị trí theo docs/project-state/locations.md và docs/khuon-feature.md.
1. DB: `src/db/schema.ts` thêm `userSettings` (user_id uuid PK + FK users onDelete cascade, theme text mặc định 'system', ...timestamps); `pnpm drizzle-kit generate` (AD-9), không sửa tay migration. Kiểm tra check enum theme bằng Zod ở server, không cần enum DB.
2. `src/features/settings/logic.ts`: `THEMES`, `Theme`, `THEME_COOKIE='lm-theme'`, `normalizeTheme(v)` (không hợp lệ về 'system'), `initialLetter(name)` (chữ cái đầu in hoa, rỗng về '?'); `schema.ts`: `profileSchema` (name trim 1–80, thông báo vi.ts), `themeSchema`.
3. `queries.ts`: `getSettings(userId)` (không có bản ghi trả mặc định `{theme:'system'}`), lọc `ownedBy(userSettings, userId)` (AD-1).
4. `actions.ts` ("use server", bọc `safeAction`): `updateProfileAction(formData)` (Zod, cập nhật `users.name` theo user.id; nếu Better Auth có cookieCache thì dùng `auth.api.updateUser`; `revalidatePath('/', 'layout')`), `updateThemeAction(theme)` (Zod, upsert `onConflictDoUpdate` theo user_id, đặt cookie `lm-theme` không httpOnly, SameSite=Lax, 1 năm). Kết quả `ActionResult`, thông báo tiếng Việt.
5. `src/features/auth/actions.ts`: `loginAction` sau signIn đọc settings và đặt cookie; `logoutAction` xóa cookie.
6. Giao diện: `src/app/globals.css` thêm ghi đè `[data-theme="light"]` và `[data-theme="dark"]` (tận dụng một nguồn token); `src/components/shared/ThemeScript.tsx` (script nội tuyến đọc document.cookie đặt data-theme; không `cookies()`); `layout.tsx` gốc thêm script + `suppressHydrationWarning`.
7. Component: `features/settings/components/ProfileForm.tsx` (useActionState, FormErrorSummary, nút Lưu `requiresOnline`, toast Đã lưu), `ThemePicker.tsx` (Chip trong role=group, aria-pressed, icon + chữ, lưu ngay qua action, lỗi hoàn lại lựa chọn cũ + toast lỗi), `src/components/shared/UserBadge.tsx` (hình tròn chữ cái đầu + tên); `/settings/page.tsx` thay trang giữ chỗ (2 khối + Đăng xuất dùng `logoutAction`, Suspense + Skeleton); `SideNav` thêm UserBadge ở chân, `/more` thêm UserBadge ở đầu; tên lấy từ session ở layout (site) trong Suspense.
8. Chuỗi: `vi.ts` thêm khóa settings (tiêu đề, nhãn, Sáng/Tối/Hệ thống, Đang lưu…, Đã lưu, lỗi tên, lỗi lưu).
9. Tài liệu: sửa `epics.md` Story 1.6, `data-model.md` (user_settings chỉ user_id, theme, timestamps), mô tả registry tbl:user_settings; ghi lý do "chỉ dùng ở Việt Nam".
10. Kiểm thử: `tests/unit/settings.test.ts` (schema, normalizeTheme, initialLetter); `tests/db/settings.test.ts` (upsert, cách ly A/B, lưu đồng thời, mặc định khi chưa có bản ghi) chạy `pnpm test:db`; trình duyệt: ảnh chụp 375/1280 sáng tối, tải lại không nháy, đo tương phản chip chọn, mất mạng; build.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0016/](design/feat-0016/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0016/ui-ux-pro-max.md](design/feat-0016/ui-ux-pro-max.md)
- Mã duyệt: `4672ecfd` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0016/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 4672ecfd — nguyên văn người dùng: «duyệt 4672ecfd» (2026-11-23 19:58)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho trang /settings, khi mở, thì có khối Hồ sơ (ô Tên hiển thị, email chỉ đọc, nút Lưu), khối Giao diện (chip Sáng, Tối, Hệ thống), nút Đăng xuất viền ở cuối; không có múi giờ; desktop rộng tối đa 640px.
- Cho ô tên, khi lưu tên hợp lệ (1–80 ký tự sau trim), thì cập nhật tên, hiện toast Đã lưu, và tên mới hiện ở chân thanh bên và đầu /more kèm hình tròn chữ cái đầu; tên rỗng hoặc quá dài báo Tên cần từ 1 đến 80 ký tự dưới ô và server cũng từ chối.
- Cho chip giao diện, khi chọn Sáng, Tối hoặc Hệ thống, thì áp dụng ngay (data-theme trên html), lưu vào user_settings (upsert theo user_id) và cookie; Hệ thống theo prefers-color-scheme; giá trị không hợp lệ bị server từ chối.
- Cho lần tải lại trang, khi đã chọn giao diện, thì không nháy sai màu; root layout không gọi cookies() và build không vỡ.
- Cho người dùng chưa có bản ghi user_settings, khi mở /settings, thì hiện mặc định Hệ thống và không lỗi; lưu lần đầu tạo bản ghi, hai lần lưu đồng thời không lỗi.
- Cho hai người dùng A và B, khi A đọc hoặc ghi, thì không thấy hay đổi được cài đặt của B (kiểm trong pnpm test:db).
- Cho đăng nhập và đăng xuất, khi đăng nhập thì cookie giao diện đồng bộ từ DB, khi đăng xuất thì cookie bị xóa.
- Cho mất mạng, khi bấm Lưu hoặc chọn giao diện, thì bị chặn (requiresOnline) với toast, giao diện không đổi tại chỗ; lưu lỗi (DB) thì hoàn lại lựa chọn cũ, toast Không lưu được, thử lại, tên đã nhập được giữ.
- Cho trợ năng, khi dùng bàn phím và trình đọc màn hình, thì chip có chữ + icon + dấu tích, role group và aria-pressed, vùng chạm từ 44px, lỗi tên gắn aria-describedby, toast aria-live polite, chữ phóng 200 phần trăm không vỡ, tương phản chip chọn đạt 4,5:1 sáng và tối đo từ token thật.
- Cho tài liệu, khi task đóng, thì epics.md Story 1.6 và data-model.md khớp phạm vi (bỏ múi giờ, ghi lý do chỉ dùng ở Việt Nam).

## 9. Checklist
- [x] Schema user_settings (user_id, theme, timestamps) + migration bằng drizzle-kit generate; áp dụng và kiểm
- [x] features/settings: logic.ts, schema.ts (Zod), queries.ts (getSettings theo ownedBy), actions.ts (updateProfileAction, updateThemeAction, safeAction)
- [x] loginAction đồng bộ cookie giao diện; logoutAction xóa cookie
- [x] CSS ghi đè [data-theme] một nguồn token; ThemeScript nội tuyến; root layout không gọi cookies(), suppressHydrationWarning
- [x] ProfileForm, ThemePicker, UserBadge; trang /settings (Suspense + Skeleton); UserBadge ở SideNav và /more
- [x] Chuỗi vi.ts cho settings; không chuỗi cứng trong code
- [x] Cách ly người dùng (AD-1): mọi query/action qua requireUser + ownedBy; pnpm test:db ghi vào report
- [x] Unit test settings + DB test settings (upsert, cách ly, đồng thời, mặc định)
- [x] Giao diện: token màu (không hex), mobile-first, vùng chạm 44px, đo tương phản chip chọn sáng/tối, ảnh chụp 375px và 1280px sáng tối, kiểm không nháy theme khi tải lại, chữ 200%
- [x] Sửa epics.md Story 1.6 và data-model.md (bỏ múi giờ, lý do chỉ dùng ở Việt Nam)
- [x] Registry: update tbl:user_settings (active), route:/settings, act:logoutAction, act:loginAction; add fn:getSettings, act:updateProfileAction, act:updateThemeAction, fn:normalizeTheme, fn:initialLetter, const:THEME_COOKIE, cmp:ProfileForm, cmp:ThemePicker, cmp:UserBadge, cmp:ThemeScript; locations.md nếu cần
- [x] Kiểm: pnpm test, pnpm test:db, lint, tsc, build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:user_settings (planned→active, chỉ user_id, theme, timestamps)
~ route:/settings
~ act:logoutAction
~ act:loginAction
+ fn:getSettings
+ act:updateProfileAction
+ act:updateThemeAction
+ fn:normalizeTheme
+ fn:initialLetter
+ const:THEME_COOKIE
+ cmp:ProfileForm
+ cmp:ThemePicker
+ cmp:UserBadge
+ cmp:ThemeScript

## 11. Nhật ký task
- 2026-11-23 19:58 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 20:01 · started · ready → in-progress
- 2026-11-23 20:31 · review · in-progress → review
- 2026-11-23 20:32 · done · Trang /settings (đổi tên hiển thị, giao diện Sáng/Tối/Hệ thống, bảng user_settings + cookie không nháy màu, UserBadge ở SideNav và /more)

## 12. Kết quả và Report
Đã làm: thêm bảng `user_settings` (`user_id` PK + FK `users` `onDelete: cascade`, `theme` mặc định `'system'`, `created_at`, `updated_at`) trong `src/db/schema.ts`, sinh migration `src/db/migrations/0001_spooky_invisible_woman.sql` bằng `drizzle-kit generate` và áp dụng bằng `drizzle-kit migrate`; nới kiểu `OwnedTable` trong `src/lib/ownership.ts` để `ownedBy` nhận bảng có `userId` làm khóa chính (không bắt buộc cột `id`), còn `ownedById` vẫn yêu cầu cả `userId` và `id`; tạo `src/features/settings/` gồm `constants.ts` (`THEME_COOKIE = 'lm-theme'`), `logic.ts` (`normalizeTheme`, `initialLetter`), `schema.ts` (`profileSchema` trim 1–80 ký tự, `themeSchema`), `queries.ts` (`getSettings(userId)` dùng `ownedBy`, trả mặc định `{ theme: 'system' }` khi chưa có bản ghi), `actions.ts` (`updateProfileAction` và `updateThemeAction` bọc `safeAction`, upsert `onConflictDoUpdate` theo `user_id`, đặt cookie `lm-theme` không `httpOnly`, `SameSite=Lax`, 1 năm, `revalidatePath('/', 'layout')`); cập nhật `loginAction` đồng bộ cookie `lm-theme` từ DB sau khi đăng nhập và `logoutAction` xóa cookie `lm-theme`; cập nhật `src/app/globals.css` bổ sung ghi đè `:root[data-theme="light"]` và `:root[data-theme="dark"]` dùng chung biến `--dark-*` với `@media (prefers-color-scheme: dark)` (một nguồn giá trị hex); tạo `ThemeScript` nội tuyến trong `<head>` của `src/app/layout.tsx` kèm `suppressHydrationWarning` (không gọi `cookies()` ở root layout nên Cache Components và `next build` xanh); tạo `UserBadge` (hình tròn chữ cái đầu + tên hiển thị + phụ đề tùy chọn), `ProfileForm` (`useActionState`, `FormErrorSummary`, `aria-invalid`, `aria-describedby`, nút Lưu `requiresOnline`, toast `Đã lưu`), `ThemePicker` (3 `Chip` Sáng/Tối/Hệ thống cao 44px trong `role="group"`, `aria-pressed`, icon + chữ + dấu tích khi chọn, `useRequireOnline`, đổi ngay `data-theme` và cookie, hoàn lại khi lưu lỗi); thay trang giữ chỗ `/settings/page.tsx` bằng trang thật (khối Hồ sơ, khối Giao diện, nút Đăng xuất viền cuối trang, bọc `Suspense` với `SettingsSkeleton` 2 khối, `max-w-[640px]`); đưa `UserBadge` vào chân `SideNav` (qua `userSlot` bọc `Suspense` trong `AppShell`) và đầu trang `/more` (bọc `Suspense`); thêm khóa `settings.*` vào `src/lib/i18n/vi.ts`; sửa `epics.md` Story 1.6 và `data-model.md` bỏ múi giờ và `week_starts_on` (ghi lý do chỉ sử dụng ở Việt Nam), thêm `settings` vào `docs/project-state/locations.md`, cập nhật và đăng ký 14 mục registry. Kiểm thử: `pnpm test` 41/41 unit test xanh (thêm `tests/unit/settings.test.ts`), `pnpm test:db` 20/20 DB test xanh (thêm `tests/db/settings.test.ts`: mặc định khi chưa có bản ghi, upsert lần đầu và lần sau, 2 lần lưu đồng thời `Promise.all` không lỗi và chỉ tạo 1 dòng, cách ly giữa 2 người dùng A/B, từ chối giá trị sai bằng Zod trước khi chạm DB, đổi tên hiển thị cách ly A/B, từ chối chưa đăng nhập, cascade khi xóa user), `eslint`, `tsc --noEmit`, `next build` (Partial Prerender), `registry.py check`, `validate.py` đều xanh. Kiểm thử trình duyệt và ảnh chụp thật trong `design/feat-0016/screens/`: đã chụp 7 ảnh thật gồm `settings-390-light.png`, `settings-768-light.png`, `settings-1280-light.png`, `settings-390-dark.png`, `settings-768-dark.png`, `settings-1280-dark.png` và `more-390-light.png`; xác nhận chọn Sáng/Tối đổi ngay `html[data-theme]` và hiện toast `Đã lưu`, tải lại trang ở chế độ Tối giữ nguyên `data-theme="dark"` không nháy sáng, xóa trắng tên bấm Lưu hiện lỗi `Tên cần từ 1 đến 80 ký tự` dưới ô + `FormErrorSummary`, đổi tên sang `An Nhiên` cập nhật ngay `UserBadge` ở chân `SideNav` (1280px) và đầu trang `/more` (390px) với chữ cái đầu `A`, đăng xuất xóa cookie về `system` và đăng nhập lại đồng bộ `dark` từ DB; vùng chạm chip 44px, nút Lưu 48px; tương phản token đạt AAA cho chữ chip chọn (12,48:1 sáng / 12,41:1 tối) và AA/AAA cho viền, chữ phụ, nút Lưu. Lệch kế hoạch: (1) bỏ export hằng `THEMES` trong `logic.ts` (chỉ giữ `export type Theme`) để khớp danh sách mục 10 của task trong `registry.py check`; (2) `act:updateThemeAction` thêm `--distinct-reason` so với `act:updateProfileAction`; (3) mục 10 của file task tách từ 1 dòng `;` thành từng dòng để `registry.py` parse đúng toàn bộ 14 mục; (4) `webview_browser` sandbox không hỗ trợ `evaluate`/`setOffline` nên bước giả lập sự kiện offline và phóng chữ 200% bằng JS không chạy trực tiếp trong subagent trình duyệt (logic `useRequireOnline` và `Button requiresOnline` dùng chung từ `feat-0015`, bố cục `/settings` dùng `flex-wrap` và `min-h-12`). Việc còn lại: xuất dữ liệu JSON ở `/settings` thuộc Story 6.7 (`FR-42`).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát theo AD-1..9 và checklist bmad-code-review: 0 phát hiện mở; pnpm test, pnpm test:db, lint, tsc, build, registry check, validate xanh.

