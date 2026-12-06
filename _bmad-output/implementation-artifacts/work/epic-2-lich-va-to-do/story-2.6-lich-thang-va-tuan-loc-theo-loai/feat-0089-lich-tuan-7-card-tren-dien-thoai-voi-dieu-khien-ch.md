---
id: feat-0089
type: feat
epic: "2"
story: "2.6"
title: "Lịch: tuần 7 card trên điện thoại với điều khiển chọn ngày"
description: "Dưới 768px /calendar hiện 7 card ngày của tuần, có ‹ ›, ô chọn ngày và Hôm nay; chạm card mở chi tiết ngày."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 5d07a39c
blocked_by: [feat-0088]
blocked_reason: ""
related: []
fr: [FR-8, FR-12]
phu: [UX-DR5, UX-DR11]
created: 2026-12-06 09:21
closed: 2026-12-06 10:06
closed_by: agent
speckit_dir: specs/087-calendar-week-cards-mobile
---

# feat-0089 — Lịch: tuần 7 card trên điện thoại với điều khiển chọn ngày

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Dưới 768px /calendar hiện 7 card ngày của tuần, có ‹ ›, ô chọn ngày và Hôm nay; chạm card mở chi tiết ngày.

## 2. Yêu cầu thô
Epic lịch, thêm task cho phép click vào ngày để tạo nhanh todo

(Làm rõ vòng 3: "ở mobile lịch hiển thị thông tin theo tuần, mỗi item là 1 card xếp chồng thành 7 card, bổ sung controller previous/next thuần và input chọn ngày". Tách thành task riêng sau feat-0088.)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Tạo nhanh từ ô ngày tạo Việc hay Sự kiện? | chỉ sự kiện |
| 1 | Phụ thuộc và rủi ro | Gắn task vào story nào của Epic 2? | Story 2.6 Lịch tháng/tuần |
| 2 | Phạm vi và loại trừ | Khối Lịch tháng trên Dashboard có đổi theo không? | Không, chỉ trang /calendar |
| 2 | Bố cục | Modal/drawer ngày hiển thị những Mục lịch nào? | Theo chip lọc đang bật |
| 3 | Bố cục | Trên điện thoại ô ngày rất hẹp (chỉ chấm màu); hiển thị thế nào? | ở mobile lịch hiển thị thông tin theo tuần, mỗi item là 1 card xếp chồng thành 7 card, bổ sung controller previous/next thuần và input chọn ngày |
| 3 | Trạng thái lỗi, rỗng, tải | Rỗng, mất mạng, lưu lỗi, Esc/Back, Enter, sáng/tối xử lý thế nào? | Theo chuẩn sẵn có |
| 4 | Phạm vi và loại trừ | Trên điện thoại còn chế độ Tháng và "Hôm nay" không? | Mobile chỉ tuần, giữ Hôm nay |
| 4 | Bố cục | Mỗi card ngày hiển thị gì và chạm card thì sao? | Card tóm tắt, chạm mở drawer |
| 4 | Phụ thuộc và rủi ro | Phạm vi lớn; tạo mấy task? | Hai task (task này sau feat-0088) |
| 4 | Duyệt thiết kế | Mockup design/mockup-lich-ngay.html (khung 2) đã ổn chưa? | Duyệt |
| 4 | Tái sử dụng registry | Dùng lại DatePicker, shiftCalendarDate, buildWeekDays, DayDetailSheet; tạo CalendarWeekCards. Đồng ý? | Đồng ý |
| 4 | Dữ liệu và cách ly người dùng | Không bảng mới, không migration; đọc qua listEventsInRange sẵn có (lọc user_id). Đồng ý? | Đồng ý |
| 4 | Lỗi và ca biên | Liên kết ?view=month mở trên điện thoại hiện tuần chứa ngày đó; biên 2000..2100 theo shiftCalendarDate. Đồng ý? | Mobile chỉ tuần, giữ Hôm nay |
| 4 | Truy cập | Enter/Space trên card mở drawer, vùng chạm ≥ 44px, chữ 200%. Đủ chưa? | Đủ |
| 4 | Nội dung chữ | Chuỗi như mockup ("Trống", "+n mục", "Hôm nay"). Đủ chưa? | Đủ |
| 4 | Tài nguyên và banner | Không ảnh, banner hay thư viện mới. Đủ chưa? | Đủ |
| 4 | Chế độ sáng tối | Chỉ token màu sẵn có cho sáng/tối. Đủ chưa? | Đủ |
| 4 | Kiểm thử | Mức kiểm thử? | Unit + DB + trình duyệt |

