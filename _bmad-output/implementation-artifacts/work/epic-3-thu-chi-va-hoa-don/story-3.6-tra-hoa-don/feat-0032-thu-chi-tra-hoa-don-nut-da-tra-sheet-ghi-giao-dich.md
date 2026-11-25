---
id: feat-0032
type: feat
epic: "3"
story: "3.6"
title: "Thu chi: Trả hóa đơn (nút Đã trả, sheet ghi giao dịch chi, dời hạn 1 kỳ, nhóm Đã trả, Hoàn tác)"
description: "Trả hóa đơn cho /finance: bảng fin_bill_payments, đánh dấu đã trả ghi lần trả, tùy chọn tạo Giao dịch chi và dời hạn đúng 1 kỳ nguyên tử, nhóm Đã trả, Hoàn tác 6 giây."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: e721aa47
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-23]
phu: []
created: 2026-11-25 09:04
closed: 2026-11-25 09:19
closed_by: agent
speckit_dir: specs/028-finance-bill-payments
---

# feat-0032 — Thu chi: Trả hóa đơn (nút Đã trả, sheet ghi giao dịch chi, dời hạn 1 kỳ, nhóm Đã trả, Hoàn tác)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trả hóa đơn cho /finance: bảng fin_bill_payments, đánh dấu đã trả ghi lần trả, tùy chọn tạo Giao dịch chi và dời hạn đúng 1 kỳ nguyên tử, nhóm Đã trả, Hoàn tác 6 giây.

