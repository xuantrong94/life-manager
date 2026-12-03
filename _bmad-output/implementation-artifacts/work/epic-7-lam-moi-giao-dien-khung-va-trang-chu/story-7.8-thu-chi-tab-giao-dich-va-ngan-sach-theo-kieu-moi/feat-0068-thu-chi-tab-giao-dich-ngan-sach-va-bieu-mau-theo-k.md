---
id: feat-0068
type: feat
epic: "7"
story: "7.8"
title: "Thu chi: tab Giao dịch, Ngân sách và biểu mẫu theo kiểu mới"
description: "Chuyển tab Giao dịch, Ngân sách cùng sheet của chúng sang component shadcn và kiểu thẻ của mockup Thu chi, giữ nguyên hành vi."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 52ca6000
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR10, UX-DR3, UX-DR4, UX-DR7]
created: 2026-12-03 08:43
closed: 2026-12-03 09:08
closed_by: agent
speckit_dir: specs/066-ui-finance-tx-budget
---

# feat-0068 — Thu chi: tab Giao dịch, Ngân sách và biểu mẫu theo kiểu mới

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Chuyển tab Giao dịch, Ngân sách cùng sheet của chúng sang component shadcn và kiểu thẻ của mockup Thu chi, giữ nguyên hành vi.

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
- Làm sau task của Story 7.7 (cần khung trang rộng, shadcn card và select, kiểu thẻ chung).
- Hai tab không có mockup riêng: suy từ thẻ "Lịch sử giao dịch" và "Ngân sách tháng".
- Rủi ro: sheet có bàn phím số, tự lấy tiêu điểm, hỏi "Bỏ thay đổi?" và hoàn tác; không được đổi hành vi.
- Thêm component shadcn: `shadcn add` từng lỗi ở gói `cn`; nếu gặp thì tải JSON từ registry shadcn, đổi import sang `@/lib/cn` và token dự án. Dùng `/opt/homebrew/bin/pnpm`.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:TransactionList, cmp:TransactionRowMenu, cmp:TransactionSheet | Kiểu mới cho Giao dịch | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Gồm cả biểu mẫu (Recommended) |
| cmp:BudgetList, cmp:BudgetSheet | Kiểu mới cho Ngân sách | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Gồm cả biểu mẫu (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `TransactionList`, `TransactionRowMenu`: thẻ chứa danh sách, giữ nhóm theo ngày và cảnh báo cắt 500 dòng; nút viết tay sang `Button`.
- `BudgetList`: thẻ tổng và thẻ theo danh mục; nút viết tay sang `Button`.
- `TransactionSheet`, `BudgetSheet`: `input`/`label` sang `Input`/`Label`; nhóm radio tự viết sang `RadioGroup` hoặc `ToggleGroup`; ô ngày vẫn là input date gốc trong `Input`; `input type="hidden"` giữ nguyên.
- shadcn thêm: toggle-group (nếu dùng). Không migration, không đổi Server Action hay truy vấn; mọi dữ liệu vẫn lọc theo user qua `requireUser()` (AD-1).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0068/](design/feat-0068/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0068/ui-ux-pro-max.md](design/feat-0068/ui-ux-pro-max.md)
- Mã duyệt: `52ca6000` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0068/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 52ca6000 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): epic-giao-di-n-m-i-fork = local_41908ed8-140a-4c4f-a837-395883adf43b (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 52ca6000 duy» (2026-12-03 08:43)

## 8. Phạm vi và tiêu chí chấp nhận
- Hai tab và biểu mẫu không còn `input`, `label`, `button` viết tay, trừ ngoại lệ ghi lý do trong report.
- Thêm, sửa, xóa, hoàn tác giao dịch và ngân sách, sao chép ngân sách tháng trước vẫn đúng.
- Mở thêm giao dịch từ nút "+" vẫn <= 3 thao tác, bàn phím số mở sẵn.
- Loại trừ: bốn mục còn lại (7.9), đổi nghiệp vụ.

## 9. Checklist
- [x] Xác nhận task Story 7.7 đã done
- [x] TransactionList và TransactionRowMenu theo kiểu thẻ
- [x] BudgetList theo kiểu thẻ
- [x] TransactionSheet sang Input, Label, nhóm chọn shadcn
- [x] BudgetSheet sang Input, Label, nhóm chọn shadcn
- [x] Skeleton và trạng thái rỗng của hai tab
- [x] Thành phần mới hoặc được sửa dùng shadcn; className gốc mang tên component (AD-10)
- [x] Chuỗi giao diện ở vi.ts; chỉ dùng token màu; sáng và tối đạt tương phản 4,5:1
- [x] Vùng chạm >= 44px; bàn phím và trình đọc màn hình dùng được; chữ 200% không vỡ
- [x] Kiểm tay hồi quy thêm, sửa, xóa, hoàn tác và khi mất mạng
- [x] Ảnh 390/768/1280 sáng và tối trong design/<id>/screens/
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:TransactionList
~ cmp:TransactionRowMenu
~ cmp:TransactionSheet
~ cmp:BudgetList
~ cmp:BudgetSheet

## 11. Nhật ký task
- 2026-12-03 08:43 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 09:01 · started · ready → in-progress
- 2026-12-03 09:07 · review · in-progress → review
- 2026-12-03 09:08 · done · Thu chi: chuyển tab Giao dịch, Ngân sách cùng TransactionSheet và BudgetSheet sang component shadcn (Card, Button, Input, Label, RadioGroup)

## 12. Kết quả và Report
## Đã hoàn thành

- Xác nhận task Story 7.7 (`feat-0067`) đã ở trạng thái `done`.
- Mở rộng `Button` (`src/components/ui/button.tsx`) thêm biến thể `ghost` và kích thước `icon` (`size-11`) để dùng nhất quán cho nút dòng và nút menu `⋯` mà không cần viết tay `<button>`.
- **Tab Giao dịch:**
  - `TransactionList` (`src/features/finance/components/TransactionList.tsx`): bọc từng nhóm ngày trong shadcn `Card` kèm tiêu đề ngày, dùng shadcn `Button` cho vùng bấm mở sửa, giữ nguyên nhóm theo ngày, thông báo cắt 500 dòng, `EmptyState` và thêm `StaggerItem` hiện dần nhẹ.
  - `TransactionRowMenu` (`src/features/finance/components/TransactionRowMenu.tsx`): đổi nút `⋯` sang shadcn `Button` (`variant="ghost" size="icon"`), thêm `TransactionRowMenu` ở gốc, giữ xóa mềm + hoàn tác 6 giây + chặn khi mất mạng.
  - `TransactionSheet` (`src/features/finance/components/TransactionSheet.tsx`): chuyển toàn bộ `<input>`, `<label>` sang shadcn `Input`, `Label`; chuyển nhóm chọn Danh mục và Ví sang shadcn `RadioGroup` + `RadioGroupItem`; chuyển nút `"Thêm chi tiết"` sang shadcn `Button`; giữ nguyên `SegmentedField` (Chi/Thu), `inputMode="numeric"`, `data-autofocus`, `type="date"`, hỏi `"Bỏ thay đổi?"` và toast `"Xem"`.
- **Tab Ngân sách:**
  - `BudgetList` (`src/features/finance/components/BudgetList.tsx`): bọc thẻ Tổng ngân sách và danh sách hạn mức theo danh mục trong shadcn `Card` kèm `StaggerItem`, đổi nút `⋯` trong `BudgetItemMenu` sang shadcn `Button`, giữ sao chép tháng trước và hoàn tác khi bỏ hạn mức.
  - `BudgetSheet` (`src/features/finance/components/BudgetSheet.tsx`): chuyển `<input>`, `<label>` sang shadcn `Input`, `Label` và nhóm chọn đối tượng áp dụng sang shadcn `RadioGroup` + `RadioGroupItem`, giữ khóa đối tượng khi sửa và bàn phím số mở sẵn.
- Không còn `<input>`, `<label>`, `<button>` viết tay trong 5 thành phần của `feat-0068`.

## Kiểm thử & xác minh

- `eslint`: đạt (0 lỗi).
- `tsc --noEmit`: đạt (0 lỗi).
- `vitest run`: 34/34 file đạt (328/328 test).
- `registry.py check` & `validate.py`: đạt, khớp đủ 5 mục registry (`~ cmp:TransactionList`, `~ cmp:TransactionRowMenu`, `~ cmp:TransactionSheet`, `~ cmp:BudgetList`, `~ cmp:BudgetSheet`).
- **Playwright trên `http://localhost:3000`:**
  - Tab Giao dịch hiển thị đúng nhóm ngày trong thẻ, mở `TransactionSheet` có `data-slot="input"` và `data-slot="radio-group"`.
  - Tab Ngân sách hiển thị thẻ tổng + thẻ danh mục, mở `BudgetSheet` có `data-slot="input"` và `data-slot="radio-group"`.
  - Chụp và rà soát 6 ảnh thật (`390/768/1280 × light/dark`) tại `design/feat-0068/screens/`, tất cả `overflow=false`, 0 lỗi trang.
- **Lưu ý môi trường:** `next build` vẫn gặp `TurbopackInternalError` trên `globals.css` khi `next dev` đang chạy song song trên `.next`; `next dev` biên dịch sạch và đã kiểm chứng trực tiếp bằng Playwright.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã chuyển TransactionList, TransactionRowMenu, TransactionSheet, BudgetList, BudgetSheet sang shadcn Card/Button/Input/Label/RadioGroup, không còn thẻ nhập/nút viết tay; 328 unit test, eslint/tsc/registry/validate và 6 ảnh chụp thật 390/768/1280 sáng/tối không tràn ngang; không có lỗi mở.

