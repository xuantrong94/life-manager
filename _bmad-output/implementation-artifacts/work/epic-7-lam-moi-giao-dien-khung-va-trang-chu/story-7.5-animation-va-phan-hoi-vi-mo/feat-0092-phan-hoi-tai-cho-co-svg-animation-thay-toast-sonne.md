---
id: feat-0092
type: feat
epic: "7"
story: "7.5"
title: "Phản hồi tại chỗ có SVG animation thay toast Sonner"
description: "Giữ API notify*, hiện phản hồi trong khe giữ chỗ dưới tiêu đề trang hoặc trong Sheet, nút Lưu có trạng thái, hàng nháy/thu gọn, Hoàn tác đếm ngược; gỡ sonner."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 8f452a18
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [NFR-2, UX-DR12]
created: 2026-12-06 20:07
closed: 2026-12-07 18:05
closed_by: agent
speckit_dir: specs/090-inline-feedback-replace-toast
---

# feat-0092 — Phản hồi tại chỗ có SVG animation thay toast Sonner

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Giữ API notify*, hiện phản hồi trong khe giữ chỗ dưới tiêu đề trang hoặc trong Sheet, nút Lưu có trạng thái, hàng nháy/thu gọn, Hoàn tác đếm ngược; gỡ sonner.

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
- **Vấn đề:** 233 lời gọi `notify*` hiện toast Sonner nổi ở đáy màn hình, xa nơi vừa thao tác; trên điện thoại toast đè lên tab bar/nút +; lỗi Sheet hiện ở toast trong khi người dùng đang nhìn nút Lưu.
- **Giải pháp đã chốt:** giữ nguyên chữ ký `notifyInfo/notifyError/notifyOffline/notifyUndo/notifyAction` (và `notifyHabitLogSaved`), đổi ruột: đẩy vào một store phản hồi dùng chung (logic của `useInlineFeedback` trong thư viện, chuyển thành store module + `useSyncExternalStore`). `FeedbackSlot` (khe 36px giữ chỗ) đặt dưới tiêu đề mỗi trang; khe trong Sheet đang mở được ưu tiên (khe mount sau cùng hiển thị), Sheet đóng thì khe trang hiện tiếp cùng phản hồi — nên "lưu xong đóng Sheet" vẫn thấy phản hồi ở trang đích. Store ở cấp module nên phản hồi và nút Hoàn tác đi theo khi chuyển trang. Thêm `kind` để chọn glyph: suy từ hàm (Error→error, Offline→offline, Undo→deleted, Action/Info→info) và tham số tùy chọn `notifyInfo(msg, { kind: "success" | "added" | "updated" | "copied" | "undone" })` để nâng dần.
- **Nâng dần tại chỗ:** Sheet chính dùng `FeedbackLabel` trên nút Lưu (`useActionFeedback`), lỗi giữ Sheet mở; danh sách chính dùng `FeedbackRow` (TodoList, TransactionList, NoteList).
- **Phụ thuộc:** dùng `SvgBase`, `Spinner` và token CSS do task 089 (Đưa thư viện SVG animation vào app) đưa vào `src/components/shared/motion-icons/`; làm sau task đó. Người dùng không chọn khai `blocked-by`, nên nếu làm trước thì task này tự chép `SvgBase`/`Spinner` từ thư viện.
- **Ngoài phạm vi:** đổi câu chữ toast; hộp xác nhận nguy hiểm (`ConfirmDangerDialog`) giữ nguyên; `OfflineBanner` giữ nguyên.
- **UX-DR9 / DESIGN.md / MASTER.md:** đổi "toast 'Đã xóa · Hoàn tác' 6 giây" thành "dòng phản hồi tại chỗ 'Đã xóa · Hoàn tác' 6 giây có vòng đếm ngược"; mô tả khe phản hồi, vai trò `status`/`alert`, không cướp focus.
- **Rủi ro:** (1) Trang thiếu khe sẽ không hiện phản hồi — thêm khe cho mọi trang `(site)` và `(auth)`, dev cảnh báo khi có phản hồi mà không khe nào mount. (2) `RoomView`, `RoomJoinSheet` import `sonner` trực tiếp — chuyển sang `notify*`. (3) Khe giữ chỗ thêm 36px dưới tiêu đề mỗi trang: kiểm 390px không đẩy nội dung chính quá thấp. (4) Một vùng live duy nhất được render: tránh đọc lặp khi cả khe Sheet và khe trang cùng mount.
- **AD:** AD-7 token màu; AD-8 chuỗi `*.toasts.*` + `common.*` sẵn có; AD-10 className tên component; không đổi DB, không thư viện mới (gỡ bớt `sonner`).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:notifyInfo, fn:notifyError, fn:notifyOffline, fn:notifyUndo, fn:notifyAction | Phản hồi tại chỗ | Giống: chữ ký và thời gian 4/6 giây; khác: hiện ở khe dưới tiêu đề thay toast, thêm kind | Cần | Mở rộng | Giữ API để 233 lời gọi không phải sửa | Giữ API notify*, đổi nơi hiển thị (Recommended) |
| cmp:AppToaster | Nơi hiện phản hồi | Giống: một phản hồi mỗi lúc; khác: toast nổi đáy màn hình | Không | Tạo mới | Gỡ AppToaster, thay bằng FeedbackSlot đặt dưới tiêu đề | Gỡ sonner + <Toaster> sau task B |
| fn:notifyHabitLogSaved | Phản hồi ghi nhận Thói quen | Giống: kèm Hoàn tác; khác: hiện tại chỗ | Cần | Tái sử dụng | Gọi notifyUndo nên tự đổi theo | notify.ts giữ tên hàm, đổi ruột (Recommended) |
| cmp:OfflineBanner | Báo mất mạng | Giống: báo mất kết nối; khác: banner thường trực, notifyOffline báo thao tác bị chặn | Không | Tái sử dụng | Giữ nguyên banner | Không áp dụng (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- **Thư viện:** chép `feedback.tsx`, `useFeedback.ts` và phần CSS "PHẢN HỒI THAO TÁC" của `design-system/life-manager/svg-animation/` vào `src/components/shared/motion-icons/` và `globals.css`.
- **Store:** `src/lib/feedback-store.ts` (hàm thuần + Vitest): `show(kind, message, {action?, duration?})`, `dismiss`, `pause`, `resume`, `subscribe`, `getSnapshot`; logic lấy từ `useInlineFeedback` (mới thay cũ, 4000/6000ms, out 150ms, tạm dừng giữ thời gian còn lại, Hoàn tác ẩn ngay). Danh sách khe đang mount (id theo thứ tự mount) để chỉ khe sau cùng render.
- **`src/lib/notify.ts`:** giữ tên và chữ ký; gọi store thay `toast()`; thêm tham số tùy chọn `{ kind }` cho `notifyInfo`. Bỏ `createElement(lucide)`.
- **`FeedbackSlot`** (`src/components/shared/FeedbackSlot.tsx`): khe `min-h-9` giữ chỗ, đọc store bằng `useSyncExternalStore`, render `InlineFeedback` khi là khe hiển thị. Đặt dưới tiêu đề mọi trang `(site)` (Trang chủ, Lịch, To-do, Thu chi, Thói quen + chi tiết, Thực đơn + trang con, Ghi chú + chi tiết, Tìm kiếm, Cài đặt, Thêm) và `(auth)`; trong `SheetFooter` của Sheet dùng chung (phía trên nút Lưu).
- **Gỡ:** `AppToaster` khỏi `src/app/layout.tsx`, xóa file; `sonner` khỏi `package.json` (pnpm); `RoomView`, `RoomJoinSheet` đổi `toast` → `notify*`; CSS vị trí toast trong `globals.css`.
- **Nâng dần:** nút Lưu các Sheet chính (TodoSheet, EventSheet, TransactionSheet, BillSheet, BudgetSheet, CategorySheet, WalletSheet, HabitSheet, HabitLogSheet, RecipeSheet, ShoppingItemSheet) dùng `FeedbackLabel` + `useActionFeedback`; lỗi giữ Sheet mở. `FeedbackRow` + `useRowFeedback` ở TodoList, TransactionList, NoteList. Các lời gọi thành công rõ nghĩa thêm `kind` (added/updated/copied/undone).
- **Tài liệu:** epics UX-DR9, DESIGN.md (Phản hồi, Chuyển động), MASTER.md (Toast → Phản hồi tại chỗ), EXPERIENCE.md mục trạng thái.
- Không bảng, không migration; bỏ bớt một phụ thuộc (`sonner`).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0092/](design/feat-0092/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0092/ui-ux-pro-max.md](design/feat-0092/ui-ux-pro-max.md)
- Mã duyệt: `8f452a18` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0092/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 8f452a18 — nguyên văn người dùng: «duyệt 8f452a18» (2026-12-06 20:07)

