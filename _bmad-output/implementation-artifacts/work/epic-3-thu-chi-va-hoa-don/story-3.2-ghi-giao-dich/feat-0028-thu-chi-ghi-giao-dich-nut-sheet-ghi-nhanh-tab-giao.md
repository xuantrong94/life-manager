---
id: feat-0028
type: feat
epic: "3"
story: "3.2"
title: "Thu chi: Ghi Giao dịch (nút +, sheet ghi nhanh, tab Giao dịch, sửa, xóa mềm và Hoàn tác)"
description: "Ghi, sửa, xóa mềm Giao dịch thu chi: bảng fin_transactions, sheet ghi nhanh ≤ 3 thao tác từ nút + và tab Giao dịch trên /finance."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: af1e65a1
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-18]
phu: []
created: 2026-11-24 21:06
closed: 2026-11-24 21:30
closed_by: agent
speckit_dir: specs/024-finance-transactions
---

# feat-0028 — Thu chi: Ghi Giao dịch (nút +, sheet ghi nhanh, tab Giao dịch, sửa, xóa mềm và Hoàn tác)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Ghi, sửa, xóa mềm Giao dịch thu chi: bảng fin_transactions, sheet ghi nhanh ≤ 3 thao tác từ nút + và tab Giao dịch trên /finance.

