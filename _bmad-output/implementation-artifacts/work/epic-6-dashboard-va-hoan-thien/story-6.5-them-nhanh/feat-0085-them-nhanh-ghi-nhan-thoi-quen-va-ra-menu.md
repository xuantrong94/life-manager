---
id: feat-0085
type: feat
epic: "6"
story: "6.5"
title: "Thêm nhanh: ghi nhận thói quen và rà menu +"
description: "Menu + ghi nhận thói quen qua sheet chọn mà không rời trang, rà ngày mặc định và sửa lỗi hydration của nút +."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 02ec8332
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-40]
phu: [UX-DR3, UX-DR11]
created: 2026-12-05 21:25
closed: 2026-12-05 21:43
closed_by: agent
speckit_dir: specs/083-quick-add-habit
---

# feat-0085 — Thêm nhanh: ghi nhận thói quen và rà menu +

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Menu + ghi nhận thói quen qua sheet chọn mà không rời trang, rà ngày mặc định và sửa lỗi hydration của nút +.

## 2. Yêu cầu thô
làm epic 6 trước

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Bắt đầu epic 6 từ story 6.5; task gồm những gì (mục Thói quen còn hiện toast "đang chuẩn bị")? | Thói quen + rà cả menu |
| 1 | Bố cục | Chọn "Ghi nhận thói quen" trong menu "+" thì thao tác thế nào? | Chọn thói quen rồi mở sheet |
| 1 | Phạm vi và loại trừ | Mục "Ghi chú" đang chuyển sang /notes/new, FR-40 ghi "không rời trang": xử lý thế nào? | Giữ chuyển trang |
| 1 | Lỗi và ca biên | Đang xem ngày khác thì Bản ghi thói quen ghi vào ngày nào? | Luôn là hôm nay |
| 2 | Dữ liệu và cách ly người dùng | Danh sách thói quen tải lúc nào (chỉ của người đăng nhập, dùng listHabitsToday)? | Khi mở mục Thói quen |
| 2 | Lỗi và ca biên | Thói quen kiểu đánh dấu đã xong hôm nay xử lý thế nào trong danh sách chọn? | Vẫn hiện, ghi đã xong |
| 2 | Trạng thái lỗi, rỗng, tải | Chưa có thói quen, tải lỗi hoặc mất mạng thì sao? | Liên kết chữ và Thử lại |
| 2 | Kiểm thử | Mức kiểm thử cho task 6.5? | Unit + DB + trình duyệt |
| 3 | Duyệt thiết kế | Duyệt mockup sheet "Ghi nhận thói quen" (mockup-sang.png, mockup-toi.png)? | Duyệt |
| 3 | Bố cục | Điện thoại là bottom sheet, màn rộng là hộp thoại như các sheet hiện có? | Duyệt |
| 3 | Chế độ sáng tối | Sáng và tối theo mockup, dùng token sẵn có? | Duyệt |
| 3 | Nội dung chữ | Dùng nội dung chữ như mockup? | Duyệt |
| 3 | Tài nguyên và banner | Không thêm ảnh hay banner? | Duyệt |
| 3 | Tái sử dụng registry | Dùng lại QuickAddSheet, HabitLogSheet, listHabitsToday, logHabitAction, setHabitCheckAction; thêm sheet chọn, action chỉ đọc, tách toast Hoàn tác dùng chung? | Đồng ý |
| 3 | Truy cập | Dòng là nút ≥ 44px, bàn phím, trả tiêu điểm về nút "+", role=alert, aria-busy, "Đã xong" có chữ và biểu tượng? | Đủ |
| 3 | Phụ thuộc và rủi ro | Lỗi hydration ở nút "+" chưa rõ nguyên nhân: xử lý thế nào nếu khó? | Tái hiện trước, sửa được thì sửa |

