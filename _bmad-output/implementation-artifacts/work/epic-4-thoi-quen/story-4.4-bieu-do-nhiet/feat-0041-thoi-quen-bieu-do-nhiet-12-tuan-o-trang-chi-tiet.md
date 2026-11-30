---
id: feat-0041
type: feat
epic: "4"
story: "4.4"
title: "Thói quen: biểu đồ nhiệt 12 tuần ở trang chi tiết"
description: "Thẻ 12 tuần gần nhất ở /habits/[id]: bảy cột theo thứ, mức phân biệt bằng hình, chọn ô để xem số của ngày; không đổi cơ sở dữ liệu."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: fc121c0d
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-29]
phu: [UX-DR12]
created: 2026-11-30 06:51
closed: 2026-11-30 06:59
closed_by: agent
speckit_dir: specs/037-habit-heatmap
---

# feat-0041 — Thói quen: biểu đồ nhiệt 12 tuần ở trang chi tiết

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thẻ 12 tuần gần nhất ở /habits/[id]: bảy cột theo thứ, mức phân biệt bằng hình, chọn ô để xem số của ngày; không đổi cơ sở dữ liệu.

## 2. Yêu cầu thô
thực hiện task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Mỗi ô là một ngày; ô thể hiện gì khi mục tiêu theo tuần, tháng, năm? | Ba mức theo Kỳ (Recommended) |
| 1 | Lỗi và ca biên | "12 tuần gần nhất" tính thế nào? | Theo tuần lịch (Recommended) |
| 1 | Phạm vi và loại trừ | Có cho chạm vào ô để xem số của ngày không? | Chạm để xem (Recommended) |
| 1 | Phạm vi và loại trừ | Chỉ 12 tuần, dưới hai ô chuỗi; không lùi khoảng cũ, không sửa hay ghi bù từ biểu đồ? | Đúng vậy (Recommended) |
| 2 | Bố cục | Vùng chạm 44px: xếp tuần là hàng hay cột? | Tuần là hàng (Recommended) |
| 2 | Tái sử dụng registry | Chưa có biểu đồ nhiệt; CalendarGrid dùng cho Lịch. Tạo mới hay mở rộng? | Tạo mới trong habits (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Dùng dữ liệu đã đọc ở trang chi tiết, không thêm truy vấn hay đổi cơ sở dữ liệu? | Dùng lại dữ liệu (Recommended) |
| 2 | Phụ thuộc và rủi ro | Sửa mục tiêu thì mức của ô cũ cũng tính lại (cùng câu chốt dữ liệu)? | Dùng lại dữ liệu (Recommended) |
| 2 | Kiểm thử | Mức kiểm thử cho Story 4.4? | Unit + DB + trình duyệt (Recommended) |
| 3 | Duyệt thiết kế | Mockup đã được chưa? | Đạt, giữ như mockup |
| 3 | Nội dung chữ | Dùng bộ chữ như đã nêu? | Dùng bộ này (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Chốt trạng thái rỗng, tải, lỗi, mất mạng? | Đồng ý cả bộ (Recommended) |
| 3 | Truy cập | Chốt bàn phím, nhãn ô, không chỉ màu, chữ 200%? | Đồng ý cả bộ (Recommended) |
| 3 | Chế độ sáng tối | Sáng/tối dùng token sẵn có (cùng câu chốt trợ năng)? | Đồng ý cả bộ (Recommended) |
| 3 | Tài nguyên và banner | Không thêm ảnh hay banner (cùng câu chốt trợ năng)? | Đồng ý cả bộ (Recommended) |

## 4. Phân tích và gợi ý
- Phụ thuộc: trang chi tiết của Story 4.3 (đã done). Story 4.5 và 4.6 mở rộng tiếp trang này.
- AD-1: không thêm truy vấn; dùng Bản ghi `getHabitDetail` đã lọc theo người dùng. AD-6: dựng lưới là hàm thuần nhận `today`. AD-8: không đổi schema.
- Rủi ro: sửa mục tiêu hoặc Kỳ làm đổi mức của ô cũ (đã được người dùng chấp nhận).
- Rủi ro: trên màn 375px hoặc chữ 200%, bảy cột hẹp hơn 44px chiều ngang (chiều cao vẫn 44px); đo thật khi kiểm và ghi trong report.
- Rủi ro: thẻ cao khoảng 600px làm trang chi tiết dài hơn; đặt cuối trang nên không đẩy số liệu chính.
- Rủi ro: `addDays` kẹp ở 2000-01-01; lưới không được lặp ô khi "hôm nay" gần mốc này.
- Màu: DESIGN.md chưa định nghĩa `ink-*` cho chế độ tối, nên màu nhấn của ô dùng màu chữ chính như thanh tiến độ hiện nay.
- Mặc định do thiết kế đặt, ngoài câu hỏi phỏng vấn: Kiểu đánh dấu luôn hai mức; số lượng của Kiểu thời lượng đọc theo giờ và phút; ô đang chọn có vòng màu accent; ô đầu lưới không ghi tháng nếu không phải ngày 1.
- Đối chiếu nhất quán (spec ↔ plan ↔ tasks): FR-001 đến FR-010 đều có việc trong tasks.md; không có mục CRITICAL/HIGH.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CalendarGrid | Lưới 12 tuần của Thói quen | Giống: lưới ngày đi bằng bàn phím. Khác: không có Mục lịch, không đổi ngày qua URL | Cần: nhu cầu khác Lịch | Tạo mới | Tạo HabitHeatmap trong habits, không sửa component của Lịch | Tạo mới trong habits (Recommended) |
| fn:buildMonthGrid | Dựng 12 tuần ô ngày | Giống: dựng ô ngày từ thứ Hai. Khác: 12 tuần kèm mức ghi nhận | Cần | Tạo mới | Tạo buildHabitHeatmap trong habits/logic | Tạo mới trong habits (Recommended) |
| fn:getHabitDetail | Dữ liệu cho biểu đồ | Giống: đã đọc Bản ghi gộp theo ngày | Cần | Mở rộng | Trả thêm 12 tuần, không thêm truy vấn | Dùng lại dữ liệu (Recommended) |
| cmp:HabitDetail | Thẻ biểu đồ ở trang chi tiết | Giống: đúng trang. Khác: thêm một thẻ | Cần | Mở rộng | Đúng nghiệm thu của story | Đúng vậy (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Không đổi schema, không migration, không thêm thư viện.
- `features/habits/logic.ts`: `buildHabitHeatmap(habit, logs, today)` và hàm mô tả một ngày; `HabitDetailData` thêm 12 tuần.
- `features/habits/queries.ts`: `getHabitDetail` trả thêm dữ liệu biểu đồ.
- `components/HabitHeatmap.tsx` (mới); sửa `HabitDetail.tsx` và skeleton trong `src/app/(site)/habits/[id]/page.tsx`.
- Tái sử dụng: startOfWeek, addDays, isoWeekday, formatWeekdayDayMonth, CARD_COLORS, FOCUS_RING_OFFSET.
- Chuỗi trong `src/lib/i18n/vi.ts`; màu bằng token; class gốc trùng tên component; shadcn cho UI mới (shadcn không có lưới nhiệt: dùng phần tử gốc, ghi lý do khi làm).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0041/](design/feat-0041/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0041/ui-ux-pro-max.md](design/feat-0041/ui-ux-pro-max.md)
- Mã duyệt: `fc121c0d` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0041/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt fc121c0d — nguyên văn người dùng: «duyệt fc121c0d» (2026-11-30 06:51)

## 8. Phạm vi và tiêu chí chấp nhận
- Trang chi tiết có thẻ 12 tuần đúng FR-001, FR-002 ở mọi Kiểu theo dõi và Kỳ.
- Mức của ô và dòng chi tiết khớp tổng Bản ghi từng ngày, đúng ở biên tuần, tháng, năm và múi giờ.
- Dùng được bằng bàn phím và trình đọc màn hình theo nhãn; mức phân biệt được khi không có màu.
- Không đổi cơ sở dữ liệu; dữ liệu của người khác không lọt vào biểu đồ.
- Giao diện khớp mockup ở 390/768/1280, sáng và tối; không cuộn ngang ở chữ 200%; skeleton khớp bố cục.

## 9. Checklist
- [x] buildHabitHeatmap và mô tả ngày có Vitest (3 và 2 mức; biên tuần, tháng, năm; ngày tương lai; chưa có Bản ghi; mốc 2000-01-01)
- [x] getHabitDetail trả 12 tuần đúng người; test:db có Bản ghi ngoài khoảng, của Thói quen khác và người khác
- [x] HabitHeatmap đúng mockup: bảy cột, ô 44px, ba hình mức, chú giải, dòng chi tiết
- [x] Bàn phím (một điểm dừng Tab, mũi tên, Home, End) và nhãn từng ô
- [x] Skeleton trang chi tiết có khung lưới; mất mạng vẫn chọn ô được
- [x] Chuỗi trong vi.ts, màu bằng token, class gốc, nowrap
- [x] Kiểm trình duyệt: 375px và chữ 200% (đo bề rộng ô), ảnh 390/768/1280 sáng và tối, so ảnh skeleton
- [x] vitest, test:db, tsc, eslint, build đạt; registry (kể cả mục 10) và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-29 (planned→active)
~ mod:habits
~ mod:habits-logic
~ fn:getHabitDetail
~ type:HabitDetailData
~ cmp:HabitDetail
~ route:/habits/[id]
+ fn:buildHabitHeatmap
+ fn:describeHeatmapDay
+ type:HabitHeatmapDay
+ cmp:HabitHeatmap

## 11. Nhật ký task
- 2026-11-30 06:51 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 06:51 · started · ready → in-progress
- 2026-11-30 06:59 · note · Người dùng chọn agent tự rà soát. Đã sửa: lưới chặn phím tắt trình duyệt (Alt/Ctrl/Cmd + mũi tên); focus trên ô đang chọn không thấy thay đổi; số trong ô lấn ô bên ở chữ 200% (cỡ số co theo bề rộng ô); bỏ hai export ngoài phạm vi đã duyệt (buildHabitHeatmap trả thêm cờ daily).
- 2026-11-30 06:59 · review · in-progress → review
- 2026-11-30 06:59 · done · Thói quen: biểu đồ nhiệt 12 tuần ở trang chi tiết, chọn ô để xem số của ngày

## 12. Kết quả và Report
**Đã làm:** thẻ "12 tuần gần nhất" ở `/habits/[id]` (bảy cột theo thứ, ba hoặc hai mức phân biệt bằng hình, dòng chi tiết, chú giải, đi bằng bàn phím), skeleton; hàm `buildHabitHeatmap`, `describeHeatmapDay`. Không đổi schema, không thêm truy vấn hay thư viện.

**Lệch kế hoạch:** ở chữ 200% số trong ô co theo bề rộng ô (khoảng 13px) vì cỡ gấp đôi lấn sang ô bên. `buildHabitHeatmap` trả thêm cờ `daily` để component dựng chú giải mà không xuất thêm hàm. Tái sử dụng thêm chuỗi thứ trong tuần của Lịch.

**Kiểm thử:** Vitest 203 đạt, test:db 96 đạt, tsc, eslint, build đạt. Playwright (Cốc Cốc) trên localhost, tài khoản thử đã xóa: ba loại Thói quen và trạng thái chưa ghi, một điểm dừng Tab, mũi tên, Home, End, không tới ngày tương lai, không chặn Alt/Ctrl/Cmd + mũi tên, vòng focus khác vòng chọn, chạm khi mất mạng, không lỗi console. Bề rộng ô: 41,3px (375) và 43,4px (390), cao 44px; chữ 200% không tràn ngang, không ô nào tràn chữ. Ảnh chụp ở `design/feat-0041/screens/` (390, 768, 1280 × light, dark), thêm forced-colors, chữ 200% và skeleton (light). Chưa kiểm bằng trình đọc màn hình thật và trên bản production.

**Việc còn lại:** xem `deferred-work.md`, mục self review of feat-0041.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát (người dùng chọn không dùng subagent, nên không phải rà soát độc lập). Đã sửa: lưới chặn phím tắt trình duyệt; focus trên ô đang chọn không thấy được; chữ trong ô lấn nhau ở 200%; hai export ngoài phạm vi đã duyệt. Hoãn: khoảng cách ô 4px, cỡ số ở 200%, tạo nhãn lặp lại (xem deferred-work.md).