## 8. Phạm vi và tiêu chí chấp nhận
- Không còn toast Sonner: `sonner` và `AppToaster` đã gỡ; mọi `notify*` hiện trong khe phản hồi dưới tiêu đề trang (390/768/1280).
- Khe cao 36px luôn giữ chỗ: có hay không có phản hồi thì nội dung bên dưới không nhảy.
- Thêm/sửa/xóa trong Sheet: lưu xong Sheet đóng, trang đích hiện phản hồi đúng loại (Đã thêm/Đã lưu…), hàng liên quan nháy nền; xóa thì hàng thu gọn và có "Hoàn tác" 6 giây với vòng đếm ngược.
- Lưu lỗi: Sheet không đóng, nút đổi thành "Thử lại", dòng lỗi `role="alert"` hiện trong Sheet; mất mạng hiện glyph wifi gạch.
- Một phản hồi mỗi lúc, mới thay cũ; rê chuột/focus tạm dừng; chuyển trang thì phản hồi và Hoàn tác đi theo đến hết giờ.
- Trình đọc màn hình đọc phản hồi một lần (status, lỗi là alert), focus không bị cướp; nút Hoàn tác bàn phím dùng được.
- Giảm chuyển động: hiện ngay trạng thái cuối; sáng/tối đúng token; chữ 200% không tràn.
- Câu chữ giữ nguyên chuỗi `*.toasts.*`; UX-DR9, DESIGN.md, MASTER.md cập nhật.

