---
id: feat-0091
type: feat
epic: "7"
story: "7.5"
title: "Đưa thư viện SVG animation vào app: 12 icon động và Spinner chung"
description: "Chuyển thư viện SVG animation đã duyệt vào src/components/shared/motion-icons, áp dụng 12 icon động ở checkbox, Thói quen, hóa đơn, đồng hồ, nút +, Sáng/Tối, Ghi chú và Spinner chung."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 09e678b7
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [NFR-2, UX-DR12]
created: 2026-12-06 20:06
closed: 2026-12-06 20:43
closed_by: agent
speckit_dir: specs/089-svg-micro-animations
---

# feat-0091 — Đưa thư viện SVG animation vào app: 12 icon động và Spinner chung

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Chuyển thư viện SVG animation đã duyệt vào src/components/shared/motion-icons, áp dụng 12 icon động ở checkbox, Thói quen, hóa đơn, đồng hồ, nút +, Sáng/Tối, Ghi chú và Spinner chung.

## 2. Yêu cầu thô
nâng cấp phiên bản sử dụng hệ thống icon riêng và svg animation, hãy tổng hợp các vị trí nên được áp dụng

tạo các svg animation trước

bổ sung các animation hoạt ảnh khi lưu thông tin, update, ... chuẩn bị thay cho toast, đây là thư viện, chưa phải là task

