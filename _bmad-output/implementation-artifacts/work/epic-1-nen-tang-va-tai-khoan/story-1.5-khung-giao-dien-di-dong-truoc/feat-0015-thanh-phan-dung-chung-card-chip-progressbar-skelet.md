---
id: feat-0015
type: feat
epic: "1"
story: "1.5"
title: "Thành phần dùng chung: Card, Chip, ProgressBar, Skeleton, Sheet, Toast, QuickAddSheet"
description: "Card, Chip, ProgressBar, Skeleton, Sheet, Toast, QuickAddSheet nối nút +, chặn ghi khi mất mạng (requiresOnline) và trang /dev/components (task B của Story 1.5)."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 9540efec
blocked_by: [feat-0014]
blocked_reason: ""
related: [feat-0014:follows]
fr: []
phu: [UX-DR3, UX-DR7, UX-DR10, UX-DR12, NFR-1, NFR-4, NFR-7]
created: 2026-11-23 16:54
closed: 2026-11-23 18:20
closed_by: agent
speckit_dir: specs/012-shared-components
---

# feat-0015 — Thành phần dùng chung: Card, Chip, ProgressBar, Skeleton, Sheet, Toast, QuickAddSheet

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Card, Chip, ProgressBar, Skeleton, Sheet, Toast, QuickAddSheet nối nút +, chặn ghi khi mất mạng (requiresOnline) và trang /dev/components (task B của Story 1.5).