## 2. Yêu cầu thô
task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Giao diện ghi Giao dịch làm ở đâu? | Sheet qua nút + và danh sách Giao dịch tối giản trên /finance; tổng quan tháng, lọc, phân trang để Story 3.3 |
| 1 | Dữ liệu và cách ly người dùng | Xóa Giao dịch kiểu nào? | Xóa mềm + Hoàn tác 6 giây (thêm cột deleted_at) |
| 1 | Phạm vi và loại trừ | Trường bắt buộc khi ghi nhanh? | Số tiền + Danh mục; Ví, ngày, ghi chú có mặc định |
| 2 | Bố cục | Bố cục biểu mẫu và bàn phím số? | Số tiền đầu tiên (inputMode numeric, tự focus), rồi chip Danh mục |
| 2 | Bố cục | Danh sách Giao dịch trên /finance gồm gì? | Tab Giao dịch: 50 gần nhất theo ngày giảm dần, nhóm theo ngày |
| 2 | Lỗi và ca biên | Giới hạn số tiền và ngày? | Từ 1 đến 10^13 đồng; ngày 2000-01-01..2100-12-31 |
| 3 | Lỗi và ca biên | Sửa Giao dịch có Danh mục/Ví đã ẩn? | Giữ mục đã ẩn hiển thị sẵn và chọn được, chỉ chọn mục hoạt động khác |
| 3 | Dữ liệu và cách ly người dùng | Khớp loại thu/chi? | Bắt buộc khớp, server kiểm |
| 3 | Bố cục | Nút + ở trang khác, sau khi Lưu? | Ở nguyên trang, toast "Đã lưu giao dịch" có liên kết Xem |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng Sheet, Chip, EmptyState, DropdownMenu, OnlineProvider, notifyError/notifyOffline/notifyUndo, safeAction, ownedBy/ownedById, formatVnd, parseVnd, listActiveCategories, listActiveWallets, ensureFinanceDefaults, FinanceTabs, QuickAddSheet, toLocalDate, mẫu xóa mềm và Hoàn tác của Việc/Sự kiện; tạo mới bảng fin_transactions (đã planned) và các hàm/component Giao dịch |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và ghi? | Mặc định đề xuất: fin_transactions(id, user_id, account_id fk, category_id fk, kind, amount_vnd bigint > 0, date, note null ≤ 200, bill_payment_id uuid null (để Story 3.6, chưa có khóa ngoại), deleted_at, timestamps), chỉ mục (user_id, date) và (user_id, category_id, date); mọi đọc/ghi qua requireUser + ownedBy; id Ví và Danh mục phải của chính người dùng và Danh mục cùng loại với Giao dịch; Ví/Danh mục đã ẩn không được chọn mới (giữ nguyên khi sửa mà không đổi); sửa là cập nhật tuyệt đối; xóa mềm và khôi phục giữ nguyên id, idempotent; ghi chú rỗng thành null |
| 4 | Lỗi và ca biên | Quy tắc nhập tiền? | Mặc định đề xuất: ô nhập hiện phân cách nghìn khi gõ (1234567 → 1.234.567), chỉ nhận chữ số (dán "45.000" hoặc "45k" qua parseVnd), con trỏ không nhảy lung tung; lưu số nguyên qua parseVnd; 0, âm, trống, vượt 10^13 báo lỗi dưới trường "Nhập số tiền từ 1đ đến 10.000.000.000.000đ"; Danh mục chưa chọn báo "Chọn danh mục"; hiển thị số tiền bằng formatVnd, chi có dấu trừ và thu có dấu cộng |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, rỗng, tải? | Mặc định đề xuất: tab Giao dịch rỗng có EmptyState + nút "Thêm giao dịch"; lưu lỗi giữ sheet và báo lỗi; offline thì Lưu/Xóa aria-disabled + toast offline như requiresOnline; Suspense skeleton cùng kích thước; xóa mềm kèm toast "Đã xóa · Hoàn tác" 6 giây |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: chip Chi/Thu và chip Danh mục là radio có nhãn, số tiền có label và inputMode numeric, dòng Giao dịch có menu ⋯ ≥ 44px nêu tên, nhóm ngày là tiêu đề h2/h3, số tiền không chỉ dựa vào màu (có dấu +/-), lỗi nối aria-describedby, chữ 200% không vỡ |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, card-*, danger, hairline, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (finance.transactions.*): tab "Giao dịch", "Thêm giao dịch", "Chi", "Thu", "Số tiền", "Danh mục", "Ví", "Ngày", "Ghi chú", lỗi, toast "Đã lưu giao dịch" + "Xem", "Đã xóa giao dịch · Hoàn tác" |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide, icon Danh mục từ bảng 12 icon |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (định dạng ô nhập, nhóm theo ngày, ký hiệu +/-, schema Zod, kiểm khớp loại, biên số tiền và ngày); DB (tạo, sửa, xóa mềm, khôi phục, cách ly A/B, id Ví/Danh mục của người khác bị từ chối, sai loại bị từ chối, mục ẩn không chọn mới nhưng giữ khi sửa, danh sách 50 gần nhất đúng thứ tự, số tiền bigint nguyên); trình duyệt sáng/tối 375/1280, ghi ≤ 3 thao tác từ trang khác, sửa, xóa, Hoàn tác, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration thêm bảng fin_transactions (drizzle-kit generate, AD-9); cột deleted_at là bổ sung so với data-model.md (cập nhật docs); amount_vnd bigint đọc bằng mode number an toàn vì ≤ 10^13; cột bill_payment_id chưa có khóa ngoại cho tới Story 3.6; sửa nút + chạm QuickAddSheet dùng chung nên phải không phá Việc/Sự kiện |
| 5 | Duyệt thiết kế | Mockup Ghi Giao dịch đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: migration 0009 tạo `fin_transactions` (id, user_id fk cascade, account_id fk → fin_accounts, category_id fk → fin_categories, kind `income|expense`, amount_vnd bigint mode number > 0 (≤ 10^13), date date, note text null, bill_payment_id uuid null (chưa khóa ngoại, Story 3.6), deleted_at null, timestamps; chỉ mục (user_id, date) và (user_id, category_id, date)) bằng `drizzle-kit generate` (AD-9). `deleted_at` là bổ sung so với data-model.md nên cập nhật docs. (2) Ghi (Server Actions, `safeAction` + `requireUser`, Zod): `createTransactionAction`, `updateTransactionAction` (cập nhật tuyệt đối mọi trường), `deleteTransactionAction` (xóa mềm), `restoreTransactionAction` (khôi phục cùng id, idempotent). Kiểm: số tiền nguyên 1..10^13 (số nhập có thể là chuỗi, qua `parseVnd`, hoặc số), ngày `yyyy-MM-dd` trong 2000-01-01..2100-12-31, ghi chú ≤ 200 ký tự (rỗng → null); `account_id` và `category_id` phải thuộc người dùng (`ownedById`); Danh mục phải cùng loại với Giao dịch; Ví/Danh mục đã ẩn không được chọn mới nhưng khi sửa được giữ nguyên giá trị cũ (so với bản ghi hiện có); id lạ, của người khác hoặc đã xóa mềm bị từ chối với "không tồn tại". Làm mới `/finance`. (3) Truy vấn `listTransactions(userId, limit = 50)`: `ownedBy`, `deleted_at IS NULL`, sắp xếp ngày giảm dần rồi `created_at` giảm dần, kèm tên và icon/màu Danh mục và tên Ví (nối bảng, cũng `ownedBy`) để hàng hiển thị không cần truy vấn thêm. (4) Hàm thuần (`features/finance/logic.ts`, AD-6): `TransactionRecord`, `formatAmountInput(raw)` (chỉ giữ chữ số, bỏ số 0 đầu, gắn chấm nghìn, rỗng giữ rỗng, cắt ở 14 chữ số), `signedAmount(kind, amount)` (chuỗi "−45.000đ" cho chi, "+45.000đ" cho thu, dùng `formatVnd`), `groupTransactionsByDate(items)` (nhóm theo ngày giảm dần, mỗi nhóm giữ thứ tự), `categoryMatchesKind(categoryKind, txKind)`, `pickDefaultWalletId(wallets, lastId)` (ưu tiên Ví dùng gần nhất còn hoạt động, ngược lại Ví hoạt động đầu tiên). (5) Giao diện: `TransactionSheet` (client, tạo/sửa; chip Chi/Thu radio, ô Số tiền `inputMode="numeric"` tự focus có phân cách nghìn, chip Danh mục radio lọc theo Chi/Thu (mục hiện tại đã ẩn hiển thị kèm nhãn "đã ẩn"), phần "Thêm chi tiết" gồm Ví (chip hoặc chọn), Ngày, Ghi chú; Lưu `requiresOnline`; hỏi lại khi bỏ thay đổi; lỗi dưới trường), `TransactionList` (tab Giao dịch: tiêu đề ngày, hàng icon Danh mục trong ô màu, tên Danh mục, ghi chú, Ví, số tiền có dấu; EmptyState; nút "+ Thêm giao dịch"), `TransactionRowMenu` (⋯ Sửa, Xóa kèm toast Hoàn tác 6 giây), tab thứ ba `transactions` trong `FinanceTabs` và `parseFinanceTab`, `/finance` đọc `listTransactions` khi tab này; `QuickAddSheet` thêm nhánh `transaction` mở `TransactionSheet` tại trang đang xem (ngày mặc định hôm nay hoặc ngày đang xem như Việc). (6) Phản hồi: lưu xong ở /finance thì danh sách làm mới ngay; ở trang khác thì toast "Đã lưu giao dịch" kèm nút "Xem" (`notifyAction`) tới `/finance?tab=transactions`; ghi nhớ Ví vừa dùng bằng `localStorage` (khóa `lm.finance.lastWallet`). (7) Ghi nhanh ≤ 3 thao tác: bàn phím số mở sẵn khi mở sheet → gõ số → chọn chip Danh mục → Lưu (Chi và Ví mặc định). (8) Ngoài phạm vi: tổng quan tháng, lọc, phân trang, ngân sách, hóa đơn, mục tiêu, chuyển tiền giữa Ví, số dư Ví, giao dịch lặp, tìm kiếm, nhập/xuất tệp.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-18 (planned), tbl:fin_transactions (planned) | Giao dịch thu/chi: bảng, tạo, sửa, xóa mềm | giống hoàn toàn với mục planned; chưa có mã | cao | Tạo mới | hiện thực mục planned bằng 1 migration, thêm deleted_at | Xóa mềm + Hoàn tác 6 giây |
| feat:FR-40 (active), cmp:QuickAddSheet (active), fn:QUICK_ADD_ITEMS (active) | mục "Giao dịch" của nút + mở biểu mẫu thật | giống: cùng menu; khác: mục transaction nay mở TransactionSheet thay vì toast sắp có | cao | Mở rộng | QuickAddSheet thêm nhánh transaction giống nhánh todo và event | Sheet qua nút + |
| cmp:FinanceTabs (active), route:/finance (active), fn:parseFinanceTab (active) | thêm tab Giao dịch | giống: cùng thanh tab và trang; khác: thêm tab thứ ba | cao | Mở rộng | thêm khóa transactions vào FinanceTab, FinanceTabs và page | Tab Giao dịch |
| fn:formatVnd, fn:parseVnd (active), fn:listActiveWallets, fn:listActiveCategories, fn:ensureFinanceDefaults (active) | hiển thị và đọc tiền, danh sách chọn Ví và Danh mục | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Số tiền lưu số nguyên đồng |
| cmp:Sheet, cmp:Chip, cmp:EmptyState, cmp:DropdownMenu, cmp:OnlineProvider, fn:notifyError, fn:notifyOffline, fn:notifyUndo, fn:safeAction, fn:ownedBy (active) | sheet, chip, rỗng, menu, offline, toast, cách ly | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Hoàn tác 6 giây |
| act:deleteEventAction, act:restoreEventAction, act:deleteTodoAction, act:restoreTodoAction (active) | xóa mềm và khôi phục Giao dịch | giống: cùng mẫu xóa mềm; khác: bảng và trường khác | trung bình | Tạo mới | module finance có action riêng theo mẫu đã có, không dùng chung hàm | Xóa mềm + Hoàn tác 6 giây |
| fn:notifyInfo (active, src/lib/notify.ts) | toast "Đã lưu giao dịch" có nút Xem | giống: toast thông tin; khác: có nút hành động điều hướng | trung bình | Mở rộng | thêm notifyAction vào notify.ts | toast "Đã lưu giao dịch" có liên kết Xem |
| Không có: Giao dịch UI, listTransactions, groupTransactionsByDate, formatAmountInput | danh sách, nhóm theo ngày, ô nhập tiền | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | 50 gần nhất theo ngày giảm dần, nhóm theo ngày |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.2 (FR-18, UX-DR8): ghi, sửa, xóa mềm Giao dịch; không thêm dependency; có migration. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_transactions` (kèm `deleted_at`, chỉ mục); migration `0009` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `TransactionRecord`, `formatAmountInput`, `signedAmount`, `groupTransactionsByDate`, `categoryMatchesKind`, `pickDefaultWalletId`.
3. `src/features/finance/schema.ts`: `transactionSchema`, `updateTransactionSchema`, `transactionIdSchema`; `parseFinanceTab` thêm `transactions`; `FinanceTab` thêm khóa.
4. `src/features/finance/queries.ts`: `listTransactions(userId, limit)` (ownedBy, chưa xóa mềm, kèm Danh mục/Ví).
5. `src/features/finance/actions.ts`: `createTransactionAction`, `updateTransactionAction`, `deleteTransactionAction`, `restoreTransactionAction` (`safeAction` + `requireUser`, ownedById, khớp loại, không chọn mới mục ẩn), `revalidatePath("/finance")`.
6. `src/lib/notify.ts`: `notifyAction(message, label, onClick)` (toast 4 giây có nút hành động).
7. Giao diện: `src/features/finance/components/{TransactionSheet,TransactionList,TransactionRowMenu}.tsx`, sửa `FinanceTabs` (tab Giao dịch), `src/app/(site)/finance/page.tsx` (tab transactions), `src/components/shared/QuickAddSheet.tsx` (nhánh transaction), tái dùng `Sheet`, `Chip`, `EmptyState`, `DropdownMenu`, `OnlineProvider`.
8. `src/lib/i18n/vi.ts`: khóa `finance.transactions.*`, `finance.errors.*`, `finance.toasts.*`; không chuỗi cứng; màu bằng token.
9. Kiểm thử: `tests/unit/finance.test.ts` (mở rộng), `tests/db/finance.test.ts` (mở rộng: tạo, sửa, xóa mềm, khôi phục, cách ly A/B, id lạ, sai loại, mục ẩn, thứ tự 50 gần nhất, bigint); trình duyệt sáng/tối 375/1280, ghi ≤ 3 thao tác từ trang khác, sửa, xóa, Hoàn tác, đo tương phản, chữ 200%; registry check; validate.
10. Tài liệu: `data-model.md` ghi `deleted_at` của `fin_transactions`; `epics.md` Story 3.2 ghi đã làm; registry: planned → active và mục mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0028/](design/feat-0028/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0028/ui-ux-pro-max.md](design/feat-0028/ui-ux-pro-max.md)
- Mã duyệt: `af1e65a1` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0028/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt af1e65a1 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt af1e65a1» (2026-11-24 21:06)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho nút "+" ở bất kỳ trang, khi chọn "Giao dịch", thì mở sheet với bàn phím số đã mở sẵn trên ô Số tiền (`inputMode="numeric"`, tự focus); gõ số tiền, chạm chip Danh mục, bấm Lưu là tổng ≤ 3 thao tác với Chi, Ví gần nhất hoặc đầu tiên và hôm nay làm mặc định; ở trang khác /finance thì ở nguyên trang, hiện toast "Đã lưu giao dịch" có nút "Xem" tới `/finance?tab=transactions`.
- Cho ô Số tiền, khi gõ, thì hiện phân cách nghìn ngay ("1234567" → "1.234.567"), chỉ nhận chữ số, dán "45.000" hoặc "45k" được hiểu qua `parseVnd`; số tiền lưu `bigint` đồng (số nguyên, không số thực); 0, âm, trống hoặc vượt 10.000.000.000.000 báo lỗi dưới trường; chưa chọn Danh mục báo "Chọn danh mục".
- Cho Giao dịch, khi đổi Chi/Thu, thì danh sách chip Danh mục chỉ hiện Danh mục cùng loại đang hoạt động và bỏ chọn nếu Danh mục đang chọn sai loại; server từ chối Giao dịch có Danh mục khác loại (pnpm test:db).
- Cho /finance, khi mở tab Giao dịch (`?tab=transactions`), thì thấy tối đa 50 Giao dịch gần nhất theo ngày giảm dần, nhóm theo ngày (cùng ngày theo thời điểm tạo giảm dần), mỗi dòng có icon và màu Danh mục, tên Danh mục, ghi chú (nếu có), tên Ví và số tiền có dấu (chi "-45.000đ", thu "+17.600.000đ", không chỉ dựa vào màu); danh sách rỗng hiện EmptyState với nút "Thêm giao dịch"; không nhảy bố cục khi tải.
- Cho một Giao dịch, khi sửa (loại, số tiền, Danh mục, Ví, ngày, ghi chú), thì cập nhật đúng và hiện ngay; sửa Giao dịch có Danh mục hoặc Ví đã ẩn thì giữ được mục đã ẩn (kèm nhãn "đã ẩn") nhưng không chọn mới được mục ẩn khác (server từ chối).
- Cho một Giao dịch, khi xóa bằng menu ⋯, thì xóa mềm (`deleted_at`) và biến mất khỏi danh sách; toast "Đã xóa giao dịch" kèm "Hoàn tác" 6 giây khôi phục đúng `id`, thứ tự và dữ liệu; Giao dịch đã xóa mềm không còn trong `listTransactions`.
- Cho hai người dùng A và B, khi A đọc hoặc ghi, thì A không thấy, không sửa, không xóa Giao dịch của B; id Ví hoặc Danh mục của B bị từ chối (pnpm test:db).
- Cho lưu thất bại hoặc offline, thì sheet giữ nguyên dữ liệu đã nhập kèm lỗi rõ; nút Lưu, Xóa `aria-disabled` kèm toast offline như nút `requiresOnline` khác.
- Cho trợ năng và giao diện, thì vùng chạm ≥ 44px, chip Chi/Thu và Danh mục là radio có nhãn, lỗi nối `aria-describedby`, menu ⋯ nêu tên Giao dịch, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, mockup đã duyệt khớp bản dựng ở 375px và 1280px sáng/tối.

## 9. Checklist
- [x] schema.ts: fin_transactions (deleted_at, chỉ mục) + migration bằng drizzle-kit generate (AD-9)
- [x] finance/logic.ts: TransactionRecord, formatAmountInput, signedAmount, groupTransactionsByDate, categoryMatchesKind, pickDefaultWalletId + unit test biên
- [x] finance/schema.ts: transactionSchema, updateTransactionSchema, tab transactions + unit test
- [x] finance/queries.ts: listTransactions (ownedBy, chưa xóa mềm, 50 gần nhất, kèm Danh mục và Ví)
- [x] finance/actions.ts: create/update/delete/restore Giao dịch (safeAction + requireUser + ownedById, khớp loại, không chọn mới mục ẩn)
- [x] notify.ts: notifyAction (toast có nút hành động)
- [x] TransactionSheet (số tiền tự focus, phân cách nghìn, chip radio, thêm chi tiết, hỏi lại khi bỏ thay đổi, requiresOnline)
- [x] TransactionList, TransactionRowMenu (xóa mềm + Hoàn tác 6 giây), tab Giao dịch trong FinanceTabs và /finance
- [x] QuickAddSheet: mục Giao dịch mở TransactionSheet; ở trang khác toast Xem
- [x] Chuỗi vi.ts; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: tạo/sửa/xóa mềm/khôi phục, cách ly A/B, id lạ, sai loại, mục ẩn, thứ tự, bigint
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, ghi ≤ 3 thao tác, chữ 200%
- [x] data-model.md ghi deleted_at; epics.md Story 3.2 ghi đã làm; registry: planned → active và mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:fin_transactions (planned→active)
~ cmp:QuickAddSheet
~ cmp:FinanceTabs
~ route:/finance
+ type:TransactionRecord
+ fn:listTransactions
+ fn:formatAmountInput
+ fn:signedAmount
+ fn:groupTransactionsByDate
+ fn:categoryMatchesKind
+ fn:pickDefaultWalletId
+ fn:notifyAction
+ act:createTransactionAction
+ act:updateTransactionAction
+ act:deleteTransactionAction
+ act:restoreTransactionAction
+ cmp:TransactionSheet
+ cmp:TransactionList
+ cmp:TransactionRowMenu

## 11. Nhật ký task
- 2026-11-24 21:06 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 21:08 · started · ready → in-progress
- 2026-11-24 21:30 · review · in-progress → review
- 2026-11-24 21:30 · done · Hoàn thành Story 3.2 (FR-18): tạo bảng fin_transactions có deleted_at (migration 0009); bổ sung formatAmountInput, signedAmount, groupTransactionsByDate, categoryMatchesKind, pickDefaultWalletId, transactionSchema, listTransactions và 4 Server Action create/update/delete/restoreTransactionAction; dựng TransactionSheet (ghi nhanh <= 3 thao tác từ nút +), TransactionList, TransactionRowMenu trên tab Giao dịch của /finance.

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0028` (Story 3.2: Ghi Giao dịch)