## 4. Phân tích và gợi ý
- Phạm vi: FR-40 (story 6.5). Menu "+" và các mục Việc, Sự kiện, Giao dịch, Ghi chú đã có từ story trước; phần thiếu là Ghi nhận thói quen. Loại trừ: ghi bù ngày cũ, tạo thói quen trong sheet, sheet ghi chú nhanh, tìm kiếm chung (6.6), xuất dữ liệu (6.7), thói quen trên To-do và Lịch (4.9), thẻ Ghi chú trên Dashboard, e2e (6.10).
- Ngoại lệ được duyệt so với FR-40: mục Ghi chú vẫn chuyển sang `/notes/new`.
- Ngày mặc định: `QuickAddSheet` đã đọc ngày đang xem ở `/todo` và `/calendar`; cần rà lại, đưa logic thành hàm thuần để test. Bản ghi thói quen luôn do máy chủ tính ngày (AD-4).
- Danh sách chỉ tải khi mở mục (AD-1: lọc `user_id` ở máy chủ); đóng rồi mở lại phải lấy số mới, kết quả của lượt tải cũ không đè lượt mới.
- Toast Hoàn tác của tab Hôm nay nằm trong `HabitToday`; tách phần dùng chung mà không đổi hành vi tab Hôm nay (cập nhật lạc quan, chặn chạm hai lần).
- Ghi khi đang đứng ở `/`, `/habits`, `/habits/[id]` phải thấy số mới; `revalidateHabitPages` hiện chưa liệt kê `/`, cần kiểm trên trình duyệt.
- Rủi ro: sheet mở chồng sheet (chọn → ghi) đụng cơ chế lịch sử Back (bug-0084); cần kiểm Back và trả tiêu điểm.
- Rủi ro: lỗi hydration chưa rõ nguyên nhân (nghi do fallback Suspense của `QuickAddSlot` bị thay khi sheet đang mở, chưa kiểm chứng). Tái hiện trước; không tái hiện được hoặc phải sửa lớn khung trang thì ghi kết quả và tách task bug.
- AD: không bảng, không migration; chuỗi ở `vi.ts`; chỉ token màu.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:QuickAddSheet, cmp:QuickAddButton | Mục Ghi nhận thói quen, ngày mặc định, hydration | Giống: cùng menu "+" | Cần | Mở rộng | Hoàn thiện FR-40 | Thói quen + rà cả menu (Recommended) |
| cmp:HabitLogSheet | Biểu mẫu ghi nhận từ "+" | Giống | Cần | Tái sử dụng | Biểu mẫu sẵn có | Chọn thói quen rồi mở sheet (Recommended) |
| fn:listHabitsToday, act:logHabitAction, act:setHabitCheckAction, act:undoHabitLogAction | Đọc, ghi, hoàn tác Bản ghi | Giống | Cần | Tái sử dụng | Không viết đường ghi thứ hai | Đồng ý (Recommended) |
| cmp:HabitToday | Toast Hoàn tác dùng chung | Giống: cùng toast; khác: tab Hôm nay cập nhật lạc quan | Cần | Mở rộng | Tách phần dùng chung | Đồng ý (Recommended) |
| cmp:HabitToday (danh sách) | Sheet chọn thói quen | Khác: chỉ chọn, không có nút ghi nhanh | Cần | Tạo mới | Danh sách gọn trong sheet | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `features/habits/actions.ts`: `listHabitsTodayAction` (chỉ đọc, qua `safeAction`, ngày tính ở máy chủ, gọi `listHabitsToday`).
- `features/habits/components/HabitPickerSheet.tsx` (mới): sheet chọn, đang tải, rỗng, lỗi, mở `HabitLogSheet`.
- `features/habits/components/habit-log-feedback.ts` (mới): `notifyHabitLogSaved` — toast và Hoàn tác dùng chung với `HabitToday`.
- `lib/quick-add.ts`: `resolveQuickAddDate` (hàm thuần thay hai hàm trùng trong `QuickAddSheet`) kèm Vitest.
- Mở rộng `QuickAddSheet`; sửa `QuickAddButton`/`AppShell` nếu cần cho hydration.
- Dùng lại `Sheet`, `HabitLogSheet`, `describePeriodProgress`, `HABIT_ICON_COMPONENTS`, `CARD_COLORS`, `Skeleton`, `useRequireOnline`, `notifyUndo`.
- Chuỗi ở `src/lib/i18n/vi.ts`. Không bảng, không migration, không thư viện mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0085/](design/feat-0085/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0085/ui-ux-pro-max.md](design/feat-0085/ui-ux-pro-max.md)
- Mã duyệt: `02ec8332` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0085/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 02ec8332 — nguyên văn người dùng: «duyệt 02ec8332» (2026-12-05 21:25)