tạo task thay thế

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Phạm vi đợt SVG animation đầu tiên: làm cả 12 vị trí trong một task, hay chia nhỏ? | Cả 12 vị trí |
| 1 | Phụ thuộc và rủi ro | SVG animation nên dựng bằng cách nào? | CSS trước, framer khi cần (Recommended) |
| 1 | Duyệt thiết kế | Hình vẽ SVG lấy từ đâu khi chưa đổi hệ icon? | Vẽ hình mới luôn |
| 1 | Phụ thuộc và rủi ro | Cập nhật DESIGN.md thế nào để không lệch luật? | Thêm mục trong cùng task (Recommended) |
| 2 | Tái sử dụng registry | Thay Loader2/LoaderCircle (20 chỗ animate-spin) bằng Spinner mới ở đâu? | Toàn bộ 20 chỗ (Recommended) |
| 2 | Bố cục | Vòng tiến độ ghi nhận Thói quen đặt ở đâu? | Thay nút check ở hàng Hôm nay (Recommended) |
| 2 | Lỗi và ca biên | Khi thao tác lỗi hoặc bị hoàn lại (mất mạng, Server Action lỗi, bấm Hoàn tác), animation xử lý thế nào? | Chạy ngược về trạng thái cũ (Recommended) |
| 2 | Kiểm thử | Kiểm thử cho task này gồm gì? | Vitest component (Recommended) |
| 3 | Duyệt thiết kế | Phong cách nét cho bộ hình mới (12 icon động)? | Nét mảnh 1.75, đầu bo tròn (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Trạng thái chờ/lỗi/rỗng và bố cục: xác nhận các luật sau? | Không animation ở error/skeleton/rỗng, Kích thước icon cố định, không xê dịch bố cục, Sparkles chỉ chạy khi AI đang xử lý |
| 3 | Truy cập | Truy cập và sáng/tối: xác nhận? | SVG aria-hidden, nhãn nằm trên nút, Màu qua currentColor/token, Reduced-motion: hiện ngay trạng thái cuối |
| 3 | Chế độ sáng tối | Màu của icon ở chế độ tối và forced-colors lấy từ đâu? | Màu qua currentColor/token |
| 3 | Dữ liệu và cách ly người dùng | Task không đổi DB/Server Action, không thêm thư viện; đồng ý ghi 'Dữ liệu và cách ly người dùng: Không áp dụng'? | Không áp dụng: chỉ đổi giao diện, không đổi DB hay Server Action (người dùng chọn "Đồng ý (Recommended)") |
| 4 | Phạm vi và loại trừ | Task thay thế bao gồm những phần nào của thư viện? | Chia 2 task (Recommended) |
| 4 | Bố cục | Khi thao tác đóng Sheet/chuyển trang ngay sau khi lưu (không còn chỗ hiện tại chỗ), phản hồi hiện ở đâu? | InlineFeedback ở trang đích (Recommended) |
| 4 | Lỗi và ca biên | Lỗi (notifyError, 105 chỗ) xử lý thế nào? | Tại chỗ: nút Thử lại + dòng role=alert (Recommended) |
| 4 | Tái sử dụng registry | Thay theo cách nào để ít rủi ro? | Giữ API notify*, đổi nơi hiển thị (Recommended) |
| 5 | Bố cục | Khe phản hồi (InlineFeedback) của mỗi trang đặt ở đâu? | Ngay dưới tiêu đề trang, giữ chỗ (Recommended) |
| 5 | Lỗi và ca biên | Ca biên: đang đếm ngược Hoàn tác mà người dùng chuyển trang thì sao? | Phản hồi đi theo sang trang mới (Recommended) |
| 5 | Tái sử dụng registry | Registry: dùng lại và gỡ những gì? | notify.ts giữ tên hàm, đổi ruột (Recommended), Gỡ sonner + <Toaster> sau task B, BudgetGauge dùng GaugeArc, gỡ lm-gauge-draw, Checkbox shadcn dùng CheckDraw cho mọi nơi |
| 5 | Kiểm thử | Kiểm thử cho hai task? | Vitest component + hook (Recommended) |
| 6 | Duyệt thiết kế | Đã xem mockup (trang To-do và thư viện 12 icon + phản hồi). Duyệt thiết kế? | Duyệt cả hai mockup |
| 6 | Nội dung chữ | Chuỗi cho phản hồi lấy từ đâu? | Dùng lại *.toasts.* trong vi.ts (Recommended) |
| 6 | Tài nguyên và banner | Task có cần ảnh, banner hay tài nguyên ngoài không? | Không áp dụng: toàn bộ là SVG nội tuyến trong component, OfflineBanner giữ nguyên (người dùng chọn "Không áp dụng (Recommended)") |
| 6 | Phụ thuộc và rủi ro | Phụ thuộc và rủi ro: xác nhận các điểm sau? | DESIGN.md + MASTER.md cập nhật trong mỗi task |

## 4. Phân tích và gợi ý
- **Vấn đề:** chuyển trạng thái (tick, ghi nhận, trả hóa đơn, lưu, bật/tắt) hiện đổi tức thì bằng icon lucide tĩnh; chờ tải dùng `Loader2`/`LoaderCircle` + `animate-spin` rải rác ~20 chỗ; đồng hồ ngân sách có keyframe riêng `lm-gauge-draw`.
- **Giải pháp đã chốt:** chuyển thư viện đã dựng và duyệt ở `design-system/life-manager/svg-animation/` (icons.tsx, SvgBase.tsx, Spinner.tsx, svg-motion.css) vào app, rồi thay ở 12 vị trí + Spinner. Trạng thái lấy từ props, nên lỗi/Hoàn tác chỉ cần đổi props là nét chạy ngược. Hình là bộ nét mới (lưới 24, nét 1.75, đầu bo tròn) đã duyệt qua mockup.
- **Ngoài phạm vi:** thay toast (task 090, dùng `feedback.tsx`/`useFeedback.ts` của cùng thư viện); đổi toàn bộ hệ icon lucide; icon điều hướng, thẻ Dashboard, Danh mục/Thói quen lưu ở DB.
- **DESIGN.md / MASTER.md:** thêm mục "SVG animation vi mô" trong phần Chuyển động (danh sách vị trí, token 150/200/250ms, chỉ Spinner và Sparkles khi AI chạy được lặp, giảm chuyển động hiện trạng thái cuối); ngoại lệ ở luật "một họ lucide": bộ nét riêng cho icon động, cùng độ dày 1.75; MASTER Motion dial ghi rõ phản hồi vi mô.
- **Rủi ro:** (1) Radix Checkbox Indicator mặc định unmount khi bỏ tick — cần `forceMount` để nét xóa ngược; kiểm mọi nơi dùng `ui/checkbox` (TodoCheckbox, CalendarTypeChips, RecipeFilterSheet…). (2) Test/e2e tìm icon lucide theo class (`lucide-loader`) hoặc `animate-spin` phải cập nhật. (3) Hình mới đứng cạnh lucide còn lại — giữ nét 1.75 để không lệch. (4) `transition` trên thuộc tính SVG `r` không chạy ở Safari cũ: trạng thái cuối vẫn đúng.
- **AD:** AD-7 chỉ token màu (`currentColor`, `--accent`, `--danger`…); AD-8 nhãn Spinner/trạng thái từ `vi.ts`; AD-10 className gốc mang tên component (SvgBase đã làm); không thư viện mới, không đổi DB.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:BudgetGauge | Cung đồng hồ dùng GaugeArc | Giống: cung vẽ một lần 250ms; khác: keyframe riêng lm-gauge-draw | Cần | Mở rộng | Giữ BudgetGauge, chỉ thay phần SVG và gỡ keyframe riêng | BudgetGauge dùng GaugeArc, gỡ lm-gauge-draw |
| cmp:TodoCheckbox | Nét ✓ tự vẽ khi tick | Giống: hộp kiểm Việc trên shadcn Checkbox; khác: thêm animation | Cần | Tái sử dụng | Đổi ở ui/checkbox nên TodoCheckbox tự hưởng, không sửa logic | Checkbox shadcn dùng CheckDraw cho mọi nơi |
| cmp:MotionProvider | Chuyển động icon | Giống: tôn trọng giảm chuyển động; khác: MotionProvider bọc framer-motion, icon mới dùng CSS | Không | Tái sử dụng | Giữ nguyên; icon động không cần framer | CSS trước, framer khi cần (Recommended) |
| cmp:Skeleton | Chỉ báo đang tải | Giống: trạng thái chờ; khác: Skeleton giữ chỗ nội dung, Spinner cho nút/thao tác | Không | Tạo mới | Spinner chưa có trong registry; Skeleton giữ nguyên | Toàn bộ 20 chỗ (Recommended) |
| cmp:ThemeToggle, cmp:QuickAddButton, cmp:NoteEditor, cmp:HabitToday | Gắn icon động | Giống: giữ hành vi; khác: icon tĩnh → động | Cần | Mở rộng | Chỉ thay icon, logic giữ nguyên | Cả 12 vị trí |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- **Chuyển thư viện:** chép `design-system/life-manager/svg-animation/components/{SvgBase.tsx,icons.tsx,Spinner.tsx}` vào `src/components/shared/motion-icons/` (+ `index.ts`); phần `svg-motion.css` dành cho 12 icon + Spinner gộp vào `src/app/globals.css` (giữ token `--lm-svg-*`). `feedback.tsx`, `useFeedback.ts` và phần CSS phản hồi để task 090. Thư mục `design-system/…/svg-animation` giữ làm demo/nguồn thiết kế.
- **Checkbox (`src/components/ui/checkbox.tsx`):** Root giữ viền/nền như cũ; Indicator `forceMount` render nét ✓ tự vẽ (tách `CheckTick` từ `CheckDraw`: path ✓ + `drawProps(16, checked)`, màu `--on-accent`), ẩn khi unchecked bằng dashoffset. Áp dụng cho mọi nơi dùng `ui/checkbox`.
- **Vị trí áp dụng:**
  - `HabitToday`: nút ghi nhận hàng Hôm nay dùng `ProgressRing` (value = tiến độ Kỳ, done khi đạt chỉ tiêu), 28–30px trong vùng chạm 44px.
  - `BillList`, `TodoTodayBlock`: dòng hóa đơn dùng `PaidBadge paid`.
  - `BudgetGauge`: dùng `GaugeArc`; gỡ `@keyframes lm-gauge-draw` và `.motion-gauge-arc` khỏi `globals.css`.
  - `QuickAddButton`: `PlusClose open={sheetOpen}`.
  - `ThemeToggle`: `SunMoon dark`.
  - `NoteEditor`: `SaveStatus` thay `CloudCheck`/`CloudOff`/`LoaderCircle`, chữ trạng thái giữ trong vùng `aria-live` hiện có.
  - `RandomQuoteCard`, `ShoppingListView`, `RoomView`: `RefreshSpin turns`.
  - `ChevronToggle`: `ui/accordion.tsx`, `CalorieCard`, `IngredientCalorie`, `HabitItems`, `Segmented`.
  - `PinIcon`: `NoteRowMenu`, `NoteEditor`; `EyeIcon`: `PasswordField`, `WalletList`, `CategoryList`.
  - `SparklesBusy busy`: `AiDraftSheet`, `DishSuggest`, `PlanCreateSheet` (chỉ khi AI đang chạy).
  - `Spinner`: 18 file đang có `animate-spin` (auth-form, NoteEditor, NoteFilters, RoomView, PlanCreateSheet, RoomJoinSheet, RecipeDetail, HealthProfileForm, AiDraftSheet, RecipeSheet, DishSuggest, ShoppingListView, ConfirmDangerDialog, ShoppingListSheet, ShoppingItemSheet, RecipeLibrary, RecipeImportPanel, MealPlanView); nhãn `t("common.loading")` khi đứng một mình, trong nút có chữ thì không nhãn + `aria-busy`.
- **i18n:** dùng lại chuỗi sẵn có; thêm `common.loading` nếu chưa có.
- **Tài liệu:** DESIGN.md mục Chuyển động + luật icon; MASTER.md Motion và Anti-patterns.
- Không bảng, không migration, không thư viện mới; `lucide-react` giữ cho icon tĩnh.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0091/](design/feat-0091/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0091/ui-ux-pro-max.md](design/feat-0091/ui-ux-pro-max.md)
- Mã duyệt: `09e678b7` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0091/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 09e678b7 — nguyên văn người dùng: «duyệt 09e678b7» (2026-12-06 20:06)