## 4. Phân tích và gợi ý
- **Phạm vi:** `/calendar` dưới 768px. Thay lưới 7 cột bằng 7 card ngày xếp dọc (T2 → CN) của tuần chứa `?date=`. Card: thứ + số ngày, tối đa 3 mục (thanh màu, giờ hoặc "Cả ngày"/"Hóa đơn", tiêu đề cắt một dòng) + "+n mục"; ngày trống ghi "Trống"; hôm nay nền `card-green` viền accent. Chạm/Enter/Space card mở `DayDetailSheet` (feat-0088).
- **Điều khiển điện thoại:** ‹ tuần trước · ô chọn ngày (`DatePicker` dùng chung) · tuần sau ›, liên kết chữ "Hôm nay" bên dưới; ẩn thanh Tháng/Tuần. Chip lọc giữ nguyên.
- **Dữ liệu:** không đổi truy vấn. Tháng: lưới 42 ô luôn chứa trọn tuần của `date` nên card dùng lại dữ liệu đã tải; tuần: trùng sẵn. Chuyển tuần sang tháng khác thì đổi `?date=` như hiện nay. Chọn giao diện bằng CSS (`md:hidden` / `hidden md:block`) để tránh lệch khi hydrate; không đọc độ rộng ở máy chủ.
- **Ca biên:** liên kết `?view=month` mở trên điện thoại hiện tuần chứa `date`; xoay/đổi độ rộng qua 768px đổi bố cục ngay, giữ `date`; biên 2000..2100 vô hiệu nút theo `shiftCalendarDate`; Sự kiện nhiều ngày hiện ở mọi ngày nó phủ (theo `groupEventsByDate`).
- **Loại trừ:** desktop/tablet ≥ 768px giữ lưới; Dashboard; vuốt ngang đổi tuần.
- **Phụ thuộc:** blocked-by feat-0088 (`DayDetailSheet`). Rủi ro: hai bộ điều khiển cùng trang (ẩn bằng CSS) không được trùng id/nhãn truy cập; roving tabindex của lưới không áp lên card.
- **AD:** AD-4 ngày theo múi giờ; AD-6 logic thuần; AD-7 token màu; AD-8 chuỗi `vi.ts`; AD-10 className tên component.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CalendarGrid | Hiển thị tuần trên điện thoại | Giống: 7 ngày của tuần; khác: card dọc có chi tiết thay vì ô chấm màu | Cần | Tạo mới | Bố cục khác hẳn, tách component để lưới desktop không phức tạp thêm | ở mobile lịch hiển thị thông tin theo tuần, mỗi item là 1 card xếp chồng thành 7 card |
| cmp:CalendarToolbar | Điều khiển ‹ ô chọn ngày › + Hôm nay | Giống: chuyển kỳ, Hôm nay; khác: thêm ô chọn ngày, ẩn Tháng/Tuần | Cần | Mở rộng | Một toolbar, hai bố cục theo độ rộng | bổ sung controller previous/next thuần và input chọn ngày |
| cmp:DatePicker, fn:shiftCalendarDate, fn:buildWeekDays | Chọn ngày, dịch tuần, dựng 7 ngày | Giống | Cần | Tái sử dụng | Hàm và component sẵn có | Đồng ý (Recommended) |
| cmp:DayDetailSheet | Chạm card mở chi tiết ngày | Giống | Cần | Tái sử dụng | Tạo ở feat-0088 | Card tóm tắt, chạm mở drawer (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `src/features/calendar/components/CalendarWeekCards.tsx` (mới): 7 card tuần chứa `date`, chỉ hiện dưới 768px; mỗi card là nút mở `DayDetailSheet`.
- `src/features/calendar/logic.ts`: hàm thuần `summarizeDayItems(events, bills, max=3)` (thứ tự, nhãn giờ, số còn lại) kèm Vitest; dùng `buildWeekDays` để lấy 7 ngày.
- `CalendarToolbar.tsx`: dưới 768px hiện ‹ (tuần trước) · `DatePicker` · › (tuần sau) + liên kết "Hôm nay", ẩn Tháng/Tuần; từ 768px giữ nguyên. Đổi ngày bằng `router.push` với `buildCalendarHref` giữ `types`.
- `src/app/(site)/calendar/page.tsx`: dựng `CalendarWeekCards` (md:hidden) cạnh `CalendarGrid` (hidden md:block) từ cùng dữ liệu.
- Chuỗi `vi.ts` (AD-8), chỉ token màu (AD-7). Không bảng, không migration, không thư viện mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0089/](design/feat-0089/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0089/ui-ux-pro-max.md](design/feat-0089/ui-ux-pro-max.md)
- Mã duyệt: `5d07a39c` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0089/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 5d07a39c — nguyên văn người dùng: «duyệt 5d07a39c» (2026-12-06 09:21)