## 8. Phạm vi và tiêu chí chấp nhận
- Ở mọi khu vực, "+" → "Ghi nhận thói quen" mở sheet liệt kê thói quen chưa lưu trữ kèm tiến độ kỳ; kiểu đánh dấu đã xong ghi "Đã xong hôm nay" (FR-001).
- Chạm một thói quen mở biểu mẫu ghi nhận; lưu xong ở nguyên trang, số liệu đang hiện cập nhật, có toast Hoàn tác xóa đúng lần ghi (FR-002).
- Đang tải có khung chờ; chưa có thói quen có liên kết sang trang Thói quen; tải lỗi có "Thử lại"; mất mạng không ghi được (FR-003).
- Việc, Sự kiện, Giao dịch mở từ "+" lấy ngày đang xem ở `/todo`, `/calendar`, nơi khác lấy hôm nay; Bản ghi thói quen luôn cho hôm nay; Ghi chú vẫn sang `/notes/new` (FR-004).
- Bấm "+" sớm ở `/habits` không còn lỗi hydration trên console, hoặc có ghi nhận tái hiện kèm task bug tách riêng (FR-005).
- Người dùng này không thấy và không ghi được thói quen của người khác.
- Tab Hôm nay giữ nguyên hành vi ghi nhanh và Hoàn tác.
- Khớp thiết kế ở 390/768/1280, sáng và tối; chữ 200% không vỡ; đi hết bằng bàn phím, đóng sheet trả tiêu điểm về "+"; Back đóng sheet đúng.

## 9. Checklist
- [x] Tái hiện lỗi hydration ở nút "+" và ghi bằng chứng; sửa nếu trong phạm vi
- [x] resolveQuickAddDate kèm Vitest; QuickAddSheet dùng hàm này
- [x] listHabitsTodayAction kèm test:db (cách ly hai người dùng, bỏ thói quen lưu trữ)
- [x] Tách toast Hoàn tác dùng chung; tab Hôm nay không đổi hành vi
- [x] HabitPickerSheet: danh sách, đang tải, rỗng, lỗi + Thử lại, mất mạng
- [x] Nối mục "Ghi nhận thói quen" với HabitLogSheet; trang đang đứng cập nhật
- [x] Chuỗi ở vi.ts; chỉ token màu
- [x] Kiểm trình duyệt cả 5 mục menu, bàn phím, Back, chữ 200%; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ act:listHabitsTodayAction
+ cmp:HabitPickerSheet
+ fn:notifyHabitLogSaved
+ fn:resolveQuickAddDate
~ cmp:QuickAddSheet
~ cmp:HabitLogSheet
~ cmp:HabitToday

## 11. Nhật ký task
- 2026-12-05 21:25 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-05 21:26 · started · ready → in-progress
- 2026-12-05 21:42 · review · in-progress → review
- 2026-12-05 21:43 · done · Menu +: ghi nhận thói quen qua sheet chọn, có Hoàn tác (feat-0085)

## 12. Kết quả và Report
**Đã làm:** mục "Ghi nhận thói quen" của menu "+" mở `HabitPickerSheet` (đang tải, rỗng, lỗi + "Thử lại", "Đã xong hôm nay"), chọn một dòng mở `HabitLogSheet`; ghi xong ở nguyên trang, có toast Hoàn tác (`notifyHabitLogSaved`, tab Hôm nay dùng chung phần dựng toast); `listHabitsTodayAction`; ngày mặc định gom vào `resolveQuickAddDate`; Server Action thói quen làm mới thêm trang chủ. Không bảng, không migration.

**Kiểm thử:** vitest 370/370; test:db 175/175 trên Postgres local; tsc, eslint, build đạt. Playwright (Cốc Cốc, localhost, 390 và 1280): cả 5 mục menu, Hoàn tác, Back, Escape, trả tiêu điểm, bàn phím, tab Hôm nay, trang chi tiết, trang chủ, đang tải, tải lỗi, mất mạng, chữ 200%, dòng cao ≥ 44px đều đạt, không lỗi console. Ảnh ở `design/feat-0085/screens/` (390, 768, 1280 × light, dark).

**Lỗi hydration (FR-005):** không tái hiện được trên bản dev và bản build (`specs/083-quick-add-habit/evidence/hydration.md`). Thấy lỗi khác: sheet "+" mở khi dữ liệu chưa tải xong bị tự đóng (1280), ở 390 nút "+" chưa phản hồi trong lúc chờ. Chưa sửa vì phải đổi khung `AppShell`; đã ghi vào `deferred-work.md`, cần task bug riêng khi người dùng duyệt.

**Lệch so với kế hoạch:** không sửa `QuickAddButton`/`AppShell`; thêm prop `fallbackFocus` cho `HabitLogSheet`; mục 10 của task đổi `~ cmp:QuickAddButton` thành `~ cmp:HabitLogSheet` cho đúng mã đã sửa.

**Việc còn lại:** chưa commit.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff và kiểm trình duyệt; không chạy reviewer độc lập