## 8. Phạm vi và tiêu chí chấp nhận
- Tick/bỏ tick Việc (và mọi checkbox shadcn): nền đổi 150ms, nét ✓ tự vẽ 200ms; bỏ tick nét xóa ngược; lỗi/mất mạng hoàn lại thì nét chạy ngược.
- Hàng Hôm nay của Thói quen: vòng đầy dần theo tiến độ Kỳ, đạt chỉ tiêu thì ✓ vẽ sau 150ms; Hoàn tác thì vòng lùi về.
- Hóa đơn đánh dấu đã trả: huy hiệu đổi accent + ✓ tự vẽ (BillList, TodoTodayBlock).
- BudgetGauge vẽ cung một lần 250ms bằng GaugeArc; keyframe `lm-gauge-draw` không còn trong `globals.css`.
- Nút + xoay 135° thành × khi QuickAddSheet mở; ThemeToggle đổi Sun ↔ Moon; NoteEditor hiện đang lưu/đã lưu/mất mạng bằng SaveStatus.
- RefreshSpin xoay một vòng mỗi lần bấm; chevron xoay 180°; ghim/ẩn hiện vẽ vạch chéo; Sparkles chỉ lấp lánh khi AI đang chạy.
- Không còn `animate-spin` + `Loader2`/`LoaderCircle` trong `src`; Spinner đứng một mình có `role="status"` + nhãn.
- Bật giảm chuyển động: mọi icon hiện ngay trạng thái cuối, Spinner đứng yên, không gì kẹt `opacity: 0`.
- Icon kích thước cố định, không xê dịch bố cục; sáng/tối/forced-colors đúng màu token; SVG `aria-hidden`, nhãn trên nút.
- Không animation ở error.tsx, skeleton, trạng thái rỗng; không hiệu ứng thưởng.
- DESIGN.md và MASTER.md có mục SVG animation vi mô và ngoại lệ bộ nét riêng.

