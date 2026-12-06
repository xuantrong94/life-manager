---
id: feat-0088
type: feat
epic: "2"
story: "2.6"
title: "Lịch: chạm ô ngày mở chi tiết ngày và nhập nhanh Sự kiện"
description: "Chạm ô ngày trên /calendar mở hộp thoại (desktop) hoặc drawer (điện thoại) liệt kê mục của ngày và tạo nhanh Sự kiện cả ngày."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: c5aac1aa
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-8, FR-12]
phu: [UX-DR5, UX-DR11]
created: 2026-12-06 09:07
closed: 2026-12-06 09:57
closed_by: agent
speckit_dir: specs/086-calendar-day-detail
---

# feat-0088 — Lịch: chạm ô ngày mở chi tiết ngày và nhập nhanh Sự kiện

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Chạm ô ngày trên /calendar mở hộp thoại (desktop) hoặc drawer (điện thoại) liệt kê mục của ngày và tạo nhanh Sự kiện cả ngày.

## 2. Yêu cầu thô
Epic lịch, thêm task cho phép click vào ngày để tạo nhanh todo

(Làm rõ vòng 1: "thay đổi yêu cầu, tập trung sự kiện trên lịch, todo là mục khác tôi mô tả nhầm"; "click vào ô mở modal (desktop) hoặc bottom drawer (mobile) hiện sự kiện trong ngày đó, trong modal này thêm button tạo nhanh sự kiện".)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Việc (todo) không phải Mục lịch nên không hiện trên Lịch; tạo Việc từ Lịch xử lý thế nào? | thay đổi yêu cầu, tập trung sự kiện trên lịch, todo là mục khác tôi mô tả nhầm |
| 1 | Phạm vi và loại trừ | Tạo nhanh từ ô ngày chỉ tạo Việc hay cho chọn Việc / Sự kiện? | chỉ sự kiện |
| 1 | Bố cục | Chạm ô ngày hiện là chọn ngày; muốn tạo nhanh bằng thao tác nào? | click vào ô mở modal (desktop) hoặc bottom drawer (mobile) hiện sự kiện trong ngày đó, trong modal này thêm button tạo nhanh sự kiện |
| 1 | Phụ thuộc và rủi ro | Gắn task vào story nào của Epic 2? | Story 2.6 Lịch tháng/tuần |
| 2 | Bố cục | Danh sách Sự kiện inline dưới lưới (EventList) xử lý sao khi có modal/drawer ngày? | calendar hiển thị title, click ô ngày hiển thị chi tiết ngày, mỗi sự kiện cũng nhiều thông tin hơn |
| 2 | Bố cục | Bấm tạo nhanh Sự kiện trong modal/drawer thì biểu mẫu hiện thế nào? | Nhập nhanh ngay trong modal |
| 2 | Bố cục | Modal/drawer ngày hiển thị những Mục lịch nào? | Theo chip lọc đang bật |
| 2 | Phạm vi và loại trừ | Khối Lịch tháng trên Dashboard có đổi theo không? | Không, chỉ trang /calendar |
| 3 | Bố cục | Mỗi Sự kiện trong modal/drawer ngày hiện thêm thông tin gì? | Giờ bắt đầu–kết thúc / Cả ngày, Ghi chú, Màu / loại |
| 3 | Lỗi và ca biên | Nhập nhanh tạo Sự kiện với mặc định gì? | Cả ngày, màu mặc định |
| 3 | Trạng thái lỗi, rỗng, tải | Rỗng, mất mạng, lưu lỗi, Esc/Back, Enter trên ô ngày, sáng/tối xử lý thế nào? | Theo chuẩn sẵn có |
| 3 | Phạm vi và loại trừ | Trên điện thoại ô ngày rất hẹp; danh sách inline có bỏ không? | ở mobile lịch hiển thị thông tin theo tuần, mỗi item là 1 card xếp chồng thành 7 card, bổ sung controller previous/next thuần và input chọn ngày |
| 4 | Phụ thuộc và rủi ro | Phạm vi lớn; tạo mấy task? | Hai task (task này: modal/drawer ngày + nhập nhanh; task sau: tuần 7 card trên điện thoại) |
| 4 | Duyệt thiết kế | Mockup design/mockup-lich-ngay.html đã ổn chưa? | Duyệt |
| 4 | Tái sử dụng registry | Dùng lại Sheet, createEventAction, EventRowMenu, EventSheet, describeEventDay, DatePicker, shiftCalendarDate; tạo DayDetailSheet + QuickEventInput; EventList chuyển vào DayDetailSheet. Đồng ý? | Đồng ý |
| 4 | Dữ liệu và cách ly người dùng | Không bảng mới, không migration; lưu qua createEventAction (lọc user_id sẵn có). Đồng ý? | Đồng ý |
| 4 | Truy cập | Enter/Space mở hộp thoại, focus ô nhập nhanh, Esc/Back đóng và trả focus, vùng chạm ≥ 44px, chữ 200%. Đủ chưa? | Đủ |
| 4 | Nội dung chữ | Chuỗi như mockup ("Thêm sự kiện cả ngày…", "Thêm chi tiết", "Đã thêm …"). Đủ chưa? | Đủ |
| 4 | Tài nguyên và banner | Không ảnh, banner hay thư viện mới. Đủ chưa? | Đủ |
| 4 | Chế độ sáng tối | Chỉ dùng token màu sẵn có cho sáng/tối. Đủ chưa? | Đủ |
| 4 | Kiểm thử | Mức kiểm thử? | Unit + DB + trình duyệt |