## 2. Yêu cầu thô
đối chiếu code, commit và bắt đầu task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Sau khi trả, nhóm "Đã trả" hiện gì? | Các lần trả trong tháng này (mỗi dòng là một lần trả); hóa đơn vẫn nằm ở Sắp đến hạn với hạn mới |
| 1 | Bố cục | Nút "Đã trả" đặt ở đâu? | Nút Đã trả hiện trên dòng và trong menu ⋯ |
| 1 | Phạm vi và loại trừ | Sheet "Ghi giao dịch chi … ?" hiện khi nào? | Luôn hỏi sau khi bấm Đã trả: số tiền điền sẵn, chọn Danh mục chi và Ví; "Ghi giao dịch" hoặc "Bỏ qua" |
| 2 | Lỗi và ca biên | Có Hoàn tác lần đánh dấu đã trả không? | Có, toast Hoàn tác 6 giây (trả hạn cũ, xóa lần trả và Giao dịch đã tạo) |
| 2 | Dữ liệu và cách ly người dùng | Xóa Hóa đơn hoặc Giao dịch đã tạo từ hóa đơn thì sao? | Giữ lần trả và Giao dịch, chỉ gỡ liên kết |
| 2 | Lỗi và ca biên | Trả hóa đơn trễ nhiều kỳ? | Mỗi lần bấm dời đúng 1 kỳ |
| 3 | Dữ liệu và cách ly người dùng | Ví và Danh mục chọn sẵn thế nào? | Ví dùng gần nhất, Danh mục nhớ theo hóa đơn |
| 3 | Nội dung chữ | Ngày của Giao dịch chi là ngày nào? | Hôm nay (múi giờ người dùng), cho sửa |
| 3 | Bố cục | Dựng mockup 375px gồm nút Đã trả, sheet ghi chi, nhóm Đã trả có dữ liệu, toast Hoàn tác? | Đồng ý, dựng mockup |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng BillList (mở rộng), Sheet, ChipRow, nextDueDate, groupBills, describeBill, formatVnd/parseVnd/formatAmountInput, pickDefaultWalletId, listActiveCategories/listWallets, transactionSchema (kiểm số tiền, ngày), ownedBy/ownedById, notifyUndo/notifyError/notifyOffline, safeAction; tạo mới bảng fin_bill_payments (đã planned), payBillAction, undoBillPaymentAction, listBillPaymentsInMonth, BillPaySheet |
| 4 | Dữ liệu và cách ly người dùng | Cột và ghi? | Mặc định đề xuất: fin_bill_payments(id, user_id fk cascade, bill_id fk null on delete set null, bill_name snapshot, amount_vnd bigint, due_date date, paid_at timestamptz, transaction_id fk fin_transactions null on delete set null, created_at); duy nhất (bill_id, due_date) từng phần khi bill_id không null để một kỳ chỉ trả một lần; payBillAction trong một giao dịch DB có khóa tư vấn theo hóa đơn: kiểm hóa đơn thuộc người dùng, ghi lần trả, nếu chọn ghi chi thì tạo Giao dịch chi (Ví, Danh mục chi của người dùng, đang hoạt động, bill_payment_id đặt) rồi dời next_due đúng 1 kỳ bằng nextDueDate; lỗi giữa chừng thì rollback không dở dang; undoBillPaymentAction xóa hẳn lần trả và Giao dịch tạo kèm, đặt lại next_due về due_date của lần trả chỉ khi next_due hiện tại đúng bằng kỳ kế tiếp (nếu đã đổi thì từ chối "không thể hoàn tác nữa"); xóa hóa đơn giữ lần trả (set null) |
| 4 | Lỗi và ca biên | Ca biên? | Mặc định đề xuất: bấm hai lần nhanh hoặc từ hai tab chỉ ghi một lần trả cho một kỳ (kiểm duy nhất, lần hai báo "Kỳ này đã được đánh dấu đã trả"); kỳ kế tiếp vượt 2100-12-31 thì kẹp như nextDueDate; Danh mục hoặc Ví đã ẩn/của người khác bị từ chối khi ghi chi; số tiền ghi chi sửa được 1..10^13 nhưng lần trả lưu số tiền hóa đơn; Bỏ qua thì transaction_id null; Danh mục nhớ theo hóa đơn lưu trên máy (không cột DB) và rơi về không chọn sẵn nếu Danh mục đã ẩn |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, tải, offline, trống? | Mặc định đề xuất: nút Đã trả, Ghi giao dịch, Bỏ qua, Hoàn tác dùng requiresOnline (aria-disabled + toast offline); lưu lỗi giữ sheet kèm lỗi, hóa đơn không đổi; nhóm Đã trả trống vẫn hiện câu giải thích; skeleton cùng kích thước |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: nút Đã trả nêu tên hóa đơn (aria-label "Đánh dấu đã trả Tiền điện"), vùng chạm ≥ 44px; sau khi trả thông báo kết quả bằng aria-live; dòng Đã trả có chữ "đã ghi chi" hoặc "bỏ qua ghi chi" không chỉ dựa vào màu; sheet có tiêu điểm, Danh mục dạng nhóm radio, lỗi nối aria-describedby; chữ 200% không vỡ |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, danger, card-*, hairline, không hex; mockup có bản tối; đo tương phản nút Đã trả và dòng Đã trả trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (finance.bills.pay.*): "Đã trả", "Đánh dấu đã trả {name}", "Ghi giao dịch chi {amount} cho {name}?", "Ghi giao dịch", "Bỏ qua", "Đã đánh dấu đã trả {name}", "Hạn kế tiếp: {date}", "Đã ghi chi", "Bỏ qua ghi chi", "Kỳ này đã được đánh dấu đã trả", "Không thể hoàn tác nữa", lỗi và toast |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (nextDueDate khi trả tháng/năm/tuần và kẹp, schema payBill, nhãn dòng Đã trả, lọc lần trả theo tháng); DB (trả có ghi chi: lần trả + Giao dịch + dời hạn trong một giao dịch; trả bỏ qua; trả kỳ đã trả bị từ chối; rollback khi Ví/Danh mục không hợp lệ không để lại dòng nào; Hoàn tác khôi phục đúng; Hoàn tác khi next_due đã đổi bị từ chối; xóa hóa đơn giữ lần trả; cách ly A/B); trình duyệt sáng/tối 375/768/1280: trả có ghi chi, bỏ qua, trả trễ nhiều kỳ, Hoàn tác, offline, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration tạo fin_bill_payments và FK cho cột fin_transactions.bill_payment_id đã có (drizzle-kit generate, AD-9; cột đang trống nên thêm FK an toàn); Story 3.8 sẽ gọi lại payBillAction từ To-do nên giữ hành động gọi được độc lập với giao diện; tính "tháng này" của nhóm Đã trả theo múi giờ người dùng |
| 5 | Duyệt thiết kế | Mockup Trả hóa đơn đúng ý để làm căn cứ tạo task chưa (kèm các mặc định đề xuất)? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: migration 0012 tạo `fin_bill_payments` (id, user_id fk cascade, bill_id fk fin_bills null ON DELETE SET NULL, bill_name text, amount_vnd bigint, due_date date, paid_at timestamptz, transaction_id fk fin_transactions null ON DELETE SET NULL, created_at), chỉ mục duy nhất từng phần `(bill_id, due_date)` khi `bill_id IS NOT NULL` (một kỳ chỉ trả một lần), chỉ mục `(user_id, paid_at)`; thêm khóa ngoại cho cột có sẵn `fin_transactions.bill_payment_id` → `fin_bill_payments.id` ON DELETE SET NULL. (2) `payBillAction({ billId, expense: { accountId, categoryId, amountVnd, date } | null })` trong một giao dịch DB với `pg_advisory_xact_lock` theo hóa đơn: đọc hóa đơn của người dùng (ownedById) → ghi lần trả (due_date = next_due hiện tại, snapshot tên và số tiền) → nếu `expense` không null kiểm Ví và Danh mục chi đang hoạt động của người dùng rồi chèn Giao dịch chi (`bill_payment_id`) và đặt `transaction_id` → dời `next_due` đúng 1 kỳ bằng `nextDueDate` → trả kỳ mới, id lần trả. Kỳ đã trả thì từ chối. Lỗi bất kỳ thì rollback toàn bộ. (3) `undoBillPaymentAction({ paymentId })`: nếu hóa đơn còn và `next_due` hiện tại đúng bằng `nextDueDate(due_date)` thì đặt lại `next_due = due_date`, xóa Giao dịch tạo kèm (xóa hẳn, vì do lần trả tạo) và xóa lần trả; ngược lại từ chối "Không thể hoàn tác nữa". (4) `listBillPaymentsInMonth(userId, month, today)` sắp theo `paid_at` giảm dần; "tháng này" tính theo ngày trả theo múi giờ người dùng; dòng hiện tên (snapshot), số tiền, ngày trả, kỳ hạn, đã ghi chi hay bỏ qua. (5) Giao diện: BillList thêm nút "Đã trả" (≥ 44px, aria-label nêu tên) trên dòng và mục menu ⋯; BillPaySheet (số tiền, Danh mục chi dạng radio nhớ theo hóa đơn trên máy, Ví mặc định gần nhất, Ngày hôm nay; "Ghi giao dịch" / "Bỏ qua"); nhóm Đã trả hiện các lần trả; toast Hoàn tác 6 giây. (6) Ngoài phạm vi: hiển thị hóa đơn trên Lịch và To-do cùng tick Việc gộp (Story 3.8, sẽ gọi lại payBillAction), nhắc thông báo, sửa hoặc xóa riêng một lần trả, báo cáo hóa đơn.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-23 (planned), tbl:fin_bill_payments (planned) | Trả hóa đơn: bảng lần trả, đánh dấu đã trả, dời hạn, Giao dịch chi tùy chọn | giống hoàn toàn với mục planned | cao | Tạo mới | hiện thực mục planned bằng 1 migration | Luôn hỏi sau khi bấm Đã trả |
| cmp:BillList (active), route:/finance (active), type:BillRow (active) | nút Đã trả trên dòng và menu, nhóm Đã trả có dữ liệu | giống: cùng danh sách; khác: thêm nút và nhóm | cao | Mở rộng | thêm nút, menu và dòng lần trả vào BillList; trang nạp thêm lần trả trong tháng | Nút Đã trả hiện trên dòng + menu ⋯ |
| fn:nextDueDate, fn:groupBills, fn:describeBill (active) | dời hạn đúng 1 kỳ, nhóm, nhãn | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Mỗi lần bấm dời đúng 1 kỳ |
| tbl:fin_transactions (active, cột bill_payment_id), act:createTransactionAction (active), schema:transactionSchema (active) | tạo Giao dịch chi từ hóa đơn trong cùng giao dịch DB | giống một phần: cùng bảng và kiểm tra; khác: phải nằm chung giao dịch với lần trả và dời hạn nên không gọi action có sẵn | cao | Tái sử dụng | dùng lại transactionSchema và quy tắc kiểm Ví/Danh mục; payBillAction tự chèn trong giao dịch DB | Hôm nay, cho sửa |
| cmp:TransactionSheet (active), fn:pickDefaultWalletId, fn:formatAmountInput (active) | sheet ghi chi điền sẵn | giống một phần: cùng ô tiền, Danh mục, Ví, Ngày; khác: có hai nút Ghi giao dịch / Bỏ qua và dữ liệu điền sẵn | trung bình | Tạo mới | BillPaySheet riêng, tái dùng hàm thuần và kiểu của TransactionSheet; không nhồi chế độ hóa đơn vào TransactionSheet | Ví dùng gần nhất, Danh mục nhớ theo hóa đơn |
| act:deleteBillAction, act:createBillAction (active) | xóa hóa đơn giữ lần trả | giống: cùng hành động; khác: khóa ngoại set null | thấp | Mở rộng | không đổi chữ ký; lần trả giữ nhờ ON DELETE SET NULL | Giữ lần trả và Giao dịch, chỉ gỡ liên kết |
| cmp:Sheet, cmp:ChipRow (active), fn:notifyUndo, fn:notifyOffline (active) | sheet, Hoàn tác 6 giây, offline | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Toast Hoàn tác 6 giây |
| Không có: payBillAction, undoBillPaymentAction, listBillPaymentsInMonth, BillPaySheet, BillPaymentRow | hành động, truy vấn, kiểu và giao diện trả hóa đơn | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Giữ lần trả và Giao dịch |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.6 (FR-23): Trả hóa đơn; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_bill_payments` (chỉ mục duy nhất từng phần, chỉ mục `(user_id, paid_at)`), khóa ngoại cho `fin_transactions.bill_payment_id`; migration `0012` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `BillPaymentRow`, `describeBillPayment`, `isPaidInMonth`; `groupBills` nhận lần trả để điền nhóm `paid`.
3. `src/features/finance/schema.ts`: `payBillSchema`, `undoBillPaymentSchema`.
4. `src/features/finance/queries.ts`: `listBillPaymentsInMonth` (ownedBy).
5. `src/features/finance/actions.ts`: `payBillAction`, `undoBillPaymentAction` (`safeAction` + `requireUser`, giao dịch DB, khóa tư vấn).
6. Giao diện: `src/features/finance/components/BillPaySheet.tsx` (mới), sửa `BillList` (nút Đã trả, menu, nhóm Đã trả, Hoàn tác), `src/app/(site)/finance/page.tsx` (nạp lần trả trong tháng).
7. `src/lib/i18n/vi.ts`: khóa `finance.bills.pay.*`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts`; `tests/db/finance.test.ts` (trả có/không ghi chi, kỳ đã trả bị từ chối, rollback, Hoàn tác, xóa hóa đơn giữ lần trả, cách ly A/B); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.6 ghi đã làm; registry: planned → active và mục mới; ghi trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0032/](design/feat-0032/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0032/ui-ux-pro-max.md](design/feat-0032/ui-ux-pro-max.md)
- Mã duyệt: `e721aa47` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0032/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt e721aa47 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt e721aa47» (2026-11-25 09:04)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho một Hóa đơn, khi bấm "Đã trả" trên dòng hoặc trong menu ⋯, thì hiện sheet "Ghi giao dịch chi … ?" điền sẵn số tiền hóa đơn, Danh mục chi (nhớ theo hóa đơn trên máy), Ví dùng gần nhất và ngày hôm nay (sửa được).
- Cho sheet đó, khi chọn "Ghi giao dịch", thì trong một giao dịch DB nguyên tử: ghi lần trả vào `fin_bill_payments`, tạo Giao dịch chi (`bill_payment_id` đặt) và dời `next_due` đúng 1 kỳ; khi chọn "Bỏ qua" thì chỉ ghi lần trả (không Giao dịch) và dời hạn; lỗi giữa chừng thì không có thay đổi dở dang.
- Cho một kỳ đã được đánh dấu đã trả, khi bấm lần nữa hoặc từ hai tab cùng lúc, thì chỉ có một lần trả và lần sau báo "Kỳ này đã được đánh dấu đã trả"; Ví hoặc Danh mục đã ẩn, không phải chi hoặc của người khác bị từ chối.
- Cho Hóa đơn trễ nhiều kỳ, khi trả, thì mỗi lần dời đúng 1 kỳ (hạn kế tiếp tính bằng `nextDueDate`) và hóa đơn còn quá hạn vẫn ở nhóm Quá hạn để trả tiếp.
- Cho nhóm Đã trả, khi xem tab Hóa đơn, thì hiện các lần trả có ngày trả trong tháng hiện tại (theo múi giờ người dùng), mới nhất trước, mỗi dòng gồm tên, số tiền, ngày trả, kỳ hạn và "đã ghi chi" hoặc "bỏ qua ghi chi"; hóa đơn vẫn nằm ở Sắp đến hạn với hạn mới.
- Cho toast sau khi trả, khi bấm "Hoàn tác" trong 6 giây, thì xóa lần trả và Giao dịch đã tạo và đặt `next_due` về kỳ cũ trong một thao tác; nếu hóa đơn đã bị đổi hạn hoặc xóa thì báo "Không thể hoàn tác nữa" và không đổi gì.
- Cho một Hóa đơn bị xóa, khi đã có lần trả, thì lần trả và Giao dịch được giữ (chỉ gỡ liên kết), nhóm Đã trả vẫn hiện dòng đó theo tên đã lưu.
- Cho hai người dùng A và B, khi A trả hoặc đọc, thì A không trả, không hoàn tác, không thấy lần trả hay hóa đơn của B (pnpm test:db).
- Cho lưu thất bại hoặc offline, thì sheet giữ nguyên dữ liệu kèm lỗi rõ và hóa đơn không đổi; nút Đã trả, Ghi giao dịch, Bỏ qua, Hoàn tác `aria-disabled` kèm toast offline như nút `requiresOnline` khác.
- Cho giao diện, thì nút "Đã trả" ≥ 44px có tên truy cập nêu hóa đơn, kết quả thông báo qua `aria-live`, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới (kể cả `danger`), chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, không nhảy bố cục khi tải, mockup đã duyệt khớp bản dựng ở 375px, 768px và 1280px sáng/tối.

