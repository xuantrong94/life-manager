---
id: feat-0021
type: feat
epic: "2"
story: "2.3"
title: "Tối ưu header /todo: không nhảy bố cục khi đổi ngày hoặc lọc"
description: "Header /todo giữ chiều cao và vị trí chip ở mọi ngày và bộ lọc; áp thiết kế Main Content mới; truy vết lệch so với thiết kế gốc feat-0019."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 4dc473c5
blocked_by: []
blocked_reason: ""
related: [feat-0019:follows, feat-0017:relates]
fr: [FR-15]
phu: [UX-DR6]
created: 2026-11-24 10:01
closed: 2026-11-24 10:22
closed_by: agent
speckit_dir: specs/018-todo-header-layout-shift
---

# feat-0021 — Tối ưu header /todo: không nhảy bố cục khi đổi ngày hoặc lọc

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Header /todo giữ chiều cao và vị trí chip ở mọi ngày và bộ lọc; áp thiết kế Main Content mới; truy vết lệch so với thiết kế gốc feat-0019.

## 2. Yêu cầu thô
tách 2 task: task lỗi modal; task update layout shift (không liên quan modal) - tôi đánh giá đây là optimize hơn là lỗi. Hãy nhớ link related task để ghi nhớ task cũ đã sinh ra lỗi mà không được phát hiện, đồng thời truy vết vị trí UI được update khác với design ban đầu.
(Nguồn thêm: temp/bug-todo-modal-ui.md và ảnh tham chiếu 03/04/05 do người dùng cung cấp.)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Áp thiết kế ảnh tham chiếu 04/05 cho phạm vi nào? | Áp thiết kế ảnh 04/05 cho Main Content (Recommended). |
| 1 | Phạm vi và loại trừ | Khung điều hướng (SideNav, BottomTabBar, TopBar) trong ảnh khác EXPERIENCE.md; xử lý thế nào? | Ghi thành task riêng sau. |
| 1 | Bố cục | Chế độ lọc: cụm ‹ Hôm nay › xử lý thế nào để header không nhảy? | Giữ chỗ cụm ngày, vô hiệu hóa (Recommended). |
| 1 | Bố cục | Nút "Thêm việc" ở header đặt đâu? | Dùng nút + nổi / TopBar có sẵn (Recommended). |
| 2 | Nội dung chữ | Tiêu đề khung trống ở ngày khác? | "Việc ngày này" + mô tả theo ngày (Recommended). |
| 2 | Trạng thái lỗi, rỗng, tải | Khi tải/chuyển ngày, header xử lý thế nào? | Header đứng yên, chỉ skeleton danh sách (Recommended). |
| 2 | Bố cục | Badge "Hôm nay" đặt đâu và xử lý ở ngày khác? | Badge xuống dòng, giữ chỗ ở ngày khác (Recommended). |
| 2 | Chế độ sáng tối | Mockup phủ những chế độ/độ rộng nào? | Mockup sáng + tối, 390 và 1280 (Recommended). |
| 2 | Tài nguyên và banner | Có ảnh, icon mới hay banner không? | Chỉ icon ClipboardCheck (lucide) trong khung trống; không ảnh, không banner (ghi từ mockup đã xem). |
| 3 | Tái sử dụng registry | Hàm định dạng ngày ngắn "Thứ Ba, 24/11/2026"? | Tạo mới formatWeekdayShort (Recommended). |
| 3 | Tái sử dụng registry | Thành phần header mới? | Tạo mới TodoDayHeader, tái sử dụng phần còn lại (Recommended). |
| 3 | Kiểm thử | Cách kiểm chiều cao header bằng nhau giữa các trạng thái? | Đồng ý cả ba (Recommended): test đơn vị hàm thuần + ảnh chụp thật 390/768/1280 sáng/tối + số đo px. |
| 3 | Phụ thuộc và rủi ro | Rủi ro: khung điều hướng ảnh tham chiếu lệch, wrap chip lệch UX-DR5? | Đồng ý (Recommended): khung điều hướng là task riêng; chip xuống dòng chỉ khi không đủ chỗ. |
| 3 | Lỗi và ca biên | Ca biên: chữ phóng 200%, ngày tên dài, chuyển ngày liên tục? | Đồng ý (Recommended): header không đổi chiều cao; chip xuống dòng; không cắt chữ. |
| 3 | Truy cập | Nút ≥ 44px, cụm ngày khi lọc aria-disabled, ngày là h1, eyebrow không phải heading? | Đồng ý (Recommended). |
| 3 | Dữ liệu và cách ly người dùng | Có đụng DB/query/Server Action không? | Không áp dụng: chỉ đổi giao diện và định dạng ngày; không đụng DB, query, Server Action (đồng ý). |
| 4 | Duyệt thiết kế | Duyệt mockup header /todo (11 khung, sáng + tối, 390 và 1280, header cao bằng nhau)? | Duyệt thiết kế (Recommended). |