## 9. Checklist
- [x] Chép SvgBase, icons, Spinner vào src/components/shared/motion-icons/ và gộp CSS 12 icon + Spinner vào globals.css
- [x] ui/checkbox: Indicator forceMount + nét ✓ tự vẽ; rà TodoCheckbox, CalendarTypeChips, các bộ lọc dùng checkbox
- [x] HabitToday dùng ProgressRing; BillList và TodoTodayBlock dùng PaidBadge
- [x] BudgetGauge dùng GaugeArc; gỡ lm-gauge-draw và .motion-gauge-arc
- [x] QuickAddButton PlusClose, ThemeToggle SunMoon, NoteEditor SaveStatus
- [x] RefreshSpin, ChevronToggle, PinIcon, EyeIcon, SparklesBusy ở các vị trí trong tech
- [x] Spinner thay toàn bộ animate-spin + Loader2/LoaderCircle (18 file); nhãn từ vi.ts
- [x] Cập nhật DESIGN.md (Chuyển động, luật icon) và MASTER.md
- [x] Vitest: data-state theo props, drawProps ẩn/hiện, Spinner role=status khi có nhãn, clamp01
- [x] Rà và sửa test/e2e đang tìm icon lucide hoặc animate-spin
- [x] Kiểm trình duyệt 390/768/1280 sáng và tối, giảm chuyển động, bàn phím, chữ 200%; ảnh vào design/<id>/screens/
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:SvgBase
+ cmp:CheckDraw
+ cmp:ProgressRing
+ cmp:PaidBadge
+ cmp:GaugeArc
+ cmp:PlusClose
+ cmp:SunMoon
+ cmp:SaveStatus
+ cmp:RefreshSpin
+ cmp:ChevronToggle
+ cmp:PinIcon
+ cmp:EyeIcon
+ cmp:SparklesBusy
+ cmp:Spinner
~ cmp:BudgetGauge
~ cmp:TodoCheckbox
~ cmp:HabitToday
~ cmp:QuickAddButton
~ cmp:ThemeToggle
~ cmp:NoteEditor
+ cmp:CheckTick
+ cmp:drawProps
+ cmp:clamp01