## 9. Checklist
- [x] schema.ts: fin_bill_payments (duy nhất từng phần, chỉ mục) + FK cho fin_transactions.bill_payment_id + migration bằng drizzle-kit generate (AD-9)
- [x] finance/logic.ts: BillPaymentRow, describeBillPayment, isPaidInMonth, groupBills điền nhóm paid + unit test biên (trả trễ nhiều kỳ, tháng 28–31, ranh giới tháng)
- [x] finance/schema.ts: payBillSchema, undoBillPaymentSchema + unit test
- [x] finance/queries.ts: listBillPaymentsInMonth (ownedBy, múi giờ)
- [x] finance/actions.ts: payBillAction (nguyên tử, khóa tư vấn, kỳ đã trả bị từ chối, kiểm Ví/Danh mục), undoBillPaymentAction (kiểm next_due)
- [x] BillPaySheet (số tiền, Danh mục radio nhớ theo hóa đơn, Ví gần nhất, Ngày; Ghi giao dịch / Bỏ qua) và BillList (nút Đã trả, menu, nhóm Đã trả, toast Hoàn tác 6 giây)
- [x] /finance tab Hóa đơn nạp lần trả trong tháng; skeleton khớp kích thước
- [x] Offline (requiresOnline), lỗi dưới trường, aria-live kết quả
- [x] Chuỗi vi.ts cho finance.bills.pay; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: trả có/không ghi chi, kỳ đã trả bị từ chối (kể cả song song), rollback, Hoàn tác, Hoàn tác khi đã đổi hạn, xóa hóa đơn giữ lần trả, cách ly A/B
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối (kể cả danger), ảnh chụp 375/768/1280 sáng/tối, chữ 200%
- [x] epics.md Story 3.6 ghi đã làm; registry: planned → active và mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-23 (planned→active)
~ tbl:fin_bill_payments (planned→active)
~ tbl:fin_transactions
~ cmp:BillList
~ route:/finance
~ fn:groupBills
+ type:BillPaymentRow
+ fn:describeBillPayment
+ fn:isPaidInMonth
+ fn:listBillPaymentsInMonth
+ act:payBillAction
+ act:undoBillPaymentAction
+ cmp:BillPaySheet

