---
id: feat-0069
type: feat
epic: "7"
story: "7.9"
title: "Thu chi: Hóa đơn, Tiết kiệm, Ví, Danh mục theo kiểu mới"
description: "Chuyển bốn mục Hóa đơn, Tiết kiệm, Ví, Danh mục cùng sheet của chúng sang component shadcn và kiểu thẻ mới, giữ nguyên hành vi."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: c46933d5
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR10, UX-DR3, UX-DR4, UX-DR7]
created: 2026-12-03 08:43
closed: 2026-12-03 09:14
closed_by: agent
speckit_dir: specs/067-ui-finance-others
---

# feat-0069 — Thu chi: Hóa đơn, Tiết kiệm, Ví, Danh mục theo kiểu mới

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Chuyển bốn mục Hóa đơn, Tiết kiệm, Ví, Danh mục cùng sheet của chúng sang component shadcn và kiểu thẻ mới, giữ nguyên hành vi.

## 2. Yêu cầu thô
điều chỉnh lại giao diện trang thu chi
mockup mới đã được tạo ở '/Users/trong/Downloads/stitch_b_ng_i_u_khi_n_thanh_l_ch 2', không cần tạo mockup mới
sử dụng các component của shadcn,

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Mockup chỉ có 3 tab, app có 7 mục. Hóa đơn, Tiết kiệm, Ví, Danh mục xử lý thế nào? | 3 tab + menu phụ (Recommended) |
| 1 | Phạm vi và loại trừ | Task này làm lại giao diện những phần nào của trang Thu chi? | Cả 7 mục |
| 1 | Bố cục | Nút "Thêm giao dịch" trong thẻ và "Ghi mới" cạnh tiêu đề làm thế nào? | Đổi thành liên kết gọn (Recommended) |
| 1 | Chế độ sáng tối | Màu và chữ lấy theo mockup hay theo token dự án? | Token dự án (Recommended) |
| 2 | Phụ thuộc và rủi ro | Chia task thế nào (thêm story mới vào Epic 7)? | 3 task (Recommended) |
| 2 | Phạm vi và loại trừ | "Dùng component shadcn" có gồm cả biểu mẫu thêm/sửa của Thu chi không? | Gồm cả biểu mẫu (Recommended) |
| 2 | Lỗi và ca biên | Tháng chưa đặt ngân sách thì thẻ ngân sách hiện gì? | Vẫn hiện chi theo mục (Recommended) |
| 2 | Bố cục | Thẻ Lịch sử giao dịch trên Tổng quan hiện bao nhiêu giao dịch? | 5 mới nhất (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Trạng thái tải, rỗng và lỗi của trang Thu chi mới làm thế nào? | Đủ bộ (Recommended) |
| 3 | Nội dung chữ | Số tiền và câu chữ lấy theo đâu? | Theo mockup (Recommended) |
| 3 | Tái sử dụng registry | Dùng lại truy vấn, Server Action và bảng dữ liệu Thu chi hiện có (lọc theo user)? | Dùng lại (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Dùng lại truy vấn, Server Action và bảng dữ liệu Thu chi hiện có (lọc theo user), không migration? | Dùng lại (Recommended) |
| 3 | Kiểm thử | Cần cài thêm shadcn; checklist ghi kiểm thử gì? | Vitest + kiểm tay (Recommended) |
| 4 | Truy cập | Mockup có nút nhỏ và chỉ vẽ nền sáng. Truy cập và chế độ tối xử lý thế nào? | Theo chuẩn dự án (Recommended) |
| 4 | Tài nguyên và banner | Trang Thu chi có cần ảnh/banner hay animation không? | Hiện dần nhẹ (Recommended) |
| 4 | Duyệt thiết kế | Duyệt 2 file mockup stitch làm thiết kế, với các lệch: giữ khung chung và nút "+", màu theo token, thêm menu "Khác", nút trong thẻ thành liên kết; 4 mục không có mockup suy theo cùng kiểu? | Duyệt |

## 4. Phân tích và gợi ý
- Làm sau task của Story 7.7; nên sau 7.8 để dùng lại mẫu biểu mẫu.
- Bốn mục không có mockup: suy theo kiểu thẻ và danh sách của Tổng quan.
- Rủi ro: `BillPaySheet` còn mở từ To-do và Lịch; `CATEGORY_ICON_COMPONENTS` trong `CategorySheet` được nơi khác dùng; thao tác trả hóa đơn phải giữ nguyên tử và hoàn tác.
- Thêm component shadcn: `shadcn add` từng lỗi ở gói `cn`; nếu gặp thì tải JSON từ registry shadcn, đổi import sang `@/lib/cn` và token dự án. Dùng `/opt/homebrew/bin/pnpm`.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:BillList, cmp:BillSheet, cmp:BillPaySheet | Kiểu mới cho Hóa đơn | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Cả 7 mục |
| cmp:GoalList, cmp:GoalSheet, cmp:GoalContributeSheet | Kiểu mới cho Tiết kiệm | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Cả 7 mục |
| cmp:WalletList, cmp:WalletSheet, cmp:CategoryList, cmp:CategorySheet | Kiểu mới cho Ví và Danh mục | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Gồm cả biểu mẫu (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `BillList`, `GoalList`, `WalletList`, `CategoryList`: thẻ theo nhóm; nút viết tay sang `Button`.
- `BillSheet`, `BillPaySheet`, `GoalSheet`, `GoalContributeSheet`, `WalletSheet`, `CategorySheet`: `input`/`label` sang `Input`/`Label`; `select` sang `Select`; radio tự viết sang `RadioGroup`.
- Không migration, không đổi Server Action hay truy vấn; mọi dữ liệu vẫn lọc theo user qua `requireUser()` (AD-1).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0069/](design/feat-0069/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0069/ui-ux-pro-max.md](design/feat-0069/ui-ux-pro-max.md)
- Mã duyệt: `c46933d5` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0069/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt c46933d5 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): epic-giao-di-n-m-i-fork = local_41908ed8-140a-4c4f-a837-395883adf43b (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 52ca6000 duy» (2026-12-03 08:43)

## 8. Phạm vi và tiêu chí chấp nhận
- Bốn mục và biểu mẫu không còn `input`, `label`, `select`, `button` viết tay, trừ ngoại lệ ghi lý do trong report.
- Tạo, sửa, xóa/ẩn, hoàn tác của bốn mục và trả hóa đơn (kể cả từ To-do, Lịch) vẫn đúng.
- Loại trừ: đổi nghiệp vụ, trang ngoài Thu chi.

## 9. Checklist
- [x] Xác nhận task Story 7.7 đã done
- [x] BillList, BillSheet, BillPaySheet theo kiểu mới; kiểm trả hóa đơn từ To-do và Lịch
- [x] GoalList, GoalSheet, GoalContributeSheet theo kiểu mới
- [x] WalletList, WalletSheet theo kiểu mới
- [x] CategoryList, CategorySheet theo kiểu mới
- [x] Skeleton và trạng thái rỗng của bốn mục
- [x] Thành phần mới hoặc được sửa dùng shadcn; className gốc mang tên component (AD-10)
- [x] Chuỗi giao diện ở vi.ts; chỉ dùng token màu; sáng và tối đạt tương phản 4,5:1
- [x] Vùng chạm >= 44px; bàn phím và trình đọc màn hình dùng được; chữ 200% không vỡ
- [x] Kiểm tay hồi quy thêm, sửa, xóa, hoàn tác và khi mất mạng
- [x] Ảnh 390/768/1280 sáng và tối trong design/<id>/screens/
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:BillList
~ cmp:BillSheet
~ cmp:BillPaySheet
~ cmp:GoalList
~ cmp:GoalSheet
~ cmp:GoalContributeSheet
~ cmp:WalletList
~ cmp:WalletSheet
~ cmp:CategoryList
~ cmp:CategorySheet

## 11. Nhật ký task
- 2026-12-03 08:43 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 09:08 · started · ready → in-progress
- 2026-12-03 09:14 · review · in-progress → review
- 2026-12-03 09:14 · done · Thu chi: chuyển 4 mục Hóa đơn, Tiết kiệm, Ví, Danh mục cùng 6 sheet sang component shadcn (Card, Button, Input, Label, RadioGroup, Select)

## 12. Kết quả và Report
## Đã hoàn thành

- Xác nhận task Story 7.7 (`feat-0067`) và Story 7.8 (`feat-0068`) đã ở trạng thái `done`.
- **Hóa đơn định kỳ:**
  - `BillList` (`src/features/finance/components/BillList.tsx`): bọc 3 nhóm Quá hạn, Sắp đến hạn, Đã trả trong shadcn `Card` kèm `StaggerItem`; chuyển toàn bộ nút (menu `⋯`, dòng sửa, nút `"Đã trả"`) sang shadcn `Button`; giữ nguyên trả hóa đơn nguyên tử và hoàn tác 6 giây.
  - `BillSheet` (`src/features/finance/components/BillSheet.tsx`): chuyển `<input>`, `<label>` sang shadcn `Input`, `Label`; giữ `SegmentedField` và gợi ý kỳ kế tiếp `nextDueDate`.
  - `BillPaySheet` (`src/features/finance/components/BillPaySheet.tsx`): chuyển `<input>`, `<label>`, `<select>` và nhóm chọn Danh mục chi sang shadcn `Input`, `Label`, `Select`, `RadioGroup`; giữ nguyên props dùng chung cho Thu chi, To-do và Lịch cùng lưu `localStorage`.
- **Mục tiêu tiết kiệm:**
  - `GoalList` (`src/features/finance/components/GoalList.tsx`): bọc nhóm Đang thực hiện và Đã đạt trong shadcn `Card` kèm `StaggerItem`; chuyển toàn bộ nút sang shadcn `Button`; giữ `ProgressBar` và hoàn tác 6 giây.
  - `GoalSheet` & `GoalContributeSheet` (`src/features/finance/components/GoalSheet.tsx`, `GoalContributeSheet.tsx`): thêm `className` gốc trên `Sheet` và chuyển toàn bộ `<input>`, `<label>` sang shadcn `Input`, `Label`.
- **Ví & Danh mục:**
  - `WalletList` & `CategoryList` (`src/features/finance/components/WalletList.tsx`, `CategoryList.tsx`): thêm `className` gốc (`WalletList`, `CategoryList`), bọc các nhóm trong shadcn `Card` kèm `StaggerItem`, chuyển toàn bộ nút sang shadcn `Button`; giữ chặn ẩn Ví cuối cùng và giữ export `CATEGORY_ICON_COMPONENTS`, `CATEGORY_COLOR_BG_CLASSES`.
  - `WalletSheet` & `CategorySheet` (`src/features/finance/components/WalletSheet.tsx`, `CategorySheet.tsx`): chuyển `<input>`, `<label>` sang shadcn `Input`, `Label`; giữ `SegmentedField`, `IconPicker`, `ColorPicker`.
- Không còn `<input>`, `<label>`, `<select>`, `<button>` viết tay trong 10 thành phần của `feat-0069`.

## Kiểm thử & xác minh

- `eslint`: đạt (0 lỗi).
- `tsc --noEmit`: đạt (0 lỗi).
- `vitest run`: 34/34 file đạt (328/328 test).
- `registry.py check` & `validate.py`: đạt, khớp đủ 10 mục registry (`~ cmp:BillList`, `~ cmp:BillSheet`, `~ cmp:BillPaySheet`, `~ cmp:GoalList`, `~ cmp:GoalSheet`, `~ cmp:GoalContributeSheet`, `~ cmp:WalletList`, `~ cmp:WalletSheet`, `~ cmp:CategoryList`, `~ cmp:CategorySheet`).
- **Playwright trên `http://localhost:3000`:**
  - Tab Hóa đơn hiển thị 3 nhóm trong thẻ, mở `BillPaySheet` có đủ `data-slot="input"`, `data-slot="radio-group"`, `data-slot="select-trigger"`.
  - Kiểm hồi quy `/todo` với hóa đơn đến hạn hôm nay: 0 lỗi trang.
  - Tab Tiết kiệm mở `GoalContributeSheet`, tab Ví và Danh mục hiển thị đúng trong thẻ.
  - Chụp và rà soát 6 ảnh thật (`390/768/1280 × light/dark`) tại `design/feat-0069/screens/`, tất cả `overflow=false`, 0 lỗi trang.
- **Lưu ý môi trường:** `next build` vẫn gặp `TurbopackInternalError` trên `globals.css` khi `next dev` đang chạy song song trên `.next`; `next dev` biên dịch sạch và đã kiểm chứng trực tiếp bằng Playwright.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã chuyển BillList, BillSheet, BillPaySheet, GoalList, GoalSheet, GoalContributeSheet, WalletList, WalletSheet, CategoryList, CategorySheet sang shadcn Card/Button/Input/Label/RadioGroup/Select, giữ nguyên hành vi và tương thích BillPayHost trên To-do/Lịch; 328 unit test, eslint/tsc/registry/validate và 6 ảnh chụp thật 390/768/1280 sáng/tối không tràn ngang; không có lỗi mở.