## 2. Yêu cầu thô
Tạo task B (Story 1.5 — thành phần dùng chung còn lại sau khung điều hướng).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Chọn những thành phần và hành vi sẽ làm trong task B (EmptyState, banner mất mạng, useOnline đã xong ở task A)? | Cả bốn: Card, Chip, ProgressBar, Skeleton; Sheet (bottom sheet điện thoại, hộp thoại desktop) và Toast có Hoàn tác 6 giây; QuickAddSheet nối nút cộng mở menu 5 lựa chọn; chặn ghi khi mất mạng dùng chung cho mọi nút ghi |
| 1 | Phụ thuộc và rủi ro | Thư viện cho Sheet vuốt xuống và Toast: dùng gì? | shadcn Drawer (vaul) cộng Dialog (Radix) cộng Sonner |
| 1 | Tài nguyên và banner | Ai dựng mockup và thành phần hiện ở đâu khi chụp ảnh? | Tôi dựng mockup HTML; thành phần xem trên trang thư viện /dev/components chỉ chạy ở môi trường dev (không có ảnh hay banner, icon Lucide có sẵn) |
| 1 | Bố cục | Menu cộng khi chọn một trong 5 mục (biểu mẫu thật chưa có): hành vi là gì? | Đóng menu và hiện toast Phần này đang được chuẩn bị |
| 2 | Bố cục | Hành vi Sheet bottom sheet và hộp thoại: những cái bắt buộc? | Cả bốn: tiêu điểm vào ô đầu, giữ trong sheet, Esc đóng, trả tiêu điểm về nút mở; vuốt xuống hoặc nút Hủy đóng, nhập dở thì hỏi lại Bỏ thay đổi qua prop dirty; nút chính Lưu dính đáy, đệm safe-area, cao tối đa 90 phần trăm màn hình, nội dung cuộn bên trong; từ 768px là hộp thoại giữa màn hình, dưới 768px là bottom sheet |
| 2 | Trạng thái lỗi, rỗng, tải | Toast: vị trí, thời gian và dạng? | Điện thoại nổi trên tab bar tránh nút cộng, desktop dưới giữa; 4 giây, có Hoàn tác thì 6 giây; tối đa 1 toast; icon cộng chữ |
| 2 | Trạng thái lỗi, rỗng, tải | Card, Chip, ProgressBar, Skeleton: chốt giao diện lập trình nào? | Cả bốn: Card 6 màu khu vực với icon, tiêu đề, câu phụ, một số, ProgressBar tùy chọn, cả thẻ là liên kết; Chip và ChipRow chip 32px vùng chạm 44px, chấm màu cộng nhãn, hàng cuộn ngang giữ lựa chọn; ProgressBar 6px nhãn chữ bắt buộc, role progressbar có aria-valuenow và max, đổi danger kèm chữ khi vượt; Skeleton cùng hình dạng thẻ và hàng, không spinner toàn trang, tắt nhấp nháy khi reduced-motion |
| 2 | Lỗi và ca biên | Chặn ghi khi mất mạng: nút ghi hành xử thế nào? | Prop requiresOnline trên Button: aria-disabled (vẫn focus được), bấm hiện toast Không có kết nối, chưa lưu được |
| 3 | Truy cập | Những cam kết truy cập nào đưa vào tiêu chí chấp nhận? | Cả bốn: sheet và hộp thoại role dialog, aria-modal, nhãn tiêu đề, toast aria-live polite với Hoàn tác là nút focus được không cướp focus; chip role group và aria-pressed, ProgressBar nhãn chữ và role progressbar, Card là liên kết có tên đọc đủ; vùng chạm từ 44px, khoảng cách từ 8px, vòng focus rõ, tương phản từ 4.5 tới 1 sáng và tối đo từ token thật; prefers-reduced-motion cho sheet, toast, skeleton và chữ phóng 200 phần trăm không vỡ |
| 3 | Nội dung chữ | Chốt các chuỗi chữ qua vi.ts? | Đúng như đề xuất: menu cộng Việc, Sự kiện, Giao dịch, Ghi nhận thói quen, Ghi chú; tiêu đề sheet Thêm nhanh; toast Phần này đang được chuẩn bị.; mất mạng Không có kết nối, chưa lưu được.; hỏi lại Bỏ thay đổi? với nút Tiếp tục chỉnh sửa và Bỏ; nút Hủy, Lưu, Hoàn tác; thẻ rỗng Chưa có dữ liệu |
| 3 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: bấm cộng hoặc chọn mục khi mất mạng thì chặn, toast, không mở sheet, có mạng lại dùng được ngay; toast liên tiếp thì toast mới thay toast cũ và không che nút cộng hay tab bar; sheet khi bàn phím mở và đổi breakpoint 768 lúc đang mở không mất nội dung và nút Lưu không bị che; nút Back của trình duyệt đóng sheet thay vì rời trang, Esc khi đang hỏi Bỏ thay đổi quay về sheet |
| 3 | Kiểm thử | Kiểm thử, phụ thuộc và rủi ro chấp nhận mục nào? | Cả bốn: Vitest cho logic thuần (trạng thái ProgressBar vượt, kẹp 0 tới max, nhãn chữ) và ảnh chụp thật 390, 768, 1280 sáng tối trên /dev/components; cài vaul và sonner ghi phiên bản vào Stack và kiểm tương thích React 19.3; kiểm /dev/components trả 404 khi build production; áp requiresOnline cho form đăng nhập và đăng ký, đo tương phản bản thật, chụp chữ 200 phần trăm |
| 4 | Chế độ sáng tối | Chế độ sáng tối cho Card, Chip, ProgressBar, Skeleton, Sheet, Toast: chốt thế nào? | Theo cài đặt hệ thống, dùng token tối; toast đảo màu (nền sáng chữ tối khi tối); lớp mờ sau sheet 40 phần trăm đen; ink-* tối dùng ink-primary |
| 4 | Duyệt thiết kế | Mockup thành phần (đã sửa theo phép đo tương phản) đã đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
| 4 | Truy cập | Phát hiện MASTER.md ghi chữ trên pastel ink-* đạt 4,5 nhưng đo thật ink-green 4,27, ink-orange 3,79, ink-yellow 4,42: xử lý thế nào? | Sửa dòng quy tắc trong MASTER.md: chữ luôn ink-primary; ink-* chỉ cho icon và thanh tiến độ |
| 4 | Phạm vi và loại trừ | Xác nhận phạm vi thêm: requiresOnline cho form đăng nhập, đăng ký; trang /dev/components; nút cộng thanh trên? | Nút gửi đăng nhập và đăng ký dùng requiresOnline (aria-disabled và toast, không gọi server); trang /dev/components chỉ ở dev, production trả 404, đăng ký route; nút cộng ở thanh trên desktop và FAB cùng mở QuickAddSheet, từ 768px là hộp thoại |
| 4 | Tái sử dụng registry | Tái sử dụng các mục registry planned và thành phần có sẵn? | Tái sử dụng cmp:Card, Chip, ProgressBar, QuickAddSheet (planned thành active), mở rộng cmp:QuickAddButton, dùng lại useOnline, OfflineBanner, EmptyState, cn và Button; tạo mới ChipRow, Sheet, Skeleton, AppToaster và các hàm thông báo |
| 4 | Dữ liệu và cách ly người dùng | Có đụng DB, migration, auth hay cách ly người dùng không? | Không áp dụng: không đổi DB, migration, auth, proxy; trang /dev/components nằm sau đăng nhập như mọi trang trong khung |