## 4. Phân tích và gợi ý
## Phân tích

- **Nguồn gốc**: nhảy bố cục nằm trong thiết kế đã duyệt của feat-0019 (hôm nay: `h1` + dòng phụ; ngày khác: chỉ `h1`; lọc: ẩn TodoDateNav); mã `resolveHeading()` cài đúng thiết kế. Không phải lỗi cài đặt, nên là task tối ưu, không phải bug. Chi tiết: `design/truy-vet-thiet-ke.md`.
- **Vì sao không bị phát hiện**: tiêu chí feat-0019/0017 không có yêu cầu "header giữ chiều cao"; ảnh đóng task chụp từng trạng thái riêng, không so cạnh nhau.
- **Giải pháp**: mọi biến thể dùng cùng một cấu trúc (eyebrow + ngày + badge giữ chỗ + cụm ngày giữ chỗ); đo bằng JS trong mockup: 11 khung, 0 lệch (mobile 88px/145px, desktop 56px/125px).
- **Rủi ro**: (1) chip wrap lệch nhẹ UX-DR5 "cuộn ngang" → chỉ wrap khi thiếu chỗ; (2) ảnh tham chiếu có khung điều hướng khác EXPERIENCE.md → ngoài phạm vi, task riêng; (3) màu ảnh tham chiếu ≠ token → dùng token (AD-7); (4) bỏ nút Thêm khỏi header: mobile còn nút + nổi, desktop còn "+ Thêm" TopBar, khung trống giữ nút riêng; (5) chuỗi mới vào `vi.ts` (AD-8); (6) hàm ngày nhận `date` chuỗi, múi giờ theo `dates.ts` (AD-4).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:formatLongDate (active, src/lib/dates.ts) | định dạng ngày ngắn "Thứ Ba, 24/11/2026" | giống: cùng Intl vi-VN; khác: dạng ngắn dd/mm/yyyy thay vì "22 tháng 11, 2026" | cao | Tạo mới | giữ nguyên formatLongDate cho nơi đang dùng; thêm hàm cạnh nó trong dates.ts | Tạo mới formatWeekdayShort (Recommended) |
| cmp:TodoList (active, src/features/todo/components/TodoList.tsx) | header cố định chiều cao | giống: cùng trang; khác: tách phần header thành component riêng | cao | Mở rộng | TodoList giữ danh sách, nhận TodoDayHeader thay resolveHeading | Tạo mới TodoDayHeader, tái sử dụng phần còn lại (Recommended) |
| cmp:TodoDateNav (active) | giữ chỗ và vô hiệu hóa khi lọc | giống: cùng cụm ‹ Hôm nay ›; khác: có trạng thái disabled, kiểu thanh pill | cao | Mở rộng | không tạo cụm ngày thứ hai | Tạo mới TodoDayHeader, tái sử dụng phần còn lại (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

## Mô tả kỹ thuật

- `src/lib/dates.ts`: thêm `formatWeekdayShort(date: string): string` (fn mới, vị trí chuẩn theo locations.md), có Vitest (`tests/unit/dates.test.ts`).
- `src/features/todo/components/TodoDayHeader.tsx` (cmp mới): eyebrow, `h1` ngày ngắn, badge "Hôm nay" luôn chiếm chỗ (`invisible` khi không phải hôm nay), nhận cụm ngày và chip; thay `resolveHeading()` trong `TodoList.tsx` (xóa hàm khi không còn dùng).
- `TodoDateNav.tsx`: thêm prop `disabled` (mờ, `aria-disabled`, bỏ khỏi thứ tự tiêu điểm); luôn render, không ẩn khi lọc; kiểu thanh pill liền khối ở desktop.
- `TodoList.tsx`: bỏ `max-w-[640px]` (nội dung full width), bỏ nút Thêm khỏi header, khung trống nét đứt, tiêu đề "Việc ngày này".
- Chuỗi mới (eyebrow, "Việc ngày này", mô tả theo ngày) vào `src/lib/i18n/vi.ts`; màu, bo góc chỉ dùng token trong `globals.css`.
- Kiểm thử: Vitest cho `formatWeekdayShort`; ảnh chụp thật 390/768/1280 sáng/tối và số đo px (header, tọa độ y hàng chip) lưu `design/<id>/screens/`; không tải Chromium.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0021/](design/feat-0021/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0021/ui-ux-pro-max.md](design/feat-0021/ui-ux-pro-max.md)
- Mã duyệt: `4dc473c5` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0021/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 4dc473c5 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fork = local_07659785-8c48-434d-bc7b-6bc743c5d309 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt b50bea99 duy» (2026-11-24 10:01)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho /todo ở 390 và 1280px, khi chuyển giữa hôm nay, ngày khác và bộ lọc "Sắp tới", thì chiều cao header và tọa độ y hàng chip bằng nhau (đo bằng số px, ghi trong report).
- Cho ngày khác hôm nay, khi hiển thị header, thì badge "Hôm nay" giữ chỗ nhưng ẩn; ngày hiển thị 1 dòng dạng "Thứ Ba, 24/11/2026" (`h1`), eyebrow "Kế hoạch ngày" không phải heading.
- Cho chế độ lọc, khi hiển thị cụm ‹ Hôm nay ›, thì cụm vẫn chiếm chỗ, mờ, `aria-disabled`, không nhận tiêu điểm và không bấm được.
- Cho mọi điều khiển (nút ngày, chip, nút Thêm trong khung trống), thì cao ≥ 44px; chip đang chọn nền accent chữ on-accent; chữ phóng 200% không bị cắt.
- Cho ngày không có việc, khi hiển thị khung trống, thì khung nét đứt có icon, tiêu đề (hôm nay theo hiện tại, ngày khác "Việc ngày này"), mô tả và nút "+ Thêm việc"; header không đổi khi đang tải (chỉ danh sách là skeleton).
- Cho desktop, thì nội dung Main Content full width, không lệch trái 640px; sáng và tối đúng token.
- Chuỗi mới qua `vi.ts`; `formatWeekdayShort` có test; `pnpm test`, `lint`, `build`, `registry.py check`, `validate.py` xanh; ảnh thật 390/768/1280 × sáng/tối trong `design/<id>/screens/`; bảng `truy-vet-thiet-ke.md` điền phần "Sau khi làm xong".