## 8. Phạm vi và tiêu chí chấp nhận
- Dưới 768px `/calendar` hiện 7 card T2 → CN của tuần chứa ngày đang xem, đúng như khung 2 mockup; từ 768px vẫn là lưới tháng/tuần như cũ.
- Card hiện tối đa 3 mục (thanh màu, giờ/"Cả ngày"/"Hóa đơn", tiêu đề) + "+n mục"; ngày trống ghi "Trống"; hôm nay được nhấn; đúng chip lọc.
- ‹ và › chuyển đúng một tuần (kể cả qua tháng, qua năm); ô chọn ngày nhảy tới tuần chứa ngày chọn; "Hôm nay" về tuần hiện tại; biên 2000..2100 vô hiệu nút.
- Trên điện thoại không còn nút Tháng/Tuần; mở `?view=month` vẫn hiện tuần chứa ngày đó; đổi độ rộng qua 768px giữ ngày.
- Chạm/Enter/Space card mở drawer chi tiết ngày của feat-0088; tạo nhanh xong card cập nhật.
- Hai tài khoản không thấy Sự kiện của nhau.
- Khớp mockup ở 390 và không hồi quy ở 768/1280, sáng và tối; vùng chạm ≥ 44px; chữ 200% không vỡ; đi hết bằng bàn phím.

## 9. Checklist
- [x] summarizeDayItems (thứ tự, nhãn giờ, +n) kèm Vitest
- [x] CalendarWeekCards: 7 card, hôm nay, Trống, +n mục, chạm/Enter mở DayDetailSheet
- [x] CalendarToolbar điện thoại: ‹ DatePicker › + Hôm nay, ẩn Tháng/Tuần, biên 2000..2100
- [x] ?view=month trên điện thoại hiện tuần; đổi độ rộng giữ ngày; không lệch hydrate
- [x] test:db đọc Sự kiện theo tuần cách ly hai người dùng
- [x] Chuỗi ở vi.ts; chỉ token màu; className tên component
- [x] Kiểm trình duyệt 390/768/1280 sáng và tối, bàn phím, chữ 200%; ảnh vào design/<id>/screens/
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:CalendarWeekCards
+ fn:summarizeDayItems
~ cmp:CalendarToolbar
~ route:/calendar

## 11. Nhật ký task
- 2026-12-06 09:21 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-06 09:57 · started · ready → in-progress
- 2026-12-06 10:06 · review · in-progress → review
- 2026-12-06 10:06 · done · Lịch: tuần 7 card trên điện thoại với ‹ ›, ô chọn ngày và Hôm nay; chạm card mở chi tiết ngày

## 12. Kết quả và Report
## Đã làm
- Dưới 768px `/calendar` thay lưới bằng `CalendarWeekCards`: 7 card T2 → CN của tuần chứa ngày đang xem; mỗi card có thứ + số ngày, tối đa 3 mục (thanh màu, giờ/"Cả ngày"/"Hóa đơn", tiêu đề) + "+n mục" hoặc "Trống"; hôm nay nền `card-green` viền accent. Chạm, Enter hoặc Space mở `DayDetailSheet` của feat-0088.
- `summarizeDayItems` (hàm thuần) dựng dòng tóm tắt; dữ liệu dùng lại `eventsByDate`/`billsByDate` đã tải, không thêm truy vấn.
- `CalendarToolbar` thành client component; điện thoại có ‹ tuần trước · `DatePicker` · tuần sau › (44px) và liên kết chữ "Hôm nay", ẩn Tháng/Tuần. Phụ đề điện thoại là khoảng tuần; khung chờ điện thoại là 7 card.
- Chọn bố cục bằng CSS (`md:hidden` / `hidden md:block`), không đọc độ rộng ở máy chủ.

## Kiểm thử
- Vitest 389/389 (thêm 3 test `summarizeDayItems`); test:db (Postgres local) 183/183, thêm test đọc tuần qua biên tháng và cách ly người dùng; tsc, eslint, `next build` đạt.
- Trình duyệt (Cốc Cốc, bản build cổng 3100, DB local): 390 — 25 kiểm tra PASS (7 card, Trống, +n mục, giờ, ẩn Tháng/Tuần, ô chọn ngày, ‹ › qua tháng và năm, Hôm nay, ?view=week, biên 2100, đổi độ rộng qua 768 giữ ngày, chạm/Enter mở drawer, nhập nhanh cập nhật card, focus trả về card, chữ 200%, vùng chạm ≥ 44px, không lỗi console); 768/1280 — lưới và chi tiết ngày giữ nguyên. Hồi quy feat-0088 ở 768/1280 đều PASS.
- Ảnh chụp: `design/feat-0089/screens/` gồm feat-0089-{390,768,1280}-{light,dark}.png.

## Lệch kế hoạch
- Hệ thống dùng nút 36px dưới 640px; khối điều khiển tuần trên điện thoại được nâng riêng lên 44px theo tiêu chí đã chốt.
- Lưới (kể cả chấm màu điện thoại cũ) chỉ hiện từ 768px; phần chấm màu để nguyên trong mã, không còn hiển thị.
- Code-review do agent tự rà soát diff (không chạy bộ reviewer song song).

## Việc còn lại
- Không có.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff: vùng chạm điện thoại nâng lên 44px, kỳ vọng sai trong script kiểm tra đã sửa; không còn phát hiện mở. Unit, db, build, trình duyệt 390/768/1280 đều đạt.