## 11. Nhật ký task
- 2026-12-06 20:06 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-06 20:20 · started · ready → in-progress
- 2026-12-06 20:31 · note · Kiểm trình duyệt: 390/768/1280 sáng tối (ảnh trong screens/), giảm chuyển động (Playwright reducedMotion: transition 0, nét ✓ hiện ngay), bàn phím Space trên checkbox. Chữ 200% chưa kiểm riêng; icon cố định kích thước không đổi bố cục. Tài khoản thử feat0091-e2e-20261206@example.com trên localhost.
- 2026-12-06 20:41 · note · Code review (5 lớp: Blind Hunter, Edge Case, Verification Gap, Acceptance Auditor, UI Conventions): đã sửa — vòng Thói quen vào nút ghi nhận + skeleton; RefreshSpin xoay thật ở Đi chợ/Phòng; aria-busy cho nút có Spinner, nhãn Spinner ô tìm Ghi chú; PaidBadge intro; SunMoon không chạy lúc mount, đổi prop showMoon; nút 'Thêm nhanh' có chữ giữ dấu +; GaugeArc fill-mode backwards; forced-colors cho CheckTick; EyeIcon dùng transform; token spin/twinkle; CSS bọc @layer components; 2 chevron còn sót; root class AD-10; MASTER.md anti-patterns/dial; DESIGN.md dòng hóa đơn, cung đồng hồ, vòng lặp, easing; bỏ phần đổi định dạng Prettier lẫn vào diff; test CheckTick/GaugeArc. Bác bỏ: indeterminate checkbox (không nơi dùng), targetValue ≤ 0 (validate chặn), SvgBase root (cố ý), SaveStatus mount theo nhánh (vẫn có hoạt ảnh vẽ khi mount), PlanCreateSheet SparklesBusy (không có AI, lỗi ở spec). Hoãn: test tích hợp chiều prop, thử iOS Safari.
- 2026-12-06 20:42 · review · in-progress → review
- 2026-12-06 20:43 · done · Thư viện SVG animation vi mô vào app: nét ✓ tự vẽ cho checkbox, vòng tiến độ Thói quen, huy hiệu hóa đơn đã trả, đồng hồ ngân sách, nút + xoay ×, Sáng/Tối, trạng thái lưu Ghi chú, chevron, ghim/ẩn hiện, AI đang chạy và Spinner chung (feat-0091)