## 9. Checklist
- [x] Chép feedback.tsx, useFeedback.ts và CSS phản hồi vào src
- [x] feedback-store.ts thuần + Vitest (mới thay cũ, hẹn giờ 4/6 giây, tạm dừng, Hoàn tác ẩn ngay, khe sau cùng hiển thị)
- [x] notify.ts gọi store, thêm tham số kind; RoomView và RoomJoinSheet bỏ import sonner
- [x] FeedbackSlot dưới tiêu đề mọi trang (site) và (auth), và trong SheetFooter
- [x] Gỡ AppToaster, sonner và CSS toast
- [x] FeedbackLabel trên nút Lưu các Sheet chính; lỗi giữ Sheet mở
- [x] FeedbackRow ở TodoList, TransactionList, NoteList
- [x] Thêm kind cho các lời gọi thành công rõ nghĩa
- [x] Cập nhật UX-DR9 (epics), DESIGN.md, MASTER.md, EXPERIENCE.md
- [x] Vitest component: FeedbackSlot, InlineFeedback role, FeedbackLabel bề rộng ổn định
- [x] Kiểm trình duyệt 390/768/1280 sáng và tối, giảm chuyển động, bàn phím, trình đọc màn hình, chữ 200%; ảnh vào design/<id>/screens/
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:FEEDBACK_MS
+ fn:FEEDBACK_ACTION_MS
+ fn:FEEDBACK_OUT_MS
+ fn:showFeedback
+ fn:dismissFeedback
+ fn:pauseFeedback
+ fn:resumeFeedback
+ fn:allocateFeedbackSlotId
+ fn:registerFeedbackSlot
+ fn:subscribeFeedback
+ fn:getFeedbackSnapshot
+ fn:getFeedbackServerSnapshot
+ fn:resetFeedbackStore
+ fn:ROW_FLASH_MS
+ fn:flashRow
+ fn:markRowRemoving
+ fn:clearRow
+ fn:getRowState
+ fn:useRowFeedbackState
+ fn:useRowFeedbackStates
+ fn:resetRowFeedbackStore
+ fn:getFeedbackElapsed
+ fn:latestFeedbackId
+ fn:claimAnnouncement
+ fn:saveLabelState
+ fn:runRowRemoval
+ cmp:FEEDBACK_SLOT_PRIORITY
+ cmp:FeedbackSlot
+ cmp:SaveButtonLabel
+ cmp:FeedbackGlyph
+ cmp:CountdownRing
+ cmp:InlineFeedback
+ cmp:FeedbackLabel
- cmp:FeedbackRow
- cmp:useActionFeedback
- cmp:useRowFeedback
~ fn:notifyInfo
~ fn:notifyError
~ fn:notifyOffline
~ fn:notifyUndo
~ fn:notifyAction
- cmp:AppToaster

