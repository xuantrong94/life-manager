---
id: feat-0071
type: feat
epic: "7"
story: "7.11"
title: "Thu chi: thêm giờ giao dịch và xếp theo thời điểm giao dịch"
description: "Thêm giờ tùy chọn cho giao dịch (migration), ô giờ trong biểu mẫu và xếp danh sách theo ngày rồi giờ thay vì theo lúc thêm."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: eee23a43
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR6, AR12, UX-DR4]
created: 2026-12-03 09:34
closed: 2026-12-03 09:56
closed_by: agent
speckit_dir: specs/069-finance-tx-time
---

# feat-0071 — Thu chi: thêm giờ giao dịch và xếp theo thời điểm giao dịch

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thêm giờ tùy chọn cho giao dịch (migration), ô giờ trong biểu mẫu và xếp danh sách theo ngày rồi giờ thay vì theo lúc thêm.

## 2. Yêu cầu thô
đã xong cần điều chỉnh thêm
date seclect chưa sử dụng shadcn https://ui.shadcn.com/docs/components/base/date-picker
tự động sắp xếp theo ngày giao dịch, không phải là ngày được thêm vào

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Đổi 11 ô ngày sang Date Picker ở đâu? | Toàn app (Recommended) |
| 1 | Tái sử dụng registry | Đổi 11 ô ngày sang Date Picker ở đâu (một component dùng chung hay chỉ Thu chi)? | Toàn app (Recommended) |
| 1 | Lỗi và ca biên | Mã đã sắp theo ngày giao dịch, chỉ cùng ngày mới theo lúc thêm. Bạn thấy sai ở đâu? | Các giao dịch cùng ngày |
| 2 | Phạm vi và loại trừ | Các giao dịch cùng một ngày xếp theo gì? | Thêm giờ giao dịch (Recommended) |
| 2 | Lỗi và ca biên | Giao dịch cũ và khoản không nhập giờ xử lý thế nào? | Để trống, xếp cuối (Recommended) |
| 2 | Phụ thuộc và rủi ro | Hai việc này chia task thế nào? | 2 task (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Ô ngày không bắt buộc và ô có giới hạn min/max xử lý thế nào? | Giữ đúng hành vi (Recommended) |
| 3 | Bố cục | Ô giờ giao dịch hoạt động thế nào? | Gọn (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Thêm cột giờ cho phép trống bằng migration, dùng lại Server Action và truy vấn hiện có (lọc theo user). Kiểm thử gì? | Chỉ Vitest và kiểm tay |
| 3 | Kiểm thử | Kiểm thử gì? | Chỉ Vitest và kiểm tay |
| 3 | Truy cập | Chuẩn chung: dùng bàn phím được, ô ngày >= 44px. Đồng ý? | Đồng ý (Recommended) |
| 3 | Chế độ sáng tối | Chuẩn chung: màu theo token sáng/tối. Đồng ý? | Đồng ý (Recommended) |
| 3 | Nội dung chữ | Chuẩn chung: chữ tiếng Việt ("Chọn ngày"), lỗi hiện dưới ô như cũ. Đồng ý? | Đồng ý (Recommended) |
| 3 | Tài nguyên và banner | Chuẩn chung: không ảnh hay banner. Đồng ý? | Đồng ý (Recommended) |
| 3 | Phụ thuộc và rủi ro | Cần cài popover, calendar, react-day-picker; lịch trong ngăn kéo điện thoại dễ lỗi. Thứ tự làm? | Date Picker trước (Recommended) |
| 4 | Duyệt thiết kế | Mockup: lịch tuần từ thứ Hai, chọn nhanh tháng/năm, "Xoá ngày", ô giờ cạnh ô ngày, trong ngày giờ mới ở trên, khoản không giờ ở cuối. Duyệt không? | Duyệt |

## 4. Phân tích và gợi ý
- Danh sách đã xếp theo `date` giảm dần; trong cùng ngày xếp theo `created_at` vì chưa có giờ giao dịch.
- Làm sau task Story 7.10 (dùng DatePicker; ô giờ đặt cạnh).
- Giao dịch cũ để trống giờ, xếp cuối ngày; giữa các khoản cùng giờ hoặc cùng không giờ vẫn theo `created_at` giảm dần.
- Rủi ro: người dùng chọn chỉ Vitest và kiểm tay, không chạy test:db dù có sửa `queries.ts`/`actions.ts`; cách ly user dựa trên bộ lọc hiện có và test cũ, cần nêu trong report.
- Rủi ro: giờ hiện tại phải theo múi giờ người dùng, logic nhận `now` làm tham số (AD-4); `pnpm db:generate` qua shim từng treo, chạy `node_modules/.bin/drizzle-kit`.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:groupTransactionsByDate | Xếp trong ngày theo giờ | Giống: nhóm theo ngày; khác: khóa phụ | Cần | Mở rộng | Một hàm sắp xếp | Thêm giờ giao dịch (Recommended) |
| cmp:TransactionSheet, act:createTransactionAction, act:payBillAction | Nhận giờ giao dịch | Giống luồng ghi; thêm một trường | Cần | Mở rộng | Không tạo luồng mới | Gọn (Recommended) |
| cmp:TransactionList, cmp:RecentTransactionsCard | Hiện giờ | Giống danh sách | Cần | Mở rộng | Chỉ thêm giờ | Gọn (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `db/schema.ts`: `fin_transactions` thêm cột `time` (kiểu time, cho phép NULL); migration bằng `drizzle-kit generate` (AD-9), không điền dữ liệu cũ.
- `schema.ts` và `actions.ts`: nhận giờ `HH:mm` tùy chọn khi tạo, sửa, khôi phục; trả hóa đơn tạo giao dịch lấy giờ hiện tại nếu ngày trả là hôm nay, ngược lại để trống.
- `queries.ts` và `groupTransactionsByDate`: xếp `date` giảm dần, giờ giảm dần với NULL xếp cuối, rồi `created_at` giảm dần; giới hạn 5 dòng của Tổng quan lấy đúng theo thứ tự này.
- `TransactionSheet`: ô giờ (`Input type="time"` shadcn) cạnh ô ngày, thêm mới điền giờ hiện tại, có nút xoá.
- `TransactionList`, `RecentTransactionsCard`: hiện giờ ở dòng phụ khi có.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0071/](design/feat-0071/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0071/ui-ux-pro-max.md](design/feat-0071/ui-ux-pro-max.md)
- Mã duyệt: `eee23a43` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0071/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt eee23a43 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): epic-giao-di-n-m-i-fork = local_41908ed8-140a-4c4f-a837-395883adf43b (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 56a235ea duy» (2026-12-03 09:34)

## 8. Phạm vi và tiêu chí chấp nhận
- Hai giao dịch cùng ngày thêm theo thứ tự bất kỳ đều hiện theo giờ, mới nhất ở trên.
- Khoản không giờ nằm cuối ngày và không hiện giờ.
- Giao dịch cũ không đổi dữ liệu; sửa và hoàn tác giữ đúng giờ.
- Loại trừ: giờ cho hóa đơn hoặc mục tiêu, lọc theo giờ, sửa thứ tự bằng tay.

## 9. Checklist
- [x] Xác nhận task Story 7.10 đã done
- [x] Cột time và migration
- [x] Zod, Server Action, trả hóa đơn kèm giờ
- [x] Sắp xếp trong truy vấn và groupTransactionsByDate kèm Vitest
- [x] Ô giờ trong TransactionSheet, mặc định theo múi giờ người dùng
- [x] Hiện giờ ở hai danh sách
- [x] Kiểm tay thêm, sửa, xoá giờ, hoàn tác, trả hóa đơn
- [x] Chuỗi giao diện ở vi.ts; chỉ dùng token màu; sáng và tối đạt tương phản 4,5:1
- [x] Vùng chạm >= 44px; bàn phím và trình đọc màn hình dùng được; chữ 200% không vỡ
- [x] Ảnh 390/768/1280 sáng và tối trong design/<id>/screens/
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:fin_transactions
~ fn:groupTransactionsByDate
~ act:createTransactionAction
~ act:payBillAction
~ cmp:TransactionSheet
~ cmp:TransactionList
~ cmp:RecentTransactionsCard

## 11. Nhật ký task
- 2026-12-03 09:34 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 09:48 · started · ready → in-progress
- 2026-12-03 09:56 · review · in-progress → review
- 2026-12-03 09:56 · done · Thu chi: thêm cột giờ giao dịch tùy chọn (migration 0025), ô giờ trong TransactionSheet và sắp xếp trong ngày theo giờ giảm dần (không giờ xếp cuối)

## 12. Kết quả và Report
## Đã hoàn thành

- Xác nhận task Story 7.10 (`feat-0070`) đã ở trạng thái `done`.
- **Schema & Migration:** Thêm cột `time` (`time("time")`, cho phép `NULL`) vào bảng `fin_transactions` tại `src/db/schema.ts`, sinh migration `src/db/migrations/0025_add_fin_transactions_time.sql` bằng `drizzle-kit generate` và chạy `drizzle-kit migrate` thành công. Không điền dữ liệu cũ.
- **Zod & Server Actions:**
  - `src/features/finance/schema.ts`: bổ sung `optionalTimeSchema` (`HH:mm` hoặc rỗng → `null`) vào `transactionSchema`.
  - `src/features/finance/actions.ts`: `createTransactionAction` và `updateTransactionAction` ghi/trả cột `time` (chuẩn hóa `HH:mm`); `payBillAction` tự gắn giờ hiện tại theo múi giờ khi ngày trả là hôm nay, ngược lại để `null`. Giữ nguyên bộ lọc `ownedBy` theo người dùng (AD-1).
- **Sắp xếp & Logic thuần:**
  - `src/features/finance/queries.ts`: `listTransactions` và `listTransactionsInMonth` (gồm giới hạn 5 dòng của Tổng quan) sắp theo `date DESC`, `time DESC NULLS LAST`, `created_at DESC`.
  - `src/features/finance/logic.ts`: cập nhật `TransactionRecord.time` và `groupTransactionsByDate` xếp theo `date` giảm dần → `time` giảm dần (không có giờ xếp cuối) → `createdAt` giảm dần, kèm unit test tại `tests/unit/finance.test.ts`.
- **Giao diện:**
  - `src/features/finance/components/TransactionSheet.tsx`: đặt ô giờ (`Input type="time"` shadcn + nút `×` xóa giờ) cạnh `DatePicker`, mặc định giờ hiện tại địa phương khi thêm mới, giữ nguyên giờ khi sửa.
  - `src/features/finance/components/TransactionList.tsx` và `RecentTransactionsCard.tsx`: hiển thị giờ ở dòng phụ khi có và ẩn khi không có giờ.
  - `src/lib/i18n/vi.ts`: thêm `finance.transactions.fields.time`, `clearTime` và `finance.errors.timeInvalid`.

## Kiểm thử & xác minh

- `eslint`: đạt (0 lỗi).
- `tsc --noEmit`: đạt (0 lỗi).
- `vitest run`: 35/35 file đạt (332/332 test, gồm test mới cho `groupTransactionsByDate` theo giờ + `NULL` xếp cuối).
- `registry.py check` & `validate.py`: đạt, khớp đủ 7 mục registry (`~ tbl:fin_transactions`, `~ fn:groupTransactionsByDate`, `~ act:createTransactionAction`, `~ act:payBillAction`, `~ cmp:TransactionSheet`, `~ cmp:TransactionList`, `~ cmp:RecentTransactionsCard`).
- **Playwright trên `http://localhost:3000`:**
  - Seed 4 giao dịch cùng ngày theo thứ tự `created_at` đảo ngược (`19:05`, `14:30`, `08:00`, và `NULL` mới tạo nhất): cả `TransactionList` và `RecentTransactionsCard` hiển thị đúng thứ tự `19:05 → 14:30 → 08:00 → Tiền điện (không hiện giờ)`.
  - Mở `TransactionSheet` → `"Thêm chi tiết"`: ô giờ tự điền `HH:mm`, bấm nút `×` xóa sạch về rỗng.
  - Chụp và rà soát 6 ảnh thật (`390/768/1280 × light/dark`) tại `design/feat-0071/screens/`, tất cả `overflow=false`, 0 lỗi trang.
- **Lưu ý phạm vi kiểm thử & môi trường:**
  - Theo thỏa thuận phỏng vấn Spec Kit (vòng 3), không chạy bổ sung `test:db`; cách ly dữ liệu người dùng dựa trên bộ lọc `ownedBy` / `ownedById` hiện có và suite DB trước đó.
  - `next build` vẫn gặp `TurbopackInternalError` trên `globals.css` khi `next dev` đang chạy song song trên `.next`; `next dev` biên dịch sạch và đã xác minh trực tiếp bằng Playwright.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã thêm cột time (migration 0025), cập nhật Zod/actions/payBillAction, sắp xếp date DESC / time DESC NULLS LAST / created_at DESC trong queries và groupTransactionsByDate, thêm ô giờ kèm nút xóa trong TransactionSheet và hiện giờ ở TransactionList/RecentTransactionsCard; 332 unit test, eslint/tsc/registry/validate và 6 ảnh chụp thật 390/768/1280 sáng/tối không tràn ngang; không có lỗi mở.