## 12. Kết quả và Report
## Đã làm
- Đưa thư viện SVG animation vào `src/components/shared/motion-icons/` (`SvgBase`, 13 icon, `Spinner`) và CSS vào `globals.css` (bọc `@layer components`, token `--lm-svg-fast/base/slow/spin/twinkle`, mọi chuyển động trong `prefers-reduced-motion: no-preference`, có `forced-colors`). Nguồn chuẩn là `globals.css`; `design-system/life-manager/svg-animation/` là bản demo đồng bộ.
- `ui/checkbox`: Indicator `forceMount` + `CheckTick` (nét ✓ tự vẽ, bỏ tick xóa ngược) cho mọi checkbox shadcn.
- Thói quen Hôm nay: `ProgressRing` nằm trong nút ghi nhận chính (Đánh dấu / +15 phút / +1), màu theo chữ nút; skeleton nút rộng ra tương ứng.
- Hóa đơn: `PaidBadge` ở dòng hóa đơn Dashboard (`paid={item.done}`) và nhóm Đã trả của BillList (`intro` vẽ ✓ khi hàng vừa chuyển nhóm).
- `BudgetGauge` dựng trên `GaugeArc` (giữ `role="img"` + nhãn); gỡ `lm-gauge-draw`, `.motion-gauge-arc`.
- `PlusClose` cho nút + tròn (nút có chữ "Thêm nhanh" giữ dấu +), `SunMoon` cho ThemeToggle (không chạy chuyển động ở lần đồng bộ đầu), `SaveStatus` cho NoteEditor, `RefreshSpin` (Câu khác, làm mới Danh sách đi chợ, đổi mã mời Phòng), `ChevronToggle` (accordion, CalorieCard, IngredientCalorie, HabitItems, Segmented, TransactionSheet, nhóm Đã mua), `PinIcon`, `EyeIcon`, `SparklesBusy` (AiDraftSheet, DishSuggest).
- `Spinner` thay toàn bộ `Loader2`/`LoaderCircle` + `animate-spin` (16 file); nút chứa Spinner có `aria-busy`; Spinner đứng một mình ở ô tìm Ghi chú có `role="status"` + `common.loading`.
- Root className theo AD-10 cho các component vừa sửa (PasswordField, SegmentDropdownButton, AuthForm, FabTrigger, RecipeImportFooter).
- DESIGN.md (luật icon, mục "SVG animation vi mô", dòng hóa đơn, cung đồng hồ, giảm chuyển động) và MASTER.md (Style, Motion, dial, Anti-patterns).

## Kiểm thử
- Vitest 405/405 (thêm `tests/unit/motion-icons.test.ts` 16 test: data-state, drawProps, clamp01, ProgressRing, GaugeArc tỉ lệ, PaidBadge intro, instant, tone, Spinner role, Checkbox + CheckTick checked/unchecked).
- `tsc`, `eslint` đạt; `pnpm build` đạt.
- Trình duyệt (tài khoản thử localhost): tick/bỏ tick Việc (nét ✓ 200ms), nút + xoay 135°, vòng Thói quen 1/3, SunMoon; Playwright `reducedMotion: reduce` → transition ≈ 0, trạng thái cuối hiện ngay; phím Space trên checkbox; chữ 200% ở 390px không tràn ngang (/todo, /habits).
- Ảnh 390/768/1280 × sáng/tối: `design/feat-0091/screens/` (`-1` = /todo, `-2` = /habits).

## Lệch kế hoạch
- `PlanCreateSheet` không có luồng AI (chỉ tạo thực đơn), nên không gắn `SparklesBusy`; dùng `Spinner`. Mục này trong tech là nhầm.
- `Spinner` tự viết thay `spinner` của shadcn vì bản shadcn là `Loader2` + `animate-spin` (ghi trong DESIGN.md).
- `SvgBase` không mang tên riêng trên root mà mang tên icon dùng nó (thiết kế cố ý).

## Việc còn lại
- Xem `deferred-work.md` (feat-0091): test tích hợp chiều prop, thử iOS Safari thật.
- feat-0092 (thay toast) dùng tiếp `motion-icons`.

### Kết quả code-review
Xanh (0 phát hiện mở). 5 lớp review (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, UI Conventions); đã vá toàn bộ phát hiện có thật (vòng Thói quen trong nút ghi nhận, RefreshSpin thật, aria-busy, nhãn Spinner, PaidBadge intro, SunMoon không chạy lúc mount, @layer, forced-colors, root class AD-10, tài liệu, test bổ sung, bỏ đổi định dạng thừa); 5 phát hiện bị bác bỏ có lý do; 2 mục hoãn ghi vào deferred-work.md