## 11. Nhật ký task
- 2026-12-06 20:07 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-06 20:43 · started · ready → in-progress
- 2026-12-07 07:40 · review · in-progress → review
- 2026-12-07 18:04 · note · Code review 5 lớp (Blind Hunter, Edge Case, Verification Gap, Acceptance Auditor, UI Conventions). Đã vá: Hoàn tác chạy hai lần; treo khi gỡ khe lúc tạm dừng; vòng đếm ngược khởi động lại khi đổi khe; SaveButtonLabel báo lỗi sai nguồn (chỉ tính lỗi sau khi lần lưu bắt đầu, có helper thuần + test); live region cố định đọc một lần; phản hồi nổi khi khe khuất; xóa ném lỗi làm hàng kẹt (runRowRemoval), dọn trạng thái sau xóa, hàng đang xóa thu gọn + inert; khe cho NoteEditor, AuthShell; skeleton giữ chỗ đúng vị trí (bỏ FeedbackSlot trong vùng aria-busy); khe ở hàng ngang Thu chi/Đi chợ; nút Hoàn tác 36/44px, nowrap; CSS dùng class lm-* thay class nhận diện (AD-10); root class FinancePageHeader, SettingsPage, TodoRow, TodoSheet, ProfileForm, SaveButtonLabel; aria-busy 9 nút Lưu; kind cho EventSheet, BillSheet, RecipeSheet, QuoteSheet, HabitItemSheet, QuickEventInput; lỗi HealthProfileForm thành notifyError; notifyAction dùng FEEDBACK_MS, không vòng; UX-DR10, đặc tả Thực đơn, chữ ký registry; gỡ FeedbackRow/useActionFeedback/useRowFeedback không dùng; test bổ sung. Bác bỏ: phản hồi mới khi đang rê chuột bỏ tạm dừng (thấp), vị trí khe giữa tiêu đề và mô tả ở vài trang (thẩm mỹ). Hoãn: xem deferred-work.md.
- 2026-12-07 18:05 · done · Phản hồi tại chỗ thay toast Sonner: khe phản hồi dưới tiêu đề trang và trong Sheet, glyph SVG theo loại, Hoàn tác có vòng đếm ngược, nút Lưu có trạng thái, hàng nháy/thu gọn; gỡ gói sonner (feat-0092)