## 4. Phân tích và gợi ý
- **Thuật ngữ (PRD §3):** Sự kiện là mục người dùng tạo trên Lịch (giờ bắt đầu/kết thúc hoặc cả ngày, có thể lặp); Việc là mục trong To-do (có hạn, thời lượng, trạng thái xong) và không phải Mục lịch. Yêu cầu gốc nói "todo" là nhầm; người dùng chốt chỉ tạo Sự kiện.
- **Phạm vi:** trang `/calendar` ở mọi độ rộng. Chạm (hoặc Enter/Space) một ô ngày trong phạm vi mở `Sheet` chi tiết ngày: hộp thoại từ 768px, drawer dưới 768px. Nội dung: tiêu đề ngày, số mục, ô nhập nhanh Sự kiện, liên kết "Thêm chi tiết", danh sách Sự kiện và Hóa đơn theo chip đang bật, mỗi Sự kiện có giờ hoặc "Cả ngày" (kèm "Ngày k/n"), dòng lặp, ghi chú tối đa 3 dòng, thanh màu; Hóa đơn chỉ đọc có nhãn "Hóa đơn" và mở tab Hóa đơn.
- **Bỏ danh sách inline dưới lưới**; ô ngày desktop giữ nhãn tiêu đề (tháng tối đa 3 + "+n nữa").
- **Nhập nhanh:** chỉ tiêu đề; Enter hoặc "Thêm" tạo Sự kiện cả ngày một ngày, màu mặc định, không lặp, qua `createEventAction`. Thành công: mục mới hiện trong danh sách, ô nhập trống và giữ focus, toast "Đã thêm …". "Thêm chi tiết" mở `EventSheet` đầy đủ, điền sẵn ngày và tiêu đề đã gõ.
- **Loại trừ:** tạo Việc từ Lịch; Dashboard (giữ chạm ngày → `/calendar?date=`); bố cục tuần 7 card trên điện thoại (task sau, blocked-by task này); sửa một lần lặp riêng lẻ (v2).
- **Trạng thái:** rỗng "Chưa có sự kiện trong ngày này." + ô nhập được focus; mất mạng: ô và nút `aria-disabled` + dòng báo, bấm thì toast; lưu lỗi giữ chữ đã gõ + toast; tiêu đề trống hoặc quá dài theo `eventSchema`; tắt hết chip vẫn mở hộp thoại, danh sách hiện câu nhắc bật chip, nhập nhanh vẫn dùng được.
- **Điều hướng:** ô ngày vẫn cập nhật `?date=`; hộp thoại mở bằng trạng thái + một mục lịch sử của `Sheet` (Back đóng, bug-0084); `?edit=<id>` từ Tìm kiếm chung (feat-0087) vẫn mở sheet sửa đúng Sự kiện — cần chuyển `useEditFromUrl` sang nơi mới mà không hỏng.
- **Rủi ro:** chồng sheet (DayDetailSheet → EventSheet / EventRowMenu xác nhận xóa) và lịch sử Back; roving tabindex của `CalendarGrid` hiện dùng `Link` — Enter phải mở hộp thoại thay vì chỉ điều hướng; tránh hai lần mở khi đổi `?date=`.
- **AD:** AD-1 user_id qua action sẵn có; AD-4 ngày theo múi giờ; AD-7 chỉ token màu; AD-8 chuỗi ở `vi.ts`; AD-10 tên component ở className gốc. Next.js 16: đọc `node_modules/next/dist/docs` về `useSearchParams`/`router.replace` trước khi sửa.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Sheet | Hộp thoại (desktop) / drawer (mobile) chi tiết ngày | Giống: đã tự đổi dialog/drawer theo 768px, có Back | Cần | Tái sử dụng | Không dựng modal thứ hai | Đồng ý (Recommended) |
| cmp:EventList | Danh sách Sự kiện + Hóa đơn của ngày | Giống: hàng Sự kiện, Hóa đơn chỉ đọc, ?edit=; khác: thêm ghi chú, nhãn loại, nằm trong hộp thoại | Cần | Mở rộng | Bỏ vị trí dưới lưới, chuyển vào DayDetailSheet | calendar hiển thị title, click ô ngày hiển thị chi tiết ngày, mỗi sự kiện cũng nhiều thông tin hơn |
| cmp:EventSheet, act:createEventAction | Tạo Sự kiện nhanh và "Thêm chi tiết" | Giống: tạo Sự kiện; khác: chỉ tiêu đề, mặc định cả ngày; EventSheet nhận giá trị điền sẵn | Cần | Mở rộng | Một đường lưu duy nhất | Nhập nhanh ngay trong modal (Recommended) |
| cmp:QuickAddSheet, fn:resolveQuickAddDate | Thêm Sự kiện theo ngày đang xem | Giống: mở EventSheet với ngày; khác: menu + chung, không gắn ô ngày | Không | Tái sử dụng | Nút + vẫn là lối chung | Đồng ý (Recommended) |
| cmp:CalendarGrid | Chạm ô mở chi tiết ngày | Giống: ô ngày, nhãn tiêu đề desktop; khác: mở hộp thoại | Cần | Mở rộng | Giữ roving tabindex | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên mới là đề xuất; đổi tên thì sửa registry-changes trước khi ghi registry.

