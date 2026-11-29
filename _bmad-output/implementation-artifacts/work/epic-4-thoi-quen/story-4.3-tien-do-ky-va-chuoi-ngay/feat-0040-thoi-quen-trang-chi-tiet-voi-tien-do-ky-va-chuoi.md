---
id: feat-0040
type: feat
epic: "4"
story: "4.3"
title: "Thói quen: trang chi tiết với tiến độ kỳ và chuỗi"
description: "Trang /habits/[id]: tiến độ Kỳ hiện tại, chuỗi hiện tại và dài nhất tính theo Kỳ; lối vào từ hai tab; không đổi cơ sở dữ liệu."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 99743423
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-28]
phu: [AR8, AR6]
created: 2026-11-29 22:28
closed: 2026-11-29 22:47
closed_by: agent
speckit_dir: specs/036-habit-streak
---

# feat-0040 — Thói quen: trang chi tiết với tiến độ kỳ và chuỗi

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang /habits/[id]: tiến độ Kỳ hiện tại, chuỗi hiện tại và dài nhất tính theo Kỳ; lối vào từ hai tab; không đổi cơ sở dữ liệu.

## 2. Yêu cầu thô
thực hiện task tiếp tho

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Màn "chi tiết Thói quen" nên làm thế nào? | Trang riêng (Recommended) |
| 1 | Phạm vi và loại trừ | Thói quen theo tuần, tháng, năm hiện chuỗi gì? | Chuỗi theo Kỳ (Recommended) |
| 1 | Lỗi và ca biên | Kỳ hiện tại chưa đạt thì chuỗi hiện tại tính sao? | Giữ đến hết kỳ (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Sửa mục tiêu hoặc Kỳ thì chuỗi cũ tính sao? | Tính lại theo mới (Recommended) |
| 2 | Phạm vi và loại trừ | Tab Hôm nay có hiện chuỗi không? | Chỉ ở chi tiết (Recommended) |
| 2 | Phạm vi và loại trừ | Trang chi tiết có liệt kê Bản ghi không? | Chưa làm (Recommended) |
| 2 | Phạm vi và loại trừ | Trang chi tiết có cho ghi nhận không? | Chỉ xem và Sửa (Recommended) |
| 2 | Kiểm thử | Mức kiểm thử cho Story 4.3? | Unit + DB + trình duyệt (Recommended) |
| 3 | Tái sử dụng registry | Dùng lại periodProgress, describePeriodProgress, habitPeriodStart, ProgressBar, HabitSheet, ownedById; hàm chuỗi thì sao? | Dùng lại + 2 hàm mới (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Mở /habits/[id] của người khác, mã sai hoặc đã lưu trữ thì hiện gì? | Cùng một trang (Recommended) |
| 3 | Phụ thuộc và rủi ro | Chuỗi dài nhất tính từ toàn bộ lịch sử mỗi lần mở trang? | Tính khi mở (Recommended) |
| 3 | Bố cục | Cách mở chi tiết ở tab Danh sách và Hôm nay? | Chạm mở chi tiết (Recommended) |
| 4 | Nội dung chữ | Dùng bộ chữ như mockup? | Dùng như mockup (Recommended) |
| 4 | Trạng thái lỗi, rỗng, tải | Chốt skeleton, không tìm thấy, lỗi tải, mất mạng? | Đồng ý cả bộ (Recommended) |
| 4 | Truy cập | Chốt bộ trợ năng, sáng/tối, tài nguyên? | Đồng ý cả bộ (Recommended) |
| 4 | Chế độ sáng tối | Sáng/tối dùng token sẵn có (cùng câu chốt trợ năng)? | Đồng ý cả bộ (Recommended) |
| 4 | Tài nguyên và banner | Không thêm ảnh hay banner mới (cùng câu chốt trợ năng)? | Đồng ý cả bộ (Recommended) |
| 4 | Duyệt thiết kế | Mockup 9 màn đã được chưa? | Đạt, giữ như mockup |

## 4. Phân tích và gợi ý
- Phụ thuộc: Story 4.1 và 4.2 (đã done). Story 4.4 đặt biểu đồ nhiệt vào trang chi tiết này; 4.5, 4.6, 4.8 mở rộng tiếp.
- AD-1: Thói quen và Bản ghi đọc qua `ownedBy`/`ownedById`; mã từ URL kiểm bằng `idSchema` trước khi chạm DB. AD-6: chuỗi là hàm thuần trong `logic.ts`, nhận `today`. AD-8: không đổi schema, không có migration.
- Lệch tài liệu: bảng thuật ngữ PRD định nghĩa "Chuỗi ngày" chỉ cho kỳ ngày; người dùng đã chốt đếm theo Kỳ cho mọi Thói quen. Sửa PRD làm bằng task docs riêng, ngoài task này.
- Múi giờ: chưa có cài đặt múi giờ theo người dùng trong mã; "hôm nay" lấy từ `toLocalDate` với múi giờ mặc định, hàm thuần nhận `today` nên đổi được sau. Không thêm cài đặt trong task này.
- Rủi ro: `addDays` kẹp ở 2000-01-01, nên vòng lùi Kỳ phải dừng khi mốc không lùi được nữa (tránh lặp vô hạn).
- Rủi ro: `revalidatePath("/habits")` hiện không làm mới trang `/habits/[id]`; action sửa phải làm mới cả trang chi tiết.
- Rủi ro: tab Danh sách đổi hành vi chạm (từ mở sheet Sửa sang mở chi tiết).
- Next.js 16: đọc tài liệu trong `node_modules/next/dist/docs/` về `params`, `notFound`, `error.tsx` trước khi viết.
- Trang chi tiết nạp thêm `listHabits` để HabitSheet báo trùng tên.
- Mặc định do thiết kế đặt, ngoài câu hỏi phỏng vấn: nguồn mở ghi trên URL (`?from=list`), thiếu hoặc lạ thì quay về tab Hôm nay; tiêu đề thẻ tiến độ là "Hôm nay / Tuần này / Tháng này / Năm nay"; chữ trang lỗi và trang không tìm thấy theo mockup.
- Đối chiếu nhất quán (spec ↔ plan ↔ tasks): FR-001 đến FR-012 đều có việc trong tasks.md; không có mục CRITICAL/HIGH.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:periodProgress | Tiến độ Kỳ ở trang chi tiết | Giống: đúng phép tính | Cần | Tái sử dụng | Cùng số với tab Hôm nay | Dùng lại + 2 hàm mới (Recommended) |
| fn:describePeriodProgress | Nhãn tiến độ Kỳ | Giống: đúng nhãn | Cần | Tái sử dụng | Không tạo nhãn thứ hai | Dùng lại + 2 hàm mới (Recommended) |
| fn:habitPeriodStart | Gom Bản ghi theo Kỳ để đếm chuỗi | Giống: mốc đầu Kỳ | Cần | Tái sử dụng | Tuần bắt đầu thứ Hai đã đúng | Dùng lại + 2 hàm mới (Recommended) |
| cmp:ProgressBar | Thanh tiến độ ở trang chi tiết | Giống: thanh + nhãn | Cần | Tái sử dụng | Truyền giá trị đã kẹp | Dùng lại + 2 hàm mới (Recommended) |
| cmp:HabitSheet | Nút Sửa ở trang chi tiết | Giống: sửa Thói quen | Cần | Tái sử dụng | Không tạo biểu mẫu mới | Dùng lại + 2 hàm mới (Recommended) |
| cmp:HabitList | Chạm thẻ mở chi tiết | Giống: danh sách. Khác: hành vi chạm | Cần | Mở rộng | Đúng quy ước UX | Chạm mở chi tiết (Recommended) |
| cmp:HabitToday | Chạm dòng tên mở chi tiết | Giống: hàng Thói quen. Khác: thêm liên kết | Cần | Mở rộng | Một lối vào chi tiết từ tab mặc định | Chạm mở chi tiết (Recommended) |
| fn:taskProgress | Đếm Kỳ liên tiếp đạt mục tiêu | Giống: liên quan tiến độ. Khác: không đếm chuỗi | Cần: chưa có hàm chuỗi | Tạo mới | Tạo currentStreak, longestStreak trong habits/logic | Dùng lại + 2 hàm mới (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Không đổi schema, không migration.
- `features/habits/logic.ts`: `currentStreak(habit, logs, today)`, `longestStreak(habit, logs, today)`.
- `features/habits/queries.ts`: `getHabitDetail(userId, id, today)` trả `null` khi không thuộc người dùng, không tồn tại hoặc đã lưu trữ; Bản ghi gộp theo ngày đến hết `today`.
- `features/habits/actions.ts`: sửa Thói quen làm mới cả trang chi tiết.
- `components/HabitDetail.tsx` (mới); sửa `HabitList.tsx`, `HabitToday.tsx`.
- Route `src/app/(site)/habits/[id]/` gồm `page.tsx` (skeleton), `not-found.tsx`, `error.tsx`.
- Tái sử dụng: periodProgress, describePeriodProgress, describeHabitTarget, habitPeriodStart, addDays, toLocalDate, ProgressBar, Badge, Button (requiresOnline), Skeleton, EmptyState, HabitSheet, HABIT_ICON_COMPONENTS, CARD_COLORS, FOCUS_RING_OFFSET, requireUser, ownedBy, ownedById, idSchema.
- Chuỗi trong `src/lib/i18n/vi.ts`; màu bằng token; class gốc trùng tên component; shadcn cho UI mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0040/](design/feat-0040/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0040/ui-ux-pro-max.md](design/feat-0040/ui-ux-pro-max.md)
- Mã duyệt: `99743423` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0040/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 99743423 — nguyên văn người dùng: «duyệt 99743423» (2026-11-29 22:28)

## 8. Phạm vi và tiêu chí chấp nhận
- Chạm thẻ ở tab Danh sách hoặc dòng tên ở tab Hôm nay mở `/habits/[id]`; liên kết quay lại về đúng tab.
- Tiến độ Kỳ ở chi tiết trùng số với tab Hôm nay.
- `currentStreak`, `longestStreak` đúng theo FR-003 đến FR-006 ở biên đổi tuần, tháng, năm và múi giờ.
- Sửa mục tiêu hoặc Kỳ thì ba con số tính lại ngay.
- Người dùng khác, mã sai, mã không tồn tại, Thói quen đã lưu trữ đều ra cùng trang không tìm thấy.
- Có skeleton, trang lỗi có Thử lại, mất mạng khóa nút Sửa.
- Giao diện khớp mockup ở 390/768/1280, sáng và tối; dùng được bằng bàn phím; vùng chạm 44px; không cuộn ngang ở chữ 200%.

## 9. Checklist
- [x] currentStreak, longestStreak có Vitest (4 loại Kỳ; biên tuần, tháng, năm, múi giờ; Kỳ đang dở; chưa có Bản ghi; ngày tương lai; mốc 2000-01-01)
- [x] getHabitDetail cách ly theo user_id; test:db hai người dùng, mã không tồn tại, đã lưu trữ
- [x] Trang /habits/[id] và HabitDetail đúng mockup; Sửa xong số liệu cập nhật
- [x] Lối vào từ tab Danh sách và tab Hôm nay; liên kết quay lại đúng tab; skeleton hai tab còn khớp
- [x] Skeleton, không tìm thấy, lỗi tải có Thử lại, mất mạng khóa nút Sửa
- [x] Chuỗi trong vi.ts, màu bằng token, class gốc, nowrap
- [x] Kiểm trình duyệt: bàn phím, 44px, chữ 200%; ảnh 390/768/1280 sáng và tối; so ảnh skeleton
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-28 (planned→active)
~ mod:habits
~ mod:habits-logic
~ cmp:HabitList
~ cmp:HabitToday
~ act:updateHabitAction
+ route:/habits/[id]
+ fn:currentStreak
+ fn:longestStreak
+ fn:getHabitDetail
+ cmp:HabitDetail
+ cmp:HabitBackLink
+ type:HabitDetailData
+ fn:habitTabHref
+ fn:habitDetailHref
~ cmp:HabitTabs
~ cmp:TabBar
~ cmp:SideNav
~ cmp:QuickAddSheet
~ cmp:TransactionSheet

## 11. Nhật ký task
- 2026-11-29 22:28 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-29 22:28 · started · ready → in-progress
- 2026-11-29 22:31 · note · Build lỗi vì /habits/[id] là route động đầu tiên: usePathname ở layout phải nằm trong Suspense. Sửa thêm TabBar, SideNav (bọc Suspense) và QuickAddSheet, TransactionSheet (đọc đường dẫn lúc bấm); không đổi hành vi.
- 2026-11-29 22:36 · note · Rà soát 5 lớp: đã sửa trang lỗi về đúng tab, đường dẫn revalidatePath thiếu nhóm route, skeleton hai tab, chiều cao dòng skeleton chi tiết, đầu trang khi chữ to, class gốc NavLinkView/TabBarView, thời điểm đọc đường dẫn khi lưu Giao dịch, thêm 3 nhóm test. Ngoại lệ AD-10: khung thẻ ở trang chi tiết dùng cùng lớp CSS như thẻ Thói quen hiện có vì dự án chưa có shadcn Card và shared/Card là thẻ pastel tổng quan.
- 2026-11-29 22:40 · note · Kiểm lại ở chữ 200% phát hiện nhãn Đã đạt đè lên tên ở tab Hôm nay; đã sửa bố cục hàng và đo lại ở 375, 390px.
- 2026-11-29 22:47 · note · Người dùng cho phép (nguyên văn: «Cho phép bạn thêm», 2026-11-29) bổ sung sau khi duyệt 9 dòng vào mục 10 cho khớp registry: 4 mục mới phát sinh (HabitBackLink, HabitDetailData, habitTabHref, habitDetailHref) và 5 component được sửa (HabitTabs, TabBar, SideNav, QuickAddSheet, TransactionSheet). Trước đó chế độ auto đã chặn lệnh agent tự bổ sung.
- 2026-11-29 22:47 · review · in-progress → review
- 2026-11-29 22:47 · done · Thói quen: trang chi tiết với tiến độ kỳ, chuỗi hiện tại và dài nhất; lối vào từ hai tab

## 12. Kết quả và Report
**Đã làm:** trang `/habits/[id]` (tiến độ Kỳ, chuỗi hiện tại và dài nhất, nút Sửa), trang không tìm thấy, trang lỗi có Thử lại, skeleton; lối vào từ hai tab; hàm `currentStreak`, `longestStreak`; query `getHabitDetail`. Không đổi schema.

**Lệch kế hoạch:** đây là route động đầu tiên nên build lỗi ở các component trong layout gọi `usePathname`. Đã sửa thêm `TabBar`, `SideNav` (bọc Suspense) và `QuickAddSheet`, `TransactionSheet` (đọc đường dẫn lúc bấm). Đăng ký thêm `cmp:HabitBackLink`, `type:HabitDetailData`, `fn:habitTabHref`, `fn:habitDetailHref`.

**Kiểm thử:** Vitest 193 đạt, test:db 95 đạt, tsc, eslint, build đạt. Playwright (Cốc Cốc) trên localhost với tài khoản thử đã xóa sau khi kiểm: lối vào và quay lại bằng Enter, vùng chạm 44px, sửa mục tiêu thì số liệu đổi, mất mạng khóa nút Sửa, không tìm thấy (mã sai, không tồn tại, người khác), trang lỗi về đúng tab và Thử lại tải được, không tràn ngang ở chữ 200% (375, 390px). Ảnh ở `design/feat-0040/screens/` (390, 768, 1280 × light, dark) và `screens/skeleton/` (light); skeleton hai tab chụp bằng cách tạm làm chậm trang rồi hoàn nguyên. Chưa kiểm bằng trình đọc màn hình, forced-colors và trên bản production.

**Việc còn lại:** xem `deferred-work.md`, mục code review of feat-0040.

### Kết quả code-review
Xanh (0 phát hiện mở). 5 lớp subagent (Blind Hunter, Edge Case, Verification Gap, Acceptance Auditor, UI Conventions), không lớp nào lỗi, không có mục cần người dùng quyết. Đã sửa: trang lỗi về sai tab; revalidatePath thiếu nhóm route; skeleton hai tab và chiều cao dòng skeleton chi tiết; đầu trang và hàng tab Hôm nay khi chữ to (nhãn đè tên); class gốc; thời điểm đọc đường dẫn khi lưu Giao dịch; thêm test và đăng ký registry còn thiếu. Bỏ: đổi lịch sử của liên kết quay lại, ghi log ở trang lỗi, mã 200 của trang không tìm thấy, wrapper dữ liệu không nhận className. Hoãn: xem deferred-work.md. Ngoại lệ AD-10 về khung thẻ ghi ở nhật ký task.