## 12. Kết quả và Report
## Đã làm
- Thay toast Sonner bằng phản hồi tại chỗ: store module `src/lib/feedback-store.ts` (mới thay cũ, 4 giây/6 giây có Hoàn tác, tạm dừng khi rê chuột/focus, bấm hành động một lần, đổi khe không mất phản hồi, không treo khi gỡ khe lúc tạm dừng) và `src/lib/notify.ts` giữ nguyên tên/chữ ký, thêm `{ kind }` cho glyph.
- `FeedbackSlot`: khe giữ chỗ 36px dưới tiêu đề mọi trang chính (Trang chủ, Lịch, To-do, Thu chi, Thói quen + chi tiết, Thực đơn + trang con, Ghi chú + soạn, Tìm kiếm, Cài đặt, Thêm), khe trong Sheet đang mở (ưu tiên cao hơn), khe dự phòng ở AppShell và AuthShell. Vùng live cố định đọc mỗi phản hồi một lần (lỗi/mất mạng là alert). Khe đã cuộn khuất thì phản hồi nổi lên trên tab bar. Vòng đếm ngược chỉ ở Hoàn tác, chạy tiếp khi đổi khe.
- `SaveButtonLabel` cho nút Lưu của 11 Sheet (Lưu → Đang lưu → Thử lại khi chính lần lưu đó lỗi), có `aria-busy`.
- `row-feedback-store`: hàng Việc, Giao dịch vừa thêm/sửa nháy nền; thẻ Ghi chú nháy khi Hoàn tác; hàng đang xóa thu gọn + `inert`, lỗi (kể cả ném lỗi) thì hiện lại (`runRowRemoval`).
- Gán loại glyph cho phản hồi thành công (đã thêm, đã lưu, đã cập nhật, đã sao chép, đã hoàn tác, đã xóa); lỗi hồ sơ sức khỏe chuyển sang `notifyError`.
- Gỡ `AppToaster`, gói `sonner`, CSS vị trí toast; `RoomView`, `RoomJoinSheet` chuyển sang `notify*`.
- Skeleton có khối giữ chỗ 36px đúng vị trí khe của trang đã tải.
- Tài liệu: UX-DR9, UX-DR10 (epics), DESIGN.md (Phản hồi thao tác), EXPERIENCE.md, MASTER.md, đặc tả Thực đơn.

## Kiểm thử
- Vitest 432/432 (thêm `tests/unit/feedback.test.ts` 27 test: store, ưu tiên khe, tạm dừng/gỡ khe, bấm hai lần, đếm ngược nối tiếp, đọc một lần, notify, `saveLabelState`, `runRowRemoval`, row store, InlineFeedback role, FeedbackLabel).
- `tsc`, `eslint` đạt; `pnpm build` đạt.
- Playwright (tài khoản thử localhost, 390px): thêm Việc qua Sheet → Sheet đóng, trang hiện "Đã thêm việc" glyph added, hàng nháy; lưu khi mất mạng → khe Sheet `role="alert"`, Sheet giữ nguyên, bề rộng nút không đổi; xóa hàng cuối danh sách đã cuộn → hàng thu gọn, phản hồi "Đã xóa · Hoàn tác" nổi trong màn hình; bấm Hoàn tác → hàng trở lại (10 → 11); không lỗi JS.
- Ảnh: `design/feat-0092/screens/` (390/768/1280 × sáng/tối cho /todo, /notes; phản hồi thêm và phản hồi nổi ở 390).

## Lệch kế hoạch
- Không dùng `FeedbackRow` + `useRowFeedback` trong app mà dùng `row-feedback-store` (trạng thái hàng dùng chung giữa Sheet, menu hàng và danh sách); `useActionFeedback` thay bằng `SaveButtonLabel` đọc store. Ba mục kia gỡ khỏi `src`, giữ ở thư viện demo.
- Khi mất mạng, nút có `requiresOnline` chặn trước nên không có lần lưu nào; nút Lưu giữ chữ "Lưu", phản hồi mất mạng hiện ở khe Sheet.
- Nút hành động trong viên phản hồi là `<button>` thuần của thư viện (ngoại lệ AD-10, ghi trong DESIGN.md).

## Việc còn lại
- Xem `deferred-work.md` (feat-0092).

### Kết quả code-review
Xanh (0 phát hiện mở). 5 lớp review; đã vá toàn bộ phát hiện có thật (store: Hoàn tác một lần, không treo khi gỡ khe, đếm ngược nối tiếp; nút Lưu chỉ báo lỗi của chính lần lưu; live region đọc một lần; phản hồi nổi khi khe khuất; xóa lỗi/ném lỗi hiện lại hàng, thu gọn + inert; khe NoteEditor/AuthShell; skeleton giữ chỗ; AD-10; vùng chạm Hoàn tác; kind; tài liệu; test bổ sung); 2 bác bỏ có lý do; 5 mục hoãn ghi deferred-work.md