- `src/features/calendar/components/DayDetailSheet.tsx` (mới): bọc `cmp:Sheet`, nhận ngày, Sự kiện, Hóa đơn, cờ tắt hết chip; chứa `QuickEventInput` và danh sách (tách phần hàng từ `EventList`).
- `src/features/calendar/components/QuickEventInput.tsx` (mới): ô tiêu đề + nút "Thêm", gọi `createEventAction` với cả ngày một ngày, màu mặc định đầu `EVENT_COLORS`; `requiresOnline`; liên kết "Thêm chi tiết" mở `EventSheet` có `initialTitle`, `initialDate`.
- `EventList.tsx`: thành danh sách thuần dùng trong hộp thoại (thêm ghi chú 3 dòng, nhãn "Hóa đơn"); bỏ nút "Thêm sự kiện" và vị trí dưới lưới; `useEditFromUrl` chuyển lên trang/hộp thoại để `?edit=` vẫn mở sheet sửa.
- `CalendarGrid.tsx`: chạm/Enter/Space ô trong phạm vi mở hộp thoại (callback) đồng thời đồng bộ `?date=` bằng thay thế; trả focus về ô khi đóng.
- `EventSheet.tsx`: thêm prop giá trị điền sẵn (tiêu đề, ngày bắt đầu).
- `src/app/(site)/calendar/page.tsx`: bỏ `EventList` dưới lưới, truyền dữ liệu ngày vào client wrapper.
- Hàm thuần nếu cần: `buildQuickEventInput(title, date)` trong `calendar/logic.ts` kèm Vitest.
- Chuỗi ở `src/lib/i18n/vi.ts` (AD-8); chỉ token màu (AD-7). Không bảng, không migration, không thư viện mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0088/](design/feat-0088/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0088/ui-ux-pro-max.md](design/feat-0088/ui-ux-pro-max.md)
- Mã duyệt: `c5aac1aa` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0088/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt c5aac1aa — nguyên văn người dùng: «duyệt c5aac1aa» (2026-12-06 09:07)