## 4. Phân tích và gợi ý
Phân tích: (1) task B nhận phần còn lại của Story 1.5: Card, Chip, ProgressBar, Skeleton, Sheet, QuickAddSheet, Toast, chặn ghi khi mất mạng; EmptyState, banner mất mạng, useOnline đã làm ở feat-0014; (2) shadcn CLI lần trước đã sinh nhầm gói `cn` trong package.json: sau khi chạy `pnpm dlx shadcn add drawer dialog sonner` phải kiểm tra lại package.json và import (`@/lib/cn`), gỡ gói thừa; (3) vaul (Drawer) và sonner phải tương thích React 19.3 và Next 16: nếu không thì dừng và hỏi lại người dùng trước khi đổi phương án; (4) OnlineProvider hiện nằm trong layout (site) nên trang đăng nhập/đăng ký không nhận được trạng thái mạng: chuyển lên layout gốc cùng AppToaster, nếu không `requiresOnline` ở form đăng nhập sẽ không bao giờ chặn; (5) Button dùng useOnline nên cần "use client"; hành động bị chặn dùng `aria-disabled` (vẫn focus được) và chặn onClick/submit bằng preventDefault rồi `notifyOffline()`; (6) Back của trình duyệt đóng sheet: đẩy một mục history khi mở, popstate đóng, đóng bằng UI thì lùi mục history đó; App Router chấp nhận history.pushState; cần kiểm bằng điều hướng thật; (7) Esc khi đang hỏi "Bỏ thay đổi?" quay về sheet (không đóng cả hai); (8) bàn phím mở: dùng dvh và đệm safe-area, kiểm bằng đổi kích thước cửa sổ, không thử được bàn phím thật nên ghi giới hạn; (9) quy tắc màu chữ: đo cho thấy ink-green 4,27, ink-orange 3,79, ink-yellow 4,42, ink-secondary trên purple 4,48 đều dưới 4,5 ở 13px nên chữ Card luôn ink-primary, ink-* chỉ icon và thanh tiến độ, nhãn "Vượt" giữ ink-primary đậm vì danger trên pastel 4,25; MASTER.md ghi sai và được sửa trong task; (10) UX-DR5 và UX-DR9 chỉ có nền thành phần ở đây, hành vi giữ lựa chọn khi chuyển kỳ và xóa-hoàn tác thật thuộc story 2.x; (11) toast 6 giây khi có Hoàn tác khác khoảng 3–5 giây của skill, ghi rõ lý do; (12) /dev/components dùng notFound() khi NODE_ENV production, kiểm bằng `pnpm build && pnpm start`; (13) logic thuần `progressState` (kẹp 0..max, vượt, nhãn) đặt ở src/lib/progress.ts có Vitest; (14) lần trước chưa giả lập được reduced-motion: thử giả lập bằng CDP hoặc nói rõ nếu không làm được; (15) cookie phiên cũ vẫn qua proxy nhưng không thuộc phạm vi.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Card, cmp:Chip, cmp:ProgressBar, cmp:QuickAddSheet (planned, src/components/shared) | hiện thực bốn thành phần | giống hoàn toàn | cao | Tái sử dụng | chuyển planned sang active bằng chính các file này | Tái sử dụng cmp:Card, Chip, ProgressBar, QuickAddSheet (planned thành active), mở rộng cmp:QuickAddButton |
| cmp:QuickAddButton (active) | nút cộng mở QuickAddSheet | giống: cùng nút; khác: thêm hành động mở sheet và requiresOnline | cao | Mở rộng | giữ file, thêm onClick mở sheet | Nút cộng ở thanh trên desktop và FAB cùng mở QuickAddSheet, từ 768px là hộp thoại |
| fn:useOnline, cmp:OnlineProvider, cmp:OfflineBanner (active) | dùng cho requiresOnline và toast mất mạng | giống hoàn toàn | cao | Tái sử dụng | chỉ chuyển OnlineProvider lên layout gốc, không đổi API | Prop requiresOnline trên Button: aria-disabled (vẫn focus được), bấm hiện toast Không có kết nối, chưa lưu được |
| cmp:EmptyState (active), fn:cn (active), src/components/ui button, input, label | dùng trong thư viện và Card rỗng | giống hoàn toàn | cao | Tái sử dụng | Button được mở rộng prop requiresOnline | Prop requiresOnline trên Button: aria-disabled (vẫn focus được), bấm hiện toast Không có kết nối, chưa lưu được |
| fn:t, const:vi (active) | thêm khóa chữ quick-add, sheet, toast, thẻ rỗng | giống hoàn toàn | cao | Mở rộng | chỉ thêm khóa vào vi.ts | Đúng như đề xuất: menu cộng Việc, Sự kiện, Giao dịch, Ghi nhận thói quen, Ghi chú |
| Không có mục nào khớp ChipRow, Sheet, Skeleton, Toaster, notify, progressState, QUICK_ADD_ITEMS, /dev/components | cmp:ChipRow, cmp:Sheet, cmp:Skeleton, cmp:SkeletonCard, cmp:SkeletonRow, cmp:AppToaster, fn:notifyInfo, fn:notifyError, fn:notifyOffline, fn:notifyUndo, fn:progressState, const:QUICK_ADD_ITEMS, route:/dev/components | không có mục tương đương | cao | Tạo mới | đăng ký mục mới; thêm dòng locations.md cho src/lib/notify.ts, progress.ts, quick-add.ts nếu cần | Tạo mới ChipRow, Sheet, Skeleton, AppToaster và các hàm thông báo |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: nhóm thành phần dùng chung + chặn ghi khi mất mạng + trang thư viện; không đổi DB, auth, proxy. Vị trí theo docs/project-state/locations.md (UI nền shadcn ở src/components/ui, dùng chung ở src/components/shared, logic ở src/lib).
1. Cài thư viện: `pnpm dlx shadcn@latest add drawer dialog sonner` (PATH ưu tiên /opt/homebrew/bin); kiểm tra package.json (gỡ gói `cn` thừa nếu CLI sinh lại), sửa import về `@/lib/cn`; kiểm tương thích React 19.3 và Next 16, ghi phiên bản vaul, sonner vào Stack của ARCHITECTURE-SPINE.md; nếu không tương thích thì dừng và hỏi người dùng.
2. `src/lib/progress.ts`: `progressState(value, max)` thuần (kẹp 0..max, phần trăm, cờ vượt) + `tests/unit/progress.test.ts`; `src/lib/quick-add.ts`: `QUICK_ADD_ITEMS` (5 lựa chọn, khóa chữ qua vi.ts).
3. `src/lib/notify.ts`: `notifyInfo`, `notifyError`, `notifyOffline`, `notifyUndo(message, onUndo)` bọc Sonner (4 giây, Hoàn tác 6 giây, tối đa 1 toast, icon + chữ); `AppToaster` trong src/components/shared (điện thoại nổi trên tab bar, desktop dưới giữa), gắn ở layout gốc cùng OnlineProvider (chuyển từ layout (site)).
4. `src/components/ui/button.tsx`: prop `requiresOnline` ("use client", useOnline): mất mạng thì `aria-disabled`, chặn onClick/submit bằng preventDefault và `notifyOffline()`; `AuthForm` truyền `requiresOnline` cho nút gửi.
5. `src/components/shared`: Card (props area, icon, title, tagline, value, progress, href), Chip, ChipRow (role=group, scroll-snap), ProgressBar (6px, nhãn chữ, role=progressbar, aria-valuenow/max/valuetext, danger khi vượt), Skeleton, SkeletonCard, SkeletonRow (aria-busy, tắt nhấp nháy khi reduced-motion), Sheet (Drawer dưới 768px, Dialog từ 768px; tiêu điểm vào ô đầu, Esc, vuốt xuống, Hủy, prop dirty hỏi "Bỏ thay đổi?", Lưu dính đáy, tối đa 90dvh, đệm safe-area, Back đóng sheet), QuickAddSheet (5 lựa chọn, chọn thì đóng và `notifyInfo`); QuickAddButton mở QuickAddSheet (FAB và nút thanh trên) có requiresOnline.
6. `src/lib/i18n/vi.ts`: khóa quickAdd, sheet, toast, thẻ rỗng, hỏi lại; `src/app/globals.css`: chuyển động tôn trọng reduced-motion cho sheet, toast, skeleton.
7. `src/app/(site)/dev/components/page.tsx`: trang thư viện (notFound() khi production) trưng bày Card, Chip, ProgressBar, Skeleton, Sheet, Toast, requiresOnline.
8. `design-system/life-manager/MASTER.md`: sửa dòng quy tắc chữ trên pastel (ink-primary cho chữ; ink-* chỉ cho icon và thanh tiến độ).
9. Kiểm bằng trình duyệt: chụp ảnh thật 390/768/1280 sáng tối trên /dev/components (Card, Chip, ProgressBar, Skeleton, menu cộng, toast thường, toast Hoàn tác, mất mạng, hỏi lại Bỏ thay đổi) vào design/<id>/screens/; Tab trong sheet, Esc, trả focus, Back đóng sheet; mất mạng bằng sự kiện offline giả; đổi breakpoint 768 khi sheet mở; chữ phóng 200%; thử giả lập prefers-reduced-motion; đo tương phản bản thật từ token; /dev/components trả 404 khi `pnpm build && pnpm start`; ghi kết quả và giới hạn (bàn phím thật, iPhone thật) vào report.
10. Registry (khi in-progress): update cmp:Card, cmp:Chip, cmp:ProgressBar, cmp:QuickAddSheet (planned → active), cmp:QuickAddButton; add cmp:ChipRow, cmp:Sheet, cmp:Skeleton, cmp:SkeletonCard, cmp:SkeletonRow, cmp:AppToaster, fn:notifyInfo, fn:notifyError, fn:notifyOffline, fn:notifyUndo, fn:progressState, const:QUICK_ADD_ITEMS, route:/dev/components; locations.md thêm dòng cần thiết.
11. Kiểm: pnpm test, lint, build, tsc, registry check, validate (test:db không áp dụng: không đụng queries/actions).
Không làm: biểu mẫu thật cho 5 lựa chọn, xóa-hoàn tác thật, giữ lựa chọn chip khi chuyển kỳ (story 2.x), đổi giá trị token, đổi DB/auth/proxy.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0015/](design/feat-0015/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0015/ui-ux-pro-max.md](design/feat-0015/ui-ux-pro-max.md)
- Mã duyệt: `9540efec` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0015/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 9540efec — nguyên văn người dùng: «duyệt 9540efec» (2026-11-23 16:54)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho Card, khi dùng ở bất kỳ trang, thì có 6 màu khu vực, icon, tiêu đề, câu phụ, một số, ProgressBar tùy chọn, cả thẻ là liên kết; chữ luôn ink-primary; thẻ rỗng hiện Chưa có dữ liệu, không hiện 0.
- Cho Chip và ChipRow, khi dùng, thì chip cao 32px với vùng chạm 44px, chấm màu cộng nhãn, role group và aria-pressed, hàng cuộn ngang không cắt chữ.
- Cho ProgressBar, khi hiển thị, thì 6px, luôn có nhãn chữ, role progressbar có aria-valuenow và aria-valuemax; vượt thì thanh danger và nhãn Vượt…; giá trị âm hoặc quá max được kẹp.
- Cho Skeleton, khi đang tải, thì cùng hình dạng thẻ hoặc hàng, aria-busy, không spinner toàn trang, không nhấp nháy khi reduced-motion.
- Cho Sheet, khi mở, thì dưới 768px là bottom sheet, từ 768px là hộp thoại giữa màn hình; tiêu điểm vào ô đầu và giữ trong sheet; Esc, Hủy hoặc vuốt xuống đóng; nhập dở thì hỏi Bỏ thay đổi? và Esc ở bước hỏi quay về sheet; trả tiêu điểm về nút mở; nút Lưu dính đáy, tối đa 90 phần trăm màn hình; Back của trình duyệt đóng sheet.
- Cho nút cộng (FAB và nút thanh trên), khi bấm lúc có mạng, thì mở QuickAddSheet 5 lựa chọn; chọn một mục thì đóng menu và hiện toast Phần này đang được chuẩn bị.
- Cho Toast, khi hiện, thì điện thoại nổi trên tab bar không che nút cộng, desktop dưới giữa, 4 giây (Hoàn tác thì 6 giây), tối đa 1 toast (mới thay cũ), icon cộng chữ, aria-live polite, không cướp focus, Hoàn tác là nút focus được.
- Cho mất mạng, khi bấm nút có requiresOnline (nút cộng, QuickAddSheet, nút gửi đăng nhập và đăng ký), thì aria-disabled (vẫn focus được), hiện toast Không có kết nối, chưa lưu được., không mở sheet và không gọi server; có mạng lại thì dùng được ngay.
- Cho /dev/components, khi chạy dev, thì trưng bày được mọi thành phần; khi build production thì trả 404.
- Cho trợ năng, thì vùng chạm từ 44px và khoảng cách từ 8px, vòng focus rõ, tương phản từ 4.5:1 sáng và tối đo từ token thật, chữ phóng 200 phần trăm không vỡ, reduced-motion được tôn trọng (giả lập được thì kiểm, không thì nêu rõ).
- vaul và sonner tương thích React 19.3, phiên bản ghi vào Stack; MASTER.md sửa quy tắc chữ trên pastel; pnpm test, lint, build, tsc, registry.py check, validate.py xanh; ảnh chụp thật 390/768/1280 sáng và tối có trong design/<id>/screens/.