- **Task:** `feat-0028` — Thu chi: Ghi Giao dịch (nút `+`, sheet ghi nhanh, tab Giao dịch, sửa, xóa mềm và Hoàn tác)
- **Story / Epic:** `epic-3-thu-chi-va-hoa-don` / `story-3.2-ghi-giao-dich`
- **FR:** `FR-18`
- **Người rà soát:** `bmad-code-review`
- **Kết luận:** **PASS** (`open_findings = 0`)

## 1. Đã làm gì & Đối chiếu Constitution (AD-1…AD-9)
1. **Database & Migration (AD-9):**
   - Tạo bảng `fin_transactions` (`id`, `user_id` fk cascade, `account_id` fk → `fin_accounts`, `category_id` fk → `fin_categories`, `kind`, `amount_vnd bigint` mode number, `date`, `note`, `bill_payment_id`, `deleted_at`, timestamps) kèm 2 chỉ mục `(user_id, date)` và `(user_id, category_id, date)` trong `src/db/schema.ts`.
   - Sinh và áp dụng migration `src/db/migrations/0009_volatile_hulk.sql`.
   - Cập nhật `data-model.md` và `epics.md` (Story 3.2).
2. **Logic thuần & Schema (`src/features/finance/logic.ts`, `src/features/finance/schema.ts`, AD-3, AD-6):**
   - Bổ sung `TransactionRecord`, `formatAmountInput` (chèn chấm phân cách nghìn khi gõ/dán), `signedAmount` (`"-45.000đ"`, `"+17.600.000đ"`), `groupTransactionsByDate` (nhóm theo ngày giảm dần, cùng ngày theo `createdAt` giảm dần), `categoryMatchesKind`, `pickDefaultWalletId`.
   - Bổ sung `transactionSchema`, `updateTransactionSchema` (số tiền nguyên `1..10^13` đọc qua `parseVnd`, ngày `2000-01-01..2100-12-31`, ghi chú `<= 200` ký tự) và mở rộng `parseFinanceTab` / `FinanceTab` thêm `"transactions"`.