## 8. Phạm vi và tiêu chí chấp nhận
- Trên `/calendar` (tháng và tuần, 1280 và 768), chạm hoặc Enter/Space một ô ngày mở hộp thoại chi tiết ngày; dưới 768px mở drawer. Ô ngoài phạm vi không mở.
- Hộp thoại hiện tiêu đề ngày, số mục, Sự kiện (thanh màu, giờ hoặc "Cả ngày", "Ngày k/n", dòng lặp, ghi chú tối đa 3 dòng) và Hóa đơn chỉ đọc có nhãn, đúng theo chip đang bật.
- Gõ tiêu đề + Enter tạo Sự kiện cả ngày màu mặc định cho đúng ngày đó; mục mới hiện ngay trong hộp thoại và trên ô lưới; ô nhập trống và giữ focus; toast "Đã thêm …".
- "Thêm chi tiết" mở EventSheet điền sẵn ngày và tiêu đề; lưu xong quay về hộp thoại ngày.
- Sửa/xóa (kèm Hoàn tác 6 giây) qua menu ⋯ ngay trong hộp thoại vẫn đúng; Sự kiện lặp ghi "cả chuỗi".
- Không còn danh sách Sự kiện dưới lưới; ô desktop vẫn có nhãn tiêu đề.
- Rỗng, mất mạng, lưu lỗi (giữ chữ), tiêu đề trống, tắt hết chip đúng như mockup.
- Esc, nút ×, chạm nền, Back đều đóng và trả focus về ô ngày; `?edit=<id>` từ Tìm kiếm chung vẫn mở sheet sửa đúng Sự kiện.
- Hai tài khoản không thấy hoặc tạo được Sự kiện của nhau.
- Khớp mockup ở 390/768/1280, sáng và tối; vùng chạm ≥ 44px; chữ 200% không vỡ; đi hết bằng bàn phím.

## 9. Checklist
- [x] Hàm thuần dựng dữ liệu Sự kiện nhanh (cả ngày, màu mặc định) kèm Vitest
- [x] QuickEventInput: Enter/Thêm, requiresOnline, lưu lỗi giữ chữ, toast, giữ focus
- [x] DayDetailSheet dựng trên Sheet: dialog ≥768px, drawer <768px, tiêu đề, số mục, rỗng, tắt hết chip
- [x] Hàng Sự kiện thêm ghi chú 3 dòng, nhãn Hóa đơn; menu ⋯ sửa/xóa/Hoàn tác trong hộp thoại
- [x] EventSheet nhận tiêu đề và ngày điền sẵn; "Thêm chi tiết" mở và quay về hộp thoại
- [x] CalendarGrid: chạm/Enter/Space mở hộp thoại, đồng bộ ?date=, trả focus khi đóng
- [x] Bỏ EventList dưới lưới; ?edit= vẫn mở sheet sửa; Back đóng đúng (hồi quy bug-0084)
- [x] test:db tạo Sự kiện nhanh cách ly hai người dùng
- [x] Chuỗi ở vi.ts; chỉ token màu; className tên component
- [x] Kiểm trình duyệt 390/768/1280 sáng và tối, bàn phím, chữ 200%; ảnh vào design/<id>/screens/
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:DayDetailSheet
+ cmp:QuickEventInput
+ fn:buildQuickEventInput
~ cmp:EventList
~ cmp:EventSheet
~ cmp:CalendarGrid
~ route:/calendar