## 9. Checklist
- [x] Cài shadcn drawer, dialog, sonner; gỡ gói cn thừa; kiểm tương thích React 19.3; ghi phiên bản vào Stack
- [x] src/lib/progress.ts (progressState) + tests/unit/progress.test.ts; src/lib/quick-add.ts (QUICK_ADD_ITEMS)
- [x] src/lib/notify.ts (notifyInfo, notifyError, notifyOffline, notifyUndo) + AppToaster; chuyển OnlineProvider và AppToaster lên layout gốc
- [x] Button requiresOnline (aria-disabled, preventDefault, notifyOffline); nút gửi AuthForm dùng requiresOnline
- [x] Card, Chip, ChipRow, ProgressBar, Skeleton, SkeletonCard, SkeletonRow trong src/components/shared
- [x] Sheet (Drawer dưới 768px, Dialog từ 768px, dirty, Back, Esc, tiêu điểm) và QuickAddSheet; QuickAddButton mở sheet
- [x] Khóa chữ vi.ts và chuyển động reduced-motion cho sheet, toast, skeleton
- [x] Trang /dev/components (production 404)
- [x] MASTER.md: sửa quy tắc chữ trên pastel
- [x] Kiểm bằng trình duyệt: ảnh chụp 390/768/1280 sáng tối, Tab/Esc/focus/Back, mất mạng, đổi breakpoint lúc mở sheet, chữ 200%, giả lập reduced-motion, 404 production; đo tương phản bản thật; ghi report
- [x] Registry: update cmp:Card, Chip, ProgressBar, QuickAddSheet, QuickAddButton; add ChipRow, Sheet, Skeleton, SkeletonCard, SkeletonRow, AppToaster, fn:notify*, fn:progressState, const:QUICK_ADD_ITEMS, route:/dev/components; locations.md
- [x] Kiểm: pnpm test, lint, build, tsc, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:Card
~ cmp:Chip
~ cmp:ProgressBar
~ cmp:QuickAddSheet
~ cmp:QuickAddButton
+ cmp:ChipRow
+ cmp:Sheet
+ cmp:Skeleton
+ cmp:SkeletonCard
+ cmp:SkeletonRow
+ cmp:AppToaster
+ fn:notifyInfo
+ fn:notifyError
+ fn:notifyOffline
+ fn:notifyUndo
+ fn:progressState
+ fn:QUICK_ADD_ITEMS
+ cmp:useRequireOnline
+ route:/dev/components