3. **Truy vấn & Server Actions (`src/features/finance/queries.ts`, `src/features/finance/actions.ts`, AD-1, AD-2):**
   - `listTransactions(userId, limit = 50)` lọc `ownedBy` + `isNull(finTransactions.deletedAt)`, nối `fin_accounts` và `fin_categories` của chính người dùng đó, sắp theo `date` giảm dần rồi `created_at` giảm dần.
   - `createTransactionAction`, `updateTransactionAction`, `deleteTransactionAction`, `restoreTransactionAction` dùng `safeAction` + `ownedById`, kiểm khớp loại Danh mục với Giao dịch, không cho chọn mới Danh mục/Ví đã ẩn nhưng cho phép giữ nguyên mục đã ẩn khi sửa Giao dịch cũ.
4. **Giao diện, Nút `+` & Chuỗi tiếng Việt (`src/features/finance/components/`, `src/components/shared/QuickAddSheet.tsx`, `src/lib/notify.ts`, `src/lib/i18n/vi.ts`, AD-7, AD-8):**
   - Bổ sung `notifyAction` trong `src/lib/notify.ts` cho toast 4 giây kèm nút hành động (`"Đã lưu giao dịch · Xem"`).
   - Dựng `TransactionSheet.tsx` (ghi nhanh ≤ 3 thao tác: ô Số tiền `inputMode="numeric"` tự focus + chạm chip Danh mục + bấm Lưu; mặc định Chi, Ví gần nhất còn hoạt động và hôm nay), `TransactionList.tsx` và `TransactionRowMenu.tsx` (xóa mềm kèm toast Hoàn tác 6 giây).
   - Mở rộng `FinanceTabs.tsx`, `src/app/(site)/finance/page.tsx` và `QuickAddSheet.tsx` (mục `"Giao dịch"` mở `TransactionSheet` ngay tại trang đang xem).