## 11. Nhật ký task
- 2026-12-06 09:07 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-06 09:36 · started · ready → in-progress
- 2026-12-06 09:57 · review · in-progress → review
- 2026-12-06 09:57 · done · Lịch: chạm ô ngày mở chi tiết ngày (hộp thoại/drawer) và nhập nhanh Sự kiện cả ngày

## 12. Kết quả và Report
## Đã làm
- Chạm, Enter hoặc Space trên ô ngày của `/calendar` mở `DayDetailSheet` (dựng trên `Sheet`: hộp thoại từ 768px, drawer dưới 768px) gồm tiêu đề ngày, số mục, ô nhập nhanh và danh sách Sự kiện + Hóa đơn theo chip lọc.
- `QuickEventInput`: Enter/"Thêm" tạo Sự kiện cả ngày, màu mặc định qua `createEventAction` (`buildQuickEventInput`); thành công xóa ô, giữ focus, toast "Đã thêm …"; tiêu đề trống báo lỗi; mất mạng `aria-disabled` + dòng báo. "Thêm chi tiết" mở `EventSheet` điền sẵn ngày và tiêu đề (prop mới `defaultTitle`).
- `EventList` thành danh sách trong hộp thoại (ghi chú tối đa 3 dòng); bỏ danh sách dưới lưới và nút "Thêm sự kiện" cũ. `CalendarGrid` điều phối hộp thoại, EventSheet thêm/sửa (mở sheet Sự kiện thì đóng hộp thoại, đóng thì mở lại) và `?edit=`.
- Ô trong kỳ đang xem đồng bộ `?date=` bằng `history.replaceState` (không tải lại); ô ngoài tháng chỉ mở chi tiết, giữ địa chỉ.
- Chuỗi mới ở `vi.ts` (`calendar.dayDetail.*`), bỏ 3 chuỗi không còn dùng.

## Kiểm thử
- Vitest: 386/386 (thêm 3 test `buildQuickEventInput`). test:db (Postgres local): 182/182, thêm 2 test nhập nhanh và cách ly người dùng. tsc, eslint, `next build` đạt.
- Trình duyệt (Cốc Cốc, bản build cổng 3100, DB local) ở 390/768/1280: 37 kiểm tra mỗi độ rộng đều PASS (mở/đóng, Esc, Back, Enter/Space, focus trả về ô, nhập nhanh, lỗi tiêu đề trống, Thêm chi tiết, Sửa qua menu rồi quay lại, ?edit=, tắt hết chip, mất mạng, ô ngoài tháng, chữ 200%, không lỗi console).
- Ảnh chụp: `design/feat-0088/screens/` gồm feat-0088-{390,768,1280}-{light,dark}.png và state-offline-*.png.

## Lệch kế hoạch
- Không tạo hàm mới ngoài kế hoạch. Ô ngày đổi từ `Link` sang `button` để chạm mở hộp thoại thay vì điều hướng.
- Code-review do agent tự rà soát diff (không chạy bộ reviewer song song).

## Việc còn lại
- feat-0089: tuần 7 card trên điện thoại.
- Nút "Hôm nay" của toolbar vẫn tính `aria-current` theo ngày máy chủ đến lần điều hướng sau (không ảnh hưởng chức năng).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff: hoàn tác định dạng lạc ở actions/queries/schema/logic; không còn phát hiện mở. Kiểm thử unit, db, build và trình duyệt 390/768/1280 đều đạt.