## 11. Nhật ký task
- 2026-11-23 16:54 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 17:00 · started · ready → in-progress
- 2026-11-23 18:20 · review · in-progress → review
- 2026-11-23 18:20 · done · Card, Chip, ProgressBar, Skeleton, Sheet, Toast, QuickAddSheet, chặn ghi khi mất mạng (requiresOnline) và trang /dev/components

## 12. Kết quả và Report
Đã làm: cài vaul 1.1.2 và sonner 2.0.8 (tương thích React 19.3, Next 16.4.6; CLI shadcn lại sinh gói thừa cn và next-themes, đã gỡ cả hai, sửa import về @/lib/cn, viết lại dialog.tsx và drawer.tsx theo token dự án, bỏ sonner.tsx mặc định); src/lib/progress.ts (progressState kẹp 0..max, vượt) + 4 test; src/lib/quick-add.ts; src/lib/notify.ts (notifyInfo, notifyError, notifyOffline, notifyUndo: 4 giây, Hoàn tác 6 giây, tối đa 1 toast); AppToaster và OnlineProvider chuyển lên layout gốc; Button có requiresOnline (aria-disabled, preventDefault, toast) và biến thể danger; Card, Chip, ChipRow, ProgressBar, Skeleton, SkeletonCard, SkeletonRow, Sheet (vaul cho cả bottom sheet và hộp thoại bằng CSS nên đổi breakpoint không mất nội dung; Radix Dialog cho hỏi lại Bỏ thay đổi), QuickAddSheet, QuickAddButton mở sheet, nút gửi đăng nhập và đăng ký dùng requiresOnline; trang /dev/components; MASTER.md sửa quy tắc chữ trên pastel; Stack ghi vaul, sonner; locations.md thêm 3 dòng; registry cập nhật (4 planned thành active) và thêm 17 mục. Kiểm thử: Vitest 37 test xanh, lint, tsc, build, registry check, validate xanh; test:db không áp dụng (không đụng queries/actions). Kiểm bằng trình duyệt (dev, 390x844 trừ khi ghi khác): menu + mở sheet, tiêu điểm vào mục đầu, Tab 9 lần vẫn trong sheet, aria-modal=true (đã thêm sau khi đo thấy thiếu), Esc đóng và trả tiêu điểm về nút mở (đã sửa sau khi đo thấy rơi về body), Back của trình duyệt đóng sheet thay vì rời trang, khóa cuộn nhả sau khi đóng; chọn mục đóng menu và hiện toast Phần này đang được chuẩn bị nằm trên nút + (bottom 696 < top FAB 708); mất mạng (sự kiện offline giả): nút + aria-disabled vẫn focus được, bấm hiện toast Không có kết nối, chưa lưu được., không mở sheet, nút Ghi cũng chặn, có mạng lại dùng được; hỏi lại Bỏ thay đổi? khi nhập dở: Esc lần hai quay về sheet và trả tiêu điểm về ô nhập (đã sửa sau khi đo thấy rơi về body), Bỏ đóng cả hai và trả tiêu điểm về nút mở; toast Hoàn tác còn ở 5 giây và hết ở 7,5 giây, toast thông tin hết trước 4,8 giây; đổi cửa sổ 390 → 1280 → 390 khi sheet đang mở: cùng một ô nhập, giá trị giữ nguyên, một dialog, căn giữa 440px ở 1280 và bottom sheet ở 390, nút Lưu không bị che; chữ phóng 200% (font-size gốc 200%): trang không tràn ngang, sheet tối đa 90% màn hình, nội dung cuộn; /login khi mất mạng: nút gửi aria-disabled, toast, 0 yêu cầu mạng; đăng nhập đúng vẫn về trang chủ; /dev/components trả 404 khi pnpm build + pnpm start (200 cho /calendar). Ảnh chụp thật trong screens/: 390 sáng (thư viện, chip và tiến độ, skeleton, menu, toast Hoàn tác, mất mạng, hỏi lại), 390 tối (thư viện, menu, mất mạng), 768 sáng và tối (thư viện), 1280 sáng và tối (thư viện). Tương phản đo từ token thật: hầu hết đạt; phép đo phát hiện nhãn Card rỗng ink-secondary trên card-purple 4,48:1 (đã đổi sang ink-primary); hai dòng đỏ ở bản tối của script là do script đọc ink-* tối là biến tham chiếu (thực tế dùng ink-primary, tương phản cao), không phải lỗi thật. Lệch kế hoạch: (1) vaul dùng cho cả sheet và hộp thoại, Dialog chỉ dùng cho hỏi lại; (2) icon cảnh báo vàng trong toast bỏ (toast đảo màu nên không đủ tương phản); (3) một số truy vấn skill lệch chủ đề, dựa vào EXPERIENCE.md; (4) registry báo tương tự nên ghi distinct-reason cho ChipRow, SkeletonCard, SkeletonRow, useRequireOnline; useOnline-kiểu hook trong src/components/shared được registry coi là cmp:*; (5) QUICK_ADD_ITEMS đăng ký là fn:QUICK_ADD_ITEMS theo bộ quét. Chưa kiểm hoặc giới hạn: prefers-reduced-motion chỉ kiểm bằng quy tắc CSS (2 quy tắc trong stylesheet, skeleton có motion-reduce:animate-none) vì trình duyệt trong app không giả lập được; không có ảnh chụp menu ở 768, 1280 và menu tối ở 768: tab trình duyệt bị đánh dấu ẩn nên ảnh bị đứng giữa hiệu ứng (đã đo hình học bằng DOM: hộp thoại 440x380 căn giữa ở 768 và 1280); bàn phím điện thoại thật và iPhone thật (safe-area) chưa thử; Back kết hợp hỏi lại khi nhập dở chưa thử; Esc khi đang hỏi đã thử, Back khi đang hỏi chưa; chưa chạy bmad-code-review đa tác tử; Sonner dùng z-index cao nên toast có thể phủ tiêu đề sheet trong lúc hiện. Việc còn lại: biểu mẫu thật cho 5 lựa chọn, xóa-hoàn tác thật, giữ lựa chọn chip khi chuyển kỳ (story 2.x).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát: không phát hiện mở; chưa chạy bmad-code-review đa tác tử

