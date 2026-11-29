---
id: feat-0039
type: feat
epic: "4"
story: "4.2"
title: "Thói quen: ghi nhận nhanh ở tab Hôm nay"
description: "Tab Hôm nay ở /habits: ghi nhanh một chạm theo kiểu, tiến độ kỳ, Hoàn tác 6 giây, sheet ghi chú; bảng habit_logs."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: c1c58068
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-27]
phu: []
created: 2026-11-29 20:41
closed: 2026-11-29 20:58
closed_by: agent
speckit_dir: specs/035-habit-quick-log
---

# feat-0039 — Thói quen: ghi nhận nhanh ở tab Hôm nay

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Tab Hôm nay ở /habits: ghi nhanh một chạm theo kiểu, tiến độ kỳ, Hoàn tác 6 giây, sheet ghi chú; bảng habit_logs.

## 2. Yêu cầu thô
Làm Story 4.2 — Ghi nhận nhanh (FR-27)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Màn "Hôm nay" nên đặt ở đâu? | Hai tab trong /habits (Recommended) |
| 1 | Phạm vi và loại trừ | Màn Hôm nay hiển thị tiến độ đến đâu so với Story 4.3? | Tổng kỳ hiện tại (Recommended) |
| 1 | Phạm vi và loại trừ | Kiểu progress ghi nhận thế nào? | +1 như kiểu đếm (Recommended) |
| 1 | Lỗi và ca biên | Khi chạm nhầm thì sửa bằng cách nào? | Hoàn tác 6 giây (Recommended) |
| 2 | Phạm vi và loại trừ | Thêm ghi chú bằng cách nào? | Nút riêng mở sheet (Recommended) |
| 2 | Lỗi và ca biên | Kiểu đánh dấu đã ghi hôm nay mà chạm tiếp thì sao? | Mỗi ngày 1, chạm để bỏ (Recommended) |
| 2 | Lỗi và ca biên | Liệt kê Thói quen nào, cái đã đạt thì sao? | Tất cả, giữ thứ tự (Recommended) |
| 2 | Phạm vi và loại trừ | Có cho ghi bù ngày trước không? | Chỉ hôm nay (Recommended) |
| 3 | Phụ thuộc và rủi ro | Story 4.2 có nối mục "Ghi nhận thói quen" của menu "+" không? | Để Story 6.5 (Recommended) |
| 3 | Lỗi và ca biên | Chạm liên tiếp hoặc lưu lỗi xử lý thế nào? | Khóa nút khi đang lưu (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Bảng habit_logs mới và nợ ràng buộc của bảng habits xử lý thế nào? | Chỉ ràng buộc bảng mới (Recommended) |
| 3 | Kiểm thử | Mức kiểm thử cho Story 4.2? | Unit + DB + trình duyệt (Recommended) |
| 4 | Tái sử dụng registry | Dùng lại ProgressBar, notifyUndo, Sheet, pillStateClass, hàm ngày, ownedBy; hàm tổng theo Kỳ thì sao? | Dùng lại + tạo periodProgress (Recommended) |
| 4 | Bố cục | Bố cục mỗi hàng ở tab Hôm nay? | Nút ở hàng dưới (Recommended) |
| 4 | Nội dung chữ | Chữ trên màn hình dùng bộ nào? | Bộ ngắn gọn (Recommended) |
| 4 | Lỗi và ca biên | Ô số lượng trong sheet Ghi chú xử lý thế nào? | Sửa được, điền sẵn (Recommended) |
| 5 | Duyệt thiết kế | Mockup 10 màn đã được chưa? | Đạt, giữ như mockup |
| 5 | Trạng thái lỗi, rỗng, tải | Chốt các trạng thái đang lưu, lỗi, mất mạng, rỗng, tải? | Đồng ý cả bộ (Recommended) |
| 5 | Chế độ sáng tối | Sáng/tối dùng token sẵn có (cùng câu chốt trạng thái)? | Đồng ý cả bộ (Recommended) |
| 5 | Tài nguyên và banner | Không thêm ảnh hay banner mới (cùng câu chốt trạng thái)? | Đồng ý cả bộ (Recommended) |
| 5 | Truy cập | Bộ trợ năng và vạch tiến độ khi vượt mục tiêu? | Đầy, giữ màu thẻ (Recommended) |
| 5 | Lỗi và ca biên | Kiểu đánh dấu đã xong mà bấm Ghi chú thì sao? | Sửa ghi chú hôm nay (Recommended) |

## 4. Phân tích và gợi ý
- Phụ thuộc: bảng `habits` và `features/habits` của Story 4.1 (đã done). Story 4.3, 4.4, 4.8, 4.9 dùng lại `habit_logs`; 4.3 dùng tiếp `periodProgress`.
- AD-1: mọi truy vấn qua `ownedBy`/`ownedById`; ghi Bản ghi phải kiểm Thói quen thuộc người dùng. AD-4: ngày do máy chủ tính bằng `toLocalDate`, client không gửi ngày. AD-6: tổng kỳ là hàm thuần. AD-8: chỉ thêm bảng. AD-5: không thêm hàm tổng hợp cho To-do/Lịch (Story 4.9).
- Ca kỹ thuật: DB không ép được "1 Bản ghi đánh dấu mỗi ngày" theo kiểu, nên ép bằng khóa tư vấn trong action và có test chạy đồng thời.
- Rủi ro: `ProgressBar` chuyển đỏ khi value > max, nên phải truyền giá trị đã kẹp. Nhãn "+1 <đơn vị>" có đơn vị tới 20 ký tự: nút một dòng, chỉ xuống dòng khi rộng hơn cả hàng (như chip tên dài).
- Rủi ro: đổi trang mặc định của /habits sang tab Hôm nay; sửa Thói quen chuyển sang tab Danh sách.
- Giới hạn chấp nhận: bỏ đánh dấu ngay trước nửa đêm rồi Hoàn tác sau nửa đêm sẽ ghi cho ngày mới.
- Mặc định do thiết kế đặt, ngoài câu hỏi phỏng vấn: quy tắc hiện giờ/phút (FR-007); toast lỗi "Không ghi được. Thử lại"; lưu sửa ghi chú không có Hoàn tác, chỉ toast "Đã lưu ghi chú"; ghi chú chỉ gồm khoảng trắng lưu là trống; không giới hạn tổng trong ngày; cột `value` integer thay vì numeric.
- Ghi chú đã lưu của kiểu thời lượng/đếm chưa có nơi xem lại trong Story 4.2.
- Đối chiếu nhất quán (spec ↔ plan ↔ tasks): FR-001 đến FR-010 đều có việc trong tasks.md; không có mục CRITICAL/HIGH.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:ProgressBar | Thanh tiến độ Kỳ của Thói quen | Giống: thanh + nhãn chữ. Khác: vượt mục tiêu không đổi đỏ | Cần | Tái sử dụng | Truyền giá trị đã kẹp, không sửa component | Dùng lại + tạo periodProgress (Recommended) |
| fn:notifyUndo | Hoàn tác sau khi ghi | Giống: toast 6 giây | Cần | Tái sử dụng | Đúng mẫu toàn dự án | Dùng lại + tạo periodProgress (Recommended) |
| cmp:Sheet | Sheet Ghi chú | Giống: sheet nhập liệu | Cần | Tái sử dụng | Dùng làm khung cho HabitLogSheet | Dùng lại + tạo periodProgress (Recommended) |
| fn:pillStateClass | Hai tab Hôm nay / Danh sách và nút Đã xong | Giống: trạng thái active | Cần | Tái sử dụng | Rule giao diện chung | Dùng lại + tạo periodProgress (Recommended) |
| fn:taskProgress | Tổng tiến độ theo Kỳ | Giống: tính tiến độ. Khác: taskProgress đếm Việc trong ngày | Cần: chưa có hàm tính theo Kỳ | Tạo mới | Tạo periodProgress trong habits/logic, Story 4.3 dùng tiếp | Dùng lại + tạo periodProgress (Recommended) |
| tbl:habit_logs | Bảng Bản ghi | Giống: đúng mục giữ chỗ | Cần | Mở rộng | Hiện thực mục planned | Chỉ ràng buộc bảng mới (Recommended) |
| cmp:HabitList | Trang /habits có thêm tab Hôm nay | Giống: danh sách Thói quen. Khác: tab Hôm nay để ghi nhận | Cần | Mở rộng | HabitList giữ vai trò tab Danh sách; tab mới là component riêng | Hai tab trong /habits (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Dữ liệu: bảng `habit_logs` trong `src/db/schema.ts` và migration chỉ thêm bảng (chi tiết cột, CHECK, chỉ mục ở `specs/035-habit-quick-log/plan.md`).
- `features/habits`: `logic.ts` (`periodProgress`, `describePeriodProgress`, `validateHabitLogValue`, `HabitTodayRow`), `schema.ts` (Zod, `parseHabitTab`), `queries.ts` (`listHabitsToday`), `actions.ts` (`logHabitAction`, `undoHabitLogAction`, `setHabitCheckAction`), `components/HabitTabs.tsx`, `HabitToday.tsx`, `HabitLogSheet.tsx`; sửa `HabitList.tsx`.
- `src/lib/dates.ts`: `formatWeekdayDayMonth`.
- `src/app/(site)/habits/page.tsx`: đọc `?tab`, skeleton riêng từng tab.
- Tái sử dụng: ProgressBar, notifyUndo, notifyError, Sheet, FormErrorSummary, EmptyState, Skeleton, Badge, Button (requiresOnline), pillStateClass, toLocalDate, startOfWeek, startOfMonth, safeAction, ownedBy, ownedById, HABIT_ICON_COMPONENTS, CARD_COLORS.
- Chuỗi trong `src/lib/i18n/vi.ts`; màu bằng token; class gốc trùng tên component; shadcn cho UI mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0039/](design/feat-0039/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0039/ui-ux-pro-max.md](design/feat-0039/ui-ux-pro-max.md)
- Mã duyệt: `c1c58068` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0039/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt c1c58068 — nguyên văn người dùng: «duyệt c1c58068» (2026-11-29 20:41)

## 8. Phạm vi và tiêu chí chấp nhận
- `/habits` mở tab "Hôm nay"; tab "Danh sách" giữ nguyên tạo/sửa của Story 4.1.
- Một chạm tạo đúng một Bản ghi cho hôm nay với cả 4 Kiểu theo dõi; tiến độ đổi ngay; Hoàn tác gỡ đúng lần vừa ghi.
- Kiểu đánh dấu không có 2 Bản ghi cùng ngày, kể cả gửi đồng thời; bỏ đánh dấu rồi Hoàn tác khôi phục ghi chú.
- Ghi chú và số lượng lưu cùng Bản ghi; dữ liệu sai bị chặn ở client và server theo FR-005.
- Tổng kỳ đúng ở biên đổi tuần, tháng, năm.
- Đang lưu khóa nút của hàng; lưu lỗi trả số cũ; mất mạng chặn ghi.
- Người dùng khác không đọc, ghi hay hoàn tác được Bản ghi, kể cả khi đoán id.
- Giao diện khớp mockup đã chốt ở 390/768/1280, sáng và tối; dùng được bằng bàn phím; vùng chạm 44px; không cuộn ngang ở chữ 200%; skeleton khớp bố cục.

## 9. Checklist
- [x] periodProgress, mô tả tiến độ, kiểm số lượng và Zod có Vitest (biên tuần, tháng, năm)
- [x] Bảng habit_logs và migration chỉ thêm bảng mới
- [x] queries/actions cách ly theo user_id, một Bản ghi đánh dấu mỗi ngày; test:db hai người dùng và chạy đồng thời đạt
- [x] Hai tab và tab Hôm nay đúng mockup, rỗng và skeleton riêng từng tab
- [x] Ghi nhanh, Hoàn tác, khóa nút khi lưu, trả số cũ khi lỗi, chặn khi mất mạng
- [x] HabitLogSheet: số lượng, ghi chú, sửa ghi chú hôm nay, lỗi dưới ô và khối tóm tắt
- [x] Chuỗi trong vi.ts, màu bằng token, class gốc, trạng thái active, nowrap
- [x] Kiểm trình duyệt: bàn phím, 44px, chữ 200%; ảnh 390/768/1280 sáng và tối; so ảnh skeleton
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-27 (planned→active)
~ tbl:habit_logs (planned→active)
~ mod:habits
~ mod:habits-logic
~ route:/habits
~ cmp:HabitList
+ type:HabitTodayRow
+ fn:periodProgress
+ fn:describePeriodProgress
+ fn:validateHabitLogValue
+ fn:parseHabitTab
+ fn:formatWeekdayDayMonth
+ fn:listHabitsToday
+ act:logHabitAction
+ act:undoHabitLogAction
+ act:setHabitCheckAction
+ cmp:HabitTabs
+ cmp:HabitToday
+ cmp:HabitLogSheet
+ cmp:Textarea
+ fn:habitPeriodStart
+ const:HABIT_LOG_DEFAULT_MINUTES

## 11. Nhật ký task
- 2026-11-29 20:41 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-29 20:41 · started · ready → in-progress
- 2026-11-29 20:52 · note · Code review 5 subagent xong; bắt đầu sửa phát hiện
- 2026-11-29 20:58 · note · Bổ sung mục 10: cmp:Textarea, fn:habitPeriodStart, const:HABIT_LOG_DEFAULT_MINUTES (phát sinh khi làm và sửa review, ngoài danh sách đã duyệt)
- 2026-11-29 20:58 · review · in-progress → review
- 2026-11-29 20:58 · done · Thói quen: tab Hôm nay ghi nhận nhanh một chạm, tiến độ kỳ, Hoàn tác, ghi chú; bảng habit_logs

## 12. Kết quả và Report
**Đã làm:** tab "Hôm nay" (mặc định) và tab "Danh sách" ở `/habits`; ghi nhanh một chạm theo 4 Kiểu theo dõi, tổng Kỳ hiện tại, Hoàn tác, sheet Ghi chú; bảng `habit_logs` (migration 0015, chỉ thêm bảng, đã áp vào database localhost); `periodProgress` cho Story 4.3; thêm `components/ui/textarea.tsx` theo shadcn (người dùng cho phép tải; nội dung 1 KB đã đọc, thay màu bằng token, dùng `cn` của dự án, đổi sang `export function` để registry nhận).

**Kiểm thử:** vitest 181/181, test:db 90/90, tsc, eslint, next build, prettier (file đã đổi), validate đạt. Test đánh dấu đồng thời đã thử bỏ khóa (fail) rồi khôi phục.

**Trình duyệt (Cốc Cốc headless, tài khoản test cục bộ, tạo thêm 2 thói quen "KT …" và còn một Bản ghi thử của "Nước lọc"):** ghi và Hoàn tác, ba chạm đồng thời chỉ thành một, phím Space giữ tiêu điểm, bỏ đánh dấu rồi Hoàn tác khôi phục ghi chú, lỗi nhập trong sheet, mất mạng, lưu lỗi trả số cũ; 390px chữ 100% và 200% không cuộn ngang, nút đo được tối thiểu 44px; đơn vị dài chỉ xuống dòng, không tràn thẻ (chèn thử vào DOM). Không có lỗi console trong các lượt kiểm sau khi sửa. Ảnh 390/768/1280 sáng, tối trong `design/feat-0039/screens/`.

**Lỗi tìm được khi kiểm và đã sửa:** đọc `?tab` ngoài Suspense làm Next.js báo lỗi; khung tải tab Hôm nay lệch 4px.

**Code review (5 subagent) đã sửa:** Hoàn tác bị bỏ qua khi hàng đang lưu (mất Hoàn tác); Hoàn tác không chặn khi mất mạng; sheet đóng được khi đang lưu; mở thẳng tab Danh sách hiện khung của tab Hôm nay; textarea tự viết; thiếu class gốc; mọi nút đều được xuống dòng (nay chỉ nút có đơn vị); sheet đánh dấu gửi lại ghi chú chưa sửa; tên có ký tự `$`; `Map.groupBy` cần Node 21; số trong toast chưa định dạng; Hoàn tác đánh dấu không đổi gì vẫn báo như thành công; `undoHabitLogAction` xóa được Bản ghi cũ (nay chỉ Bản ghi tạo trong 10 phút). Thêm 3 test DB và mở rộng 1 test. Sau sửa đã thử lại trên trình duyệt: Hoàn tác lúc đang lưu, Hoàn tác khi mất mạng, sheet khi đang lưu.

**Lệch kế hoạch và mockup:**
- Dòng tiến độ nằm dưới vạch (dùng `ProgressBar` nguyên trạng); người dùng chọn "Giữ ProgressBar (Recommended)".
- Sheet không có nút "Hủy"; người dùng chọn "Giữ như sheet khác (Recommended)".
- Cột `value` là integer. `plan.md` ghi lý do "khớp `habits.target_value`" là sai: cột đó là numeric. Lý do còn lại: mọi giá trị đều là số nguyên.
- Ngoài mục 10: `fn:habitPeriodStart`, `const:HABIT_LOG_DEFAULT_MINUTES`, `cmp:Textarea`. Cửa sổ Hoàn tác 10 phút là mặc định đặt khi sửa review.
- Nút chỉ chứa đơn vị người dùng nhập được xuống dòng (đã ghi trong phân tích đã duyệt). Nút "Đánh dấu" vừa đổi chữ vừa có `aria-pressed` (như đã chọn).

**Chưa kiểm:** trình đọc màn hình thật; forced-colors; trạng thái rỗng của tab Hôm nay trên trình duyệt; mở trang qua nửa đêm. Ảnh trong `screens/skeleton/` là khung trung tính đầu tiên (chụp khi tắt JavaScript); khung riêng của tab Hôm nay khớp trang đã tải ở 390/768/1280 theo số đo vị trí 3 thẻ trước lượt sửa review (mã khung đó không đổi), chưa chụp lại; khung riêng của tab Danh sách chưa đo lại phần thẻ.

**Việc hoãn:** xem mục feat-0039 trong `deferred-work.md`.

### Kết quả code-review
Xanh (0 phát hiện mở). bmad-code-review 5 subagent; các lỗi cần sửa đã sửa và kiểm lại, phần còn lại ghi ở deferred-work.md; điểm lệch mockup do người dùng chốt giữ

