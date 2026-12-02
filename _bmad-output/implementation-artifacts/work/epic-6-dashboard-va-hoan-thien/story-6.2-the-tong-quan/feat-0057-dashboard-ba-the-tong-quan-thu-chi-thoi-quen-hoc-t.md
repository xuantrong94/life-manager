---
id: feat-0057
type: feat
epic: "6"
story: "6.2"
title: "Dashboard: ba thẻ tổng quan Thu chi, Thói quen (Học tập), Thực đơn qua getSummary"
description: "Ba thẻ pastel Thu chi, Thói quen, Thực đơn lấy số liệu từ getSummary(userId) của từng feature gọi song song; thẻ rỗng hiện Chưa có dữ liệu kèm liên kết; Thực đơn ưu tiên Phòng."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 6f90df32
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-5]
phu: []
created: 2026-12-02 17:47
closed: 2026-12-02 18:03
closed_by: agent
speckit_dir: specs/056-dashboard-home
---

# feat-0057 — Dashboard: ba thẻ tổng quan Thu chi, Thói quen (Học tập), Thực đơn qua getSummary

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Ba thẻ pastel Thu chi, Thói quen, Thực đơn lấy số liệu từ getSummary(userId) của từng feature gọi song song; thẻ rỗng hiện Chưa có dữ liệu kèm liên kết; Thực đơn ưu tiên Phòng.