## 9. Checklist
- [x] Tra lại registry (`registry.py find` ngày, header, chip) trước khi code
- [x] Thêm `formatWeekdayShort` vào `src/lib/dates.ts` + test Vitest (nhiều ngày, đầu/cuối năm, cả 7 thứ)
- [x] Thêm chuỗi mới vào `src/lib/i18n/vi.ts`, không hard-code
- [x] Tạo `TodoDayHeader` (eyebrow, h1, badge giữ chỗ) theo mockup đã duyệt
- [x] `TodoDateNav`: prop `disabled`, luôn render, giữ chỗ khi lọc, thanh pill desktop
- [x] `TodoList`: dùng TodoDayHeader, bỏ resolveHeading, bỏ max-w-[640px], bỏ nút Thêm khỏi header, khung trống nét đứt
- [x] Chip đang chọn nổi bật; hàng chip xuống dòng khi thiếu chỗ; nút ≥ 44px; chỉ dùng token màu
- [x] Đo chiều cao header và tọa độ y hàng chip ở hôm nay/ngày khác/lọc, 390 và 1280; ghi số đo
- [x] Chụp ảnh thật 390/768/1280 × sáng/tối vào `design/<id>/screens/`
- [x] Điền phần "Sau khi làm xong" của `truy-vet-thiet-ke.md`
- [x] Cập nhật registry (`+ cmp:TodoDayHeader`, `+ fn:formatWeekdayShort`, `~ cmp:TodoDateNav`, `~ cmp:TodoList`)
- [x] `pnpm test`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py` xanh

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:TodoDayHeader TodoDayHeader({ date, today, children }): JSX.Element — Header trang /todo chiều cao cố định: eyebrow, ngày ngắn, badge Hôm nay giữ chỗ — src/features/todo/components/TodoDayHeader.tsx
+ fn:formatWeekdayShort formatWeekdayShort(date: string): string — Định dạng 'Thứ Ba, 24/11/2026' bằng Intl vi-VN — src/lib/dates.ts
~ cmp:TodoDateNav — thêm prop disabled, luôn render và giữ chỗ khi lọc
~ cmp:TodoList — dùng TodoDayHeader, bỏ resolveHeading và max-w-[640px], khung trống nét đứt

## 11. Nhật ký task
- 2026-11-24 10:01 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 10:15 · started · ready → in-progress
- 2026-11-24 10:22 · review · in-progress → review
- 2026-11-24 10:22 · done · Tối ưu header /todo cố định chiều cao không nhảy bố cục (TodoDayHeader, formatWeekdayShort, TodoDateNav giữ chỗ khi lọc, chip 44px, khung trống nét đứt, Main Content full width).

## 12. Kết quả và Report
Đã hoàn thành `feat-0021`:
- **Định dạng ngày ngắn & Chuỗi giao diện:**
  - Thêm `formatWeekdayShort(date: string): string` trong `src/lib/dates.ts` (định dạng `"Thứ Ba, 24/11/2026"` bằng `Intl.DateTimeFormat("vi-VN")`) và unit test cho đủ 7 thứ cùng ngày đầu/cuối năm trong `tests/unit/dates.test.ts`.
  - Thêm chuỗi mới vào `src/lib/i18n/vi.ts` (`todo.eyebrow: "Kế hoạch ngày"`, `todo.titleOtherDate: "Việc ngày này"`).
- **Thành phần giao diện `/todo` không nhảy bố cục:**
  - Tạo `src/features/todo/components/TodoDayHeader.tsx`: dựng eyebrow `"Kế hoạch ngày"` (`<span>`), tiêu đề `<h1>` 1 dòng (ngày ngắn hoặc tên bộ lọc), badge `"Hôm nay"` luôn giữ chỗ trên cùng hàng với `<h1>` (`invisible` khi không phải hôm nay hoặc đang lọc), và khe `children` cho cụm chuyển ngày.
  - Cập nhật `src/features/todo/components/TodoDateNav.tsx`: thêm prop `disabled`, luôn render để giữ chỗ (khi lọc có `aria-disabled="true"`, `pointer-events-none opacity-40` và không chứa liên kết nhận tiêu điểm), hiển thị 3 nút pill ở mobile và thanh pill liền khối có vạch ngăn ở desktop (`md:`).
  - Cập nhật `src/features/todo/components/TodoFilterChips.tsx`: mỗi chip cao `44px` (`h-11`), chip đang chọn có nền `bg-accent` chữ `text-on-accent` kèm `aria-pressed="true"`, tự xuống dòng (`flex-wrap`) khi thiếu chỗ / chữ phóng 200%.
  - Cập nhật `src/features/todo/components/TodoList.tsx` và `src/app/(site)/todo/page.tsx`: dùng `TodoDayHeader`, bỏ `resolveHeading()`, bỏ giới hạn `max-w-[640px]` (Main Content mở rộng full width), bỏ nút Thêm khỏi header, dựng khung trống nét đứt (`rounded-sheet border-2 border-dashed border-hairline`) với icon `ClipboardCheck`, tiêu đề `"Việc hôm nay"` / `"Việc ngày này"`, mô tả và nút `"+ Thêm việc"` cao `44px`. Skeleton trang `/todo` giữ nguyên `TodoDayHeader` + `TodoDateNav` + `TodoFilterChips`, chỉ danh sách là `SkeletonRow`.
- **Số đo thực tế (0px layout shift) & Ảnh bằng chứng (`design/feat-0021/screens/`):**
  - **Mobile `390×844` (Light & Dark):** `header.y = 20px`, `header.height = 88px`, `header.width = 358px`; `chips.y = 120px`, `chips.height = 44px` ở cả 3 trạng thái Hôm nay (`/todo`), Ngày khác (`/todo?date=2026-12-15`) và Bộ lọc (`/todo?filter=upcoming`) — **độ lệch 0px**.
  - **Tablet `768×800` (Light & Dark):** `header.y = 24px`, `header.height = 68.80px`, `header.width = 624px`; `chips.y = 108.80px`, `chips.height = 44px`.
  - **Desktop `1280×800` (Light & Dark):** `header.y = 101px`, `header.height = 68.80px`, `header.width = 992px` (full width Main Content); `chips.y = 185.80px`, `chips.height = 44px` ở cả 3 trạng thái Hôm nay, Ngày khác và Bộ lọc — **độ lệch 0px**.
  - Đã lưu 14 ảnh chụp thật (390/768/1280 × Light/Dark) vào `design/feat-0021/screens/` và điền đầy đủ mục `"Sau khi làm xong"` trong `design/feat-0021/truy-vet-thiet-ke.md`.
- **Kiểm tra hệ thống:**
  - Cập nhật registry (`+ fn:formatWeekdayShort`, `+ cmp:TodoDayHeader`, `~ cmp:TodoDateNav`, `~ cmp:TodoList`).
  - `vitest run` (11 files, 59 tests pass), `eslint`, `tsc --noEmit`, `next build`, `registry.py check`, `validate.py` đều đạt 100%.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã kiểm chứng 0px layout shift giữa Hôm nay, Ngày khác và Bộ lọc ở 390/768/1280 (sáng/tối), đối chiếu mockup và truy vết thiết kế, không có lỗi tồn đọng.