## 2. Kết quả kiểm thử & Ảnh chụp màn hình (`screens/`)
- **Unit tests (`pnpm test` / `vitest run`):** 14 file, 97/97 test PASS (gồm `formatAmountInput`, `signedAmount`, `groupTransactionsByDate`, `categoryMatchesKind`, `pickDefaultWalletId`, `transactionSchema`, `updateTransactionSchema`, `parseFinanceTab`).
- **DB integration tests (`pnpm test:db` / `vitest run -c vitest.db.config.mts`):** 5 file, 48/48 test PASS (gồm tạo/sửa/xóa mềm/khôi phục Giao dịch, lưu số tiền `bigint` tới `10^13`, kiểm khớp loại thu/chi, chặn chọn mới mục đã ẩn nhưng giữ khi sửa, thứ tự 50 gần nhất, cách ly dữ liệu giữa người dùng A và B).
- **Lint & Typecheck (`eslint .`, `tsc --noEmit`):** PASS, 0 lỗi.
- **Registry & Task validation (`registry.py check`, `validate.py`):** PASS, 100% khớp mã nguồn.
- **Kiểm tra trình duyệt & Ảnh chụp (`design/feat-0028/screens/`):** Đã xác minh luồng ghi nhanh ≤ 3 thao tác từ `/todo` kèm toast `"Đã lưu giao dịch · Xem"`, tab Giao dịch `/finance?tab=transactions`, sửa, xóa mềm kèm Hoàn tác 6 giây và lưu đủ 6 ảnh chụp màn hình (`390x844`, `768x800`, `1280x800` × `light`/`dark`) trong `design/feat-0028/screens/`.

## 3. Lệch kế hoạch & Việc còn lại
- **Lệch kế hoạch:** Không có.
- **Việc còn lại:** Không có (Story 3.2 đã hoàn thành).
- **Phát hiện còn mở (Open Findings):** `0`.

### Kết quả code-review
Xanh (0 phát hiện mở). Đạt toàn bộ tiêu chí Story 3.2 (FR-18, UX-DR8), AD-1..AD-9, 97 unit tests + 48 DB tests + kiểm tra trình duyệt 3 kích thước × Sáng/Tối.