## 2. Yêu cầu thô
Epic 6 — Dashboard (Story 6.1–6.4, FR-4–7): trang chủ có lời chào theo giờ và ngày, thẻ tổng quan, To-do hôm nay và Lịch tháng thu gọn. Yêu cầu thô: "làm epic trang chủ trước" (làm trước Ghi chú 5.4–5.6); người dùng chốt: "chỉ hiện thông tin đã có, tính năng nào chưa có thì chưa hiển thị ở dashboard, giai đoạn sau mỗi tính năng sẽ bổ sung task phụ để cập nhật dashboard".

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Epic 6 phụ thuộc Epic 1–5 mà Ghi chú chưa làm. Làm Dashboard bây giờ thì phạm vi thế nào? | chỉ hiện thông tin đã có, tính năng nào chưa có thì chưa hiển thị ở dashboard, giai đoạn sau mỗi tính năng sẽ bổ sung task phụ để cập nhật dashboard |
| 1 | Dữ liệu và cách ly người dùng | Thẻ Thực đơn lấy dữ liệu từ đâu, nay đã có Phòng? | Theo chế độ đang dùng: ưu tiên Phòng nếu có, không thì Riêng tư (Recommended) |
| 1 | Nội dung chữ | Lời chào dùng tên người dùng và mốc giờ nào? | "Chào buổi sáng, <tên>" theo múi giờ người dùng (Recommended) |
| 1 | Tái sử dụng registry | Dashboard cần dữ liệu tổng hợp mỗi khu vực: cách gọi? | Mỗi feature xuất getSummary(userId); Dashboard gọi song song (Recommended) |
| 2 | Phạm vi và loại trừ | Làm 6.1–6.4 trong một task, chỉ hiển thị khối/thẻ của tính năng đã có; Ghi chú và 6.5+ để sau? | Đúng, một task 6.1–6.4, chưa có thẻ Ghi chú (Recommended) |
| 2 | Lỗi và ca biên | Khối To-do hôm nay hiển thị tối đa bao nhiêu Việc? | Tối đa 8 Việc, còn lại 'Xem tất cả' sang /todo (Recommended) |
| 2 | Phạm vi và loại trừ | Khối Lịch tháng thu gọn hiển thị dấu thế nào? | Lưới 42 ô thu gọn, chấm màu theo loại Mục lịch; chạm ngày mở /calendar ở ngày đó (Recommended) |
| 2 | Kiểm thử | Kiểm thử Dashboard theo cách nào? | Vitest lời chào + test:db getSummary + trình duyệt (Recommended) |
| 3 | Bố cục | Lưới thẻ và bố cục Dashboard khi mới có 3 thẻ? | Đúng EXPERIENCE: điện thoại xếp dọc; tablet thẻ rồi hai cột Lịch/To-do; desktop thẻ rồi Lịch trái + To-do phải (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Khi một khối tải chậm hoặc lỗi? | Mỗi khối có skeleton riêng và khung lỗi riêng có 'Thử lại' (Recommended) |
| 3 | Phạm vi và loại trừ | Thẻ tổng quan hiện những gì (chỉ dữ liệu đã có)? | 3 thẻ: Thu chi, Thói quen (chỉ Học tập), Thực đơn (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Cách ly dữ liệu? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: mọi getSummary lọc user_id; Thực đơn chế độ Phòng chỉ cho thành viên hiện tại |
| 3 | Truy cập | Truy cập? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: theo quy ước sẵn có, thẻ là liên kết 44px, thanh tiến độ role=progressbar, chữ 200% |
| 3 | Chế độ sáng tối | Sáng tối? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: token pastel sẵn có |
| 3 | Tài nguyên và banner | Ảnh và banner? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: không thêm ảnh hay banner |
| 3 | Phụ thuộc và rủi ro | Rủi ro? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: phụ thuộc Thu chi, Thói quen, Thực đơn, To-do, Lịch; thẻ sách và Ghi chú bổ sung bằng task phụ về sau |
| 4 | Duyệt thiết kế | Mockup Dashboard (6 màn) đã gửi. Bạn duyệt thiết kế chưa? | Lần 1: "button màn hình 3 quá lớn, tìm phương án điều chỉnh khác"; Lần 2 (sau khi đổi sang liên kết chữ gọn): Đạt, duyệt thiết kế |

## 4. Phân tích và gợi ý
- Epic 6 vốn phụ thuộc Epic 1–5; người dùng chọn làm trước Ghi chú (5.4–5.6) và Sách (4.6). Hệ quả: chưa có thẻ Ghi chú và dòng "sách đã đọc/mục tiêu năm" của thẻ Thói quen; sửa FR-5 ghi chú thu hẹp tạm thời, bổ sung bằng task phụ về sau.
- Đối chiếu AD-1…10: truy vấn qua `queries.ts` theo `user_id` (AD-1); `getSummary` là điểm tổng hợp duy nhất của mỗi feature (AD-5, AR7); múi giờ qua `toLocalDate` (AD-3/4); hàm lời chào thuần có Vitest (AD-6); chuỗi ở `vi.ts` (AD-8); màu bằng token (AD-7).
- Rủi ro hiệu năng: Dashboard gọi nhiều truy vấn song song; dùng Suspense theo khối để LCP không phụ thuộc khối chậm nhất. Kiểm chứng chính thức ở 6.8.
- Rủi ro cách ly: `getSummary@meals` có nhánh Phòng; chỉ trả cho thành viên hiện tại (dùng `getMyRoom`).
- Chưa quyết (agent chọn mặc định): "Thu nhập tháng" lấy tổng thu của tháng; thẻ Thói quen khi có nhiều Thói quen Học tập thì dùng Thói quen Học tập đầu tiên.
- Quy trình chỉ cho một task gắn một story: hồ sơ này dùng chung cho 4 task (6.1 khung và lời chào, 6.2 thẻ, 6.3 To-do, 6.4 Lịch); mỗi task có criteria, checklist, registry-changes riêng (`*-6.x.md`) và script `new-task-6.x.sh`. Thứ tự: 6.1 trước (trang, lời chào, khối lỗi), 6.2–6.4 sau và độc lập nhau.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| mod:dashboard (planned), route:/ | Trang chủ | Giống: đã khai module và route placeholder | Cần | Mở rộng | Chuyển planned thành active, thay nội dung trang | chỉ hiện thông tin đã có, tính năng nào chưa có thì chưa hiển thị ở dashboard, giai đoạn sau mỗi tính năng sẽ bổ sung task phụ để cập nhật dashboard |
| fn:getSummary@finance, fn:getSummary@habits, fn:getSummary@meals (planned) | Số liệu thẻ | Giống: đã khai tên | Cần | Mở rộng | Chuyển planned thành active, thêm hàm | Mỗi feature xuất getSummary(userId); Dashboard gọi song song (Recommended) |
| fn:getSummary@notes (planned) | Thẻ Ghi chú | Giống tên; Ghi chú chưa làm | Không cần lúc này | Tạo mới | Để planned, làm ở task phụ khi có Ghi chú | chỉ hiện thông tin đã có, tính năng nào chưa có thì chưa hiển thị ở dashboard |
| fn:getMonthSummary, fn:getBudgetsForMonth | Chi, ngân sách, thu nhập tháng | Giống: đã tính tổng | Cần | Tái sử dụng | getSummary@finance gọi lại | Mỗi feature xuất getSummary(userId); Dashboard gọi song song (Recommended) |
| fn:periodProgress, fn:habitPeriodStart, listHabits (preset study) | Giờ Học tập tuần này | Giống | Cần | Tái sử dụng | getSummary@habits gọi lại | 3 thẻ: Thu chi, Thói quen (chỉ Học tập), Thực đơn (Recommended) |
| fn:getPlanForWeek, fn:getMyRoom, fn:listShoppingLists, fn:getShoppingList | Món tối hôm nay, đi chợ đã mua/tổng | Giống | Cần | Tái sử dụng | getSummary@meals gọi lại, theo phạm vi Phòng nếu có | Theo chế độ đang dùng: ưu tiên Phòng nếu có, không thì Riêng tư (Recommended) |
| cmp:Card, cmp:ProgressBar, cmp:Skeleton, cmp:EmptyState | Thẻ, thanh tiến độ, khung chờ | Giống | Cần | Tái sử dụng | Thẻ pastel và Chưa có dữ liệu sẵn có | Mỗi khối có skeleton riêng và khung lỗi riêng có 'Thử lại' (Recommended) |
| fn:listTodosByDate, fn:taskProgress, act:toggleTodoDoneAction, cmp:TodoRow, cmp:TodoProgress | To-do hôm nay và tick | Giống | Cần | Tái sử dụng | Dùng lại hàm, action và hàng Việc | Tối đa 8 Việc, còn lại 'Xem tất cả' sang /todo (Recommended) |
| fn:buildMonthGrid, fn:listEventsInRange, cmp:CalendarGrid, fn:listCalendarItems@finance | Lịch tháng thu gọn | Giống: lưới 42 ô, Sự kiện, Hóa đơn | Cần | Tái sử dụng | Dùng lại lưới và nguồn Mục lịch; khối thu gọn mới | Lưới 42 ô thu gọn, chấm màu theo loại Mục lịch; chạm ngày mở /calendar ở ngày đó (Recommended) |
| fn:toLocalDate, fn:formatLongDate | Ngày đầy đủ theo múi giờ | Giống | Cần | Tái sử dụng | Dùng nguyên | "Chào buổi sáng, <tên>" theo múi giờ người dùng (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên file, hàm, hằng, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- **Phần thuần (AD-6)** `src/features/dashboard/logic.ts`: `greetingForHour(hour)` (5–11 sáng, 11–14 trưa, 14–18 chiều, 18–22 tối, còn lại khuya), `formatGreeting(name, hour)`, `DASHBOARD_TODO_LIMIT = 8`, `limitTodos(items, limit)` (trả danh sách rút gọn và số còn lại), `calendarDots(items)` (gom Mục lịch theo ngày và loại). Không DB, không giờ hệ thống: nhận `now` và múi giờ vào, dùng `toLocalDate`.
- **getSummary** (AR7): `getSummary(userId, today)` ở `src/features/finance/queries.ts` (chi tháng, Ngân sách tháng, thu nhập tháng; gọi lại `getMonthSummary`, `getBudgetsForMonth`), `src/features/habits/queries.ts` (giờ Học tập tuần này/mục tiêu; Thói quen Học tập đầu tiên; gọi lại `periodProgress`), `src/features/meals/queries.ts` (món bữa tối hôm nay và số mục đi chợ đã mua/tổng; chế độ Phòng nếu có `getMyRoom`, không thì riêng tư; danh sách đi chợ mới nhất bao gồm hôm nay). Trả `null` khi chưa có dữ liệu. `getSummary@notes` giữ planned.
- **Dữ liệu khối**: To-do hôm nay dùng `listTodosByDate`, `taskProgress`; Lịch tháng dùng `buildMonthGrid`, `listEventsInRange` và `listCalendarItems@finance` (Mục lịch chỉ đọc).
- **Giao diện**: `src/app/(site)/page.tsx` thay placeholder (Server Component); `DashboardGreeting`, `SummaryCards` (ba thẻ trên `Card`, mỗi thẻ bọc Suspense), `TodoTodayBlock` (client, tick lạc quan qua `toggleTodoDoneAction`), `CalendarMonthBlock` (lưới thu gọn, ô là liên kết `/calendar?date=`), `DashboardBlockError` (error boundary theo khối, "Thử lại"), khung chờ riêng từng khối. Bố cục theo EXPERIENCE: điện thoại dọc, tablet hai cột, desktop Lịch trái + To-do phải; lưới thẻ `auto-fit` 2/3/5 cột. Chuỗi ở `vi.ts` khối `dashboard`.
- Tài liệu: PRD FR-4–7 (ghi thu hẹp tạm thời FR-5), epics 6.1–6.4, `deferred-work.md` (thẻ Ghi chú, dòng Sách, 6.5–6.11), `docs/project-state` (mod:dashboard active).
- Kiểm thử: Vitest (`greetingForHour` các mốc và biên, `formatGreeting`, `limitTodos`, `calendarDots`); test:db (mỗi `getSummary` cách ly hai tài khoản, Phòng chỉ cho thành viên, rỗng trả null); trình duyệt 390/768/1280 sáng tối, chữ 200%, bàn phím, đo LCP sơ bộ.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0057/](design/feat-0057/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0057/ui-ux-pro-max.md](design/feat-0057/ui-ux-pro-max.md)
- Mã duyệt: `6f90df32` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0057/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 6f90df32 — nguyên văn người dùng: «duyệt 6f90df32 duyệt e106dd2a duyệt d7235f4f» (2026-12-02 17:47)

## 8. Phạm vi và tiêu chí chấp nhận
- Ba thẻ Thu chi, Thói quen (Học tập), Thực đơn đúng số liệu; không có thẻ Ghi chú; cả thẻ là liên kết (FR-003, FR-005).
- Thẻ Thực đơn dùng dữ liệu Phòng nếu có, không thì riêng tư (FR-005).
- Thẻ rỗng hiện "Chưa có dữ liệu" kèm liên kết mở khu vực, không hiện "0" (FR-004).
- getSummary cách ly hai tài khoản; Phòng chỉ cho thành viên (FR-009, SC-003).
- Khớp mockup ở 390/768/1280 sáng tối, chữ 200%, bàn phím (FR-010).

## 9. Checklist
- [x] getSummary của Thu chi, Thói quen, Thực đơn; test:db cách ly và Phòng
- [x] SummaryCards ba thẻ trên Card, Suspense và khung lỗi theo khối
- [x] Trạng thái rỗng, skeleton, lỗi; chuỗi vi.ts
- [x] Sửa PRD FR-5 (ghi thu hẹp), epics 6.2, deferred-work (thẻ Ghi chú, dòng Sách)
- [x] Kiểm trình duyệt; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ fn:getSummary@finance
~ fn:getSummary@habits
~ fn:getSummary@meals
+ cmp:SummaryCards

## 11. Nhật ký task
- 2026-12-02 17:47 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 17:57 · started · ready → in-progress
- 2026-12-02 18:03 · review · in-progress → review
- 2026-12-02 18:03 · done · Hoàn thành Story 6.2 Dashboard: 3 thẻ tổng quan pastel Thu chi, Thói quen (Học tập), Thực đơn gọi getSummary song song kèm Suspense và khung lỗi độc lập.

## 12. Kết quả và Report
## Đã hoàn thành
- **`getSummary(userId, today)` (AR7, AD-5):**
  - `src/features/finance/queries.ts`: gọi lại `getMonthSummary` & `getBudgetsForMonth`, trả tổng chi, thu nhập, Ngân sách tháng hiện tại; trả `null` khi chưa có giao dịch và chưa đặt ngân sách.
  - `src/features/habits/queries.ts`: gọi lại `listHabitsToday` (đã dùng `periodProgress`), lấy Thói quen Học tập (`preset = "study"`) chưa lưu trữ đầu tiên kèm tiến độ kỳ hiện tại; trả `null` khi chưa có.
  - `src/features/meals/queries.ts`: ưu tiên Phòng (`getMyRoom`) nếu đang là thành viên, ngược lại dùng Riêng tư; trả món bữa tối hôm nay và tiến độ Danh sách đi chợ mới nhất bao gồm hôm nay; trả `null` khi rỗng cả hai.
- **Giao diện `SummaryCards` & `Card`:**
  - `src/features/dashboard/components/SummaryCards.tsx`: 3 thẻ pastel (Thu chi xanh dương, Thói quen Học tập xanh lá, Thực đơn cam) gọi song song, mỗi thẻ bọc `Suspense` + `DashboardBlockBoundary` độc lập; trạng thái rỗng hiện "Chưa có dữ liệu" kèm liên kết chữ gọn mở Khu vực; cả thẻ là liên kết 44px.
  - Mở rộng `src/components/shared/Card.tsx` (`details`, `emptyActionLabel`), gắn `SummaryCards` vào `src/app/(site)/page.tsx`, bổ sung chuỗi `dashboard.cards` trong `src/lib/i18n/vi.ts`.
- **Tài liệu & Registry:** cập nhật PRD FR-5 (ghi thu hẹp tạm thời), `epics.md` 6.2, `deferred-work.md` (thẻ Ghi chú & dòng Sách), kích hoạt `fn:getSummary@finance`, `fn:getSummary@habits`, `fn:getSummary@meals` và đăng ký `cmp:SummaryCards`.

## Kiểm thử
- **Vitest:** 34/34 file, 318/318 test đạt.
- **DB integration (`test:db`):** 4/4 test trong `tests/db/dashboard-summary.test.ts` đạt (trả `null` khi rỗng, cách ly A/B trên cả 3 khu vực, Thực đơn ưu tiên Phòng và ẩn ngay với người ngoài/người đã rời Phòng).
- **Trình duyệt:** kiểm thử `/` ở 390/768/1280 sáng tối, 0 lỗi console, chữ 200% không tràn ngang trên 390px, chụp đủ 6 ảnh tại `design/feat-0057/screens/`.
- **Kiểm tra tĩnh & build:** `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `next build --webpack` thành công, `registry.py check` và `validate.py` đạt.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự review đủ AD-1..10, Vitest 318/318, test:db 4/4 (cách ly & Phòng), tsc/eslint/build 0 lỗi, 6 ảnh màn hình 390/768/1280 sáng tối khớp thiết kế.