## 11. Nhật ký task
- 2026-11-25 09:04 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-25 09:08 · started · ready → in-progress
- 2026-11-25 09:19 · review · in-progress → review
- 2026-11-25 09:19 · done · Story 3.6 (FR-23): Thu chi — Trả hóa đơn (bảng fin_bill_payments, nút Đã trả, BillPaySheet tùy chọn Ghi giao dịch chi hoặc Bỏ qua, dời hạn đúng 1 kỳ nguyên tử, nhóm Đã trả trong tháng, Hoàn tác 6 giây)

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0032`

- **Task:** `feat-0032` — Story 3.6: Thu chi — Trả hóa đơn (FR-23)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-25
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Mô hình dữ liệu & Migration (`fin_bill_payments`, AD-9)**:
   - Bảng `fin_bill_payments` trong `src/db/schema.ts` có `id`, `user_id` (FK cascade), `bill_id` (FK `fin_bills` ON DELETE SET NULL), `bill_name` (snapshot tên hóa đơn), `amount_vnd` (`bigint` mode number), `due_date` (`date`), `paid_at` (`timestamptz`), `transaction_id` (FK `fin_transactions` ON DELETE SET NULL) và `created_at`.
   - Đã khai báo chỉ mục duy nhất từng phần `fin_bill_payments_bill_id_due_date_unique` trên `(bill_id, due_date)` khi `bill_id IS NOT NULL`, chỉ mục `(user_id, paid_at)` và khóa ngoại cho cột `fin_transactions.bill_payment_id` → `fin_bill_payments.id` ON DELETE SET NULL.
   - Đã sinh migration `0012_stale_wind_dancer.sql` bằng `drizzle-kit generate` và áp dụng thành công.
2. **Hàm thuần & Schema (`logic.ts`, `schema.ts`, AD-3, AD-4, AD-6)**:
   - `isPaidInMonth(paidAt, month, tz)` kiểm đúng ranh giới tháng theo múi giờ người dùng (`Asia/Ho_Chi_Minh`).
   - `describeBillPayment(payment, today, tz)` ghép nhãn hiển thị (`"Trả DD/MM · kỳ hạn DD/MM · đã ghi chi / bỏ qua ghi chi"`) và nhãn `ariaLabel` đầy đủ.
   - `groupBills(bills, today, payments)` điền nhóm `paid` sắp theo `paidAt` giảm dần.
   - `payBillSchema` và `undoBillPaymentSchema` kiểm tra chặt cả hai chế độ `"Ghi giao dịch"` (`expense != null`) và `"Bỏ qua"` (`expense = null`).
3. **Truy vấn & Server Actions nguyên tử (`queries.ts`, `actions.ts`, AD-1, AD-2)**:
   - `listBillPaymentsInMonth(userId, month, tz)` lọc theo `ownedBy` và múi giờ người dùng, sắp theo `paid_at` giảm dần.
   - `payBillAction` chạy trong một giao dịch DB nguyên tử có khóa tư vấn `pg_advisory_xact_lock`: kiểm Hóa đơn thuộc người dùng, chặn trả trùng cùng một kỳ (`"Kỳ này đã được đánh dấu đã trả"`), ghi lần trả, tùy chọn tạo Giao dịch chi (kiểm Ví & Danh mục chi đang hoạt động thuộc người dùng) và dời `next_due` đúng 1 kỳ qua `nextDueDate`; lỗi bất kỳ giữa chừng đều rollback toàn bộ.
   - `undoBillPaymentAction` kiểm tra `bill.nextDue === nextDueDate(payment.dueDate, bill.recurrence)`, khôi phục `next_due = payment.dueDate`, xóa hẳn Giao dịch chi tạo kèm và xóa lần trả trong một giao dịch DB.
4. **Giao diện, Trợ năng & Đa ngôn ngữ (`BillPaySheet.tsx`, `BillList.tsx`, `vi.ts`, AD-7, AD-8)**:
   - Nút `"Đã trả"` trên mỗi dòng Hóa đơn (cao 44px, `aria-label="Đánh dấu đã trả {name}"`) và trong menu `⋯` mở `BillPaySheet`.
   - `BillPaySheet` điền sẵn số tiền hóa đơn, nhớ Danh mục chi theo từng hóa đơn trên máy, chọn Ví dùng gần nhất và ngày hôm nay, với hai nút `"Ghi giao dịch"` và `"Bỏ qua"`.
   - Sau khi trả, cập nhật vùng `aria-live="polite"` và hiện toast Hoàn tác 6 giây.

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (111/111 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests, `pnpm test:db`): 20/20 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance?tab=bills`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0032/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).

### Kết quả code-review
Xanh (0 phát hiện mở). APPROVED: Đạt toàn bộ AC của Story 3.6 (FR-23), AD-1..9, unit tests (23/23), DB tests (20/20), kiểm tra UI trình duyệt và 6 ảnh chụp màn hình trong design/feat-0032/screens/.

