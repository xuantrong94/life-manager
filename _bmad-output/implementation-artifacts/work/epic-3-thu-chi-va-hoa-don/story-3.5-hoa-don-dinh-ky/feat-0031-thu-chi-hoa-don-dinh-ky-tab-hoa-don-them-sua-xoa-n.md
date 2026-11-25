---
id: feat-0031
type: feat
epic: "3"
story: "3.5"
title: "Thu chi: Hóa đơn định kỳ (tab Hóa đơn, thêm/sửa/xóa, nhóm Quá hạn / Sắp đến hạn / Đã trả, hàm kỳ kế tiếp)"
description: "Hóa đơn định kỳ cho /finance: bảng fin_bills, thêm/sửa/xóa Hóa đơn (tên, số tiền, chu kỳ tuần/tháng/năm, hạn kế tiếp), nhóm Quá hạn / Sắp đến hạn / Đã trả, hàm thuần tính kỳ kế tiếp."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 7a90d0d5
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-22]
phu: []
created: 2026-11-25 08:17
closed: 2026-11-25 08:38
closed_by: agent
speckit_dir: specs/027-finance-bills
---

# feat-0031 — Thu chi: Hóa đơn định kỳ (tab Hóa đơn, thêm/sửa/xóa, nhóm Quá hạn / Sắp đến hạn / Đã trả, hàm kỳ kế tiếp)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Hóa đơn định kỳ cho /finance: bảng fin_bills, thêm/sửa/xóa Hóa đơn (tên, số tiền, chu kỳ tuần/tháng/năm, hạn kế tiếp), nhóm Quá hạn / Sắp đến hạn / Đã trả, hàm thuần tính kỳ kế tiếp.

## 2. Yêu cầu thô
đối chiếu code sau đó commit và bắt đầu task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Hóa đơn định kỳ nằm ở đâu trong Thu chi? | Tab Hóa đơn mới (6 tab: Tổng quan · Giao dịch · Ngân sách · Hóa đơn · Ví · Danh mục) |
| 1 | Phạm vi và loại trừ | "Đã trả" trong Story này hiểu thế nào (đánh dấu trả là Story 3.6)? | Nhóm Đã trả rỗng đến Story 3.6 |
| 1 | Dữ liệu và cách ly người dùng | Chu kỳ hóa đơn gồm loại nào? | Tuần, Tháng, Năm |
| 2 | Nội dung chữ | "Sắp đến hạn" là trong bao nhiêu ngày? | 7 ngày tới |
| 2 | Phạm vi và loại trừ | Hóa đơn có gán Ví hoặc Danh mục mặc định cho Story 3.6 không? | Không, Story 3.6 tự hỏi khi trả |
| 2 | Lỗi và ca biên | Xóa hóa đơn xử lý thế nào? | Xóa hẳn dòng kèm Hoàn tác 6 giây |
| 3 | Dữ liệu và cách ly người dùng | Khi sửa hóa đơn sửa được gì? | Tất cả trường (tên, số tiền, chu kỳ, hạn kế tiếp, ghi chú) |
| 3 | Lỗi và ca biên | Giới hạn số hóa đơn mỗi người dùng? | Tối đa 100 |
| 3 | Bố cục | Dựng mockup 375px gồm tab Hóa đơn 3 nhóm, sheet thêm/sửa, trống? | Đồng ý, dựng mockup |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng FinanceTabs (thêm tab thứ sáu), ChipRow, EmptyState, Sheet, parseFinanceTab, buildFinanceHref, formatVnd/formatVndShort/parseVnd, addDays/addMonths/toLocalDate (lib/dates), ownedBy/ownedById, notifyError/notifyOffline/notifyUndo, safeAction; tạo mới bảng fin_bills (đã planned), truy vấn/hành động/hàm thuần hóa đơn, BillList, BillSheet |
| 4 | Dữ liệu và cách ly người dùng | Cột và ghi? | Mặc định đề xuất: fin_bills(id, user_id fk cascade, name text 1..60, amount_vnd bigint 1..10^13, recurrence weekly/monthly/yearly, next_due date, note text null ≤200, timestamps); không có cột Ví/Danh mục mặc định và auto_create_transaction (Story 3.6 thêm nếu cần); mọi đọc/ghi qua requireUser + ownedBy; tạo kiểm giới hạn 100 trong giao dịch DB có khóa tư vấn |
| 4 | Lỗi và ca biên | Phân nhóm và hàm kỳ kế tiếp? | Mặc định đề xuất: hôm nay theo múi giờ người dùng; Quá hạn = next_due < hôm nay, sắp theo hạn tăng, nhãn "Trễ n ngày"; Sắp đến hạn = next_due ≥ hôm nay, sắp theo hạn tăng, nhãn "Hôm nay" / "Còn n ngày" (trong 7 ngày và xa hơn cùng một nhóm); Đã trả rỗng đến Story 3.6; nhóm Quá hạn đứng đầu; hàm thuần nextDueDate(due, recurrence) cộng 7 ngày / 1 tháng kẹp ngày cuối tháng (31/1 → 28 hoặc 29/2, giữ ngày gốc không trôi) / 1 năm (29/2 → 28/2 năm thường), kẹp 2100-12-31; Story 3.5 chỉ dựng hàm và dùng trong hiển thị "kỳ kế tiếp" khi sửa, chưa dời hạn (Story 3.6) |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, tải, offline, trống? | Mặc định đề xuất: Suspense skeleton cùng kích thước; trống hiện EmptyState "Chưa có hóa đơn nào" + nút "Thêm hóa đơn"; lưu lỗi giữ sheet kèm lỗi dưới trường; offline thì Lưu/Xóa aria-disabled + toast offline (requiresOnline); đạt 100 hóa đơn báo "Bạn đã đạt tối đa 100 hóa đơn" |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: nhóm là heading cấp 2 kèm số lượng; trạng thái trễ có chữ không chỉ dựa vào màu; menu ⋯ ≥ 44px nêu tên; chọn Chu kỳ là nhóm radio ≥ 44px; sheet có tiêu điểm, lỗi nối aria-describedby; chữ 200% không vỡ |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, danger, card-*, hairline, không hex; mockup có bản tối; đo tương phản danger trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (finance.bills.*): "Hóa đơn", "Thêm hóa đơn", "Sửa hóa đơn", "Xóa hóa đơn", "Quá hạn", "Sắp đến hạn", "Đã trả", "Trễ {n} ngày", "Còn {n} ngày", "Hôm nay", "Hằng tuần/tháng/năm", lỗi và toast |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (nextDueDate tháng 28/29/30/31, năm nhuận, tuần, kẹp 2100; groupBills biên hôm nay/hôm qua/+7; billStatusLabel; billSchema); DB (tạo/sửa/xóa, giới hạn 100, cách ly A/B, id người khác bị từ chối, khôi phục sau xóa); trình duyệt sáng/tối 375/768/1280, thêm, sửa, xóa + Hoàn tác, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration tạo fin_bills (drizzle-kit generate, AD-9); thêm tab thứ sáu làm hàng tab dài hơn nên đã dùng ChipRow; Hoàn tác xóa tạo lại dòng với id mới (chấp nhận, vì Story 3.6 sẽ chặn xóa khi đã có lần trả) |
| 5 | Duyệt thiết kế | Mockup Hóa đơn định kỳ đúng ý để làm căn cứ tạo task chưa (kèm các mặc định đề xuất)? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: migration 0011 tạo `fin_bills` (id, user_id fk cascade, name, amount_vnd bigint 1..10^13, recurrence weekly/monthly/yearly, next_due date, note null, timestamps), chỉ mục `(user_id, next_due)`; không cột Ví/Danh mục mặc định và không auto_create_transaction (Story 3.6 quyết định khi trả). (2) Hàm thuần `nextDueDate(due, recurrence)` (AD-6, Vitest): tuần +7 ngày; tháng +1 tháng kẹp ngày cuối tháng (31/1 → 28 hoặc 29/2); năm +1 năm (29/2 → 28/2 năm thường); kẹp 2100-12-31; Story này chưa dời hạn, chỉ dựng hàm (Story 3.6 dùng) và hiển thị "kỳ kế tiếp" trong sheet sửa. `groupBills(bills, today)` chia Quá hạn (next_due < hôm nay) và Sắp đến hạn (≥ hôm nay), sắp theo hạn tăng rồi tên; nhóm Đã trả luôn rỗng đến Story 3.6 (cần fin_bill_payments); `describeBill` trả nhãn "Trễ n ngày" / "Hôm nay" / "Còn n ngày" và nhãn đọc đầy đủ. (3) Ghi (`safeAction` + `requireUser`, Zod, ownedBy): `createBillAction`, `updateBillAction`, `deleteBillAction` (xóa hẳn, trả dữ liệu cũ để Hoàn tác bằng create); tối đa 100 hóa đơn mỗi người dùng kiểm trong giao dịch DB có khóa tư vấn `pg_advisory_xact_lock`; id lạ hoặc của người khác báo không tồn tại. (4) Đọc `listBills(userId)` một truy vấn, sắp theo next_due; hôm nay theo múi giờ người dùng (`toLocalDate`). (5) Giao diện: tab thứ sáu `bills` trong ChipRow, không có thanh tháng, `?tab=bills`; BillList (3 nhóm, heading cấp 2 kèm số lượng, hàng tên + chu kỳ + hạn + số tiền + nhãn trạng thái chữ, menu ⋯ Sửa/Xóa), BillSheet (Tên, Số tiền có phân cách nghìn, Hạn kế tiếp, Chu kỳ radio Tuần/Tháng/Năm, Ghi chú); trống có EmptyState; skeleton cùng kích thước. (6) Ngoài phạm vi: đánh dấu đã trả, lần trả, Giao dịch chi tự tạo (3.6), Hóa đơn trên Lịch và To-do (3.8), nhắc thông báo, đính kèm ảnh.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-22 (planned), tbl:fin_bills (planned), mod:finance-logic (planned, kỳ hóa đơn kế tiếp) | Hóa đơn định kỳ: bảng, tạo/sửa/xóa, phân nhóm, kỳ kế tiếp | giống hoàn toàn với mục planned | cao | Tạo mới | hiện thực mục planned bằng 1 migration | Tab Hóa đơn mới |
| cmp:FinanceTabs (active), route:/finance (active), fn:buildFinanceHref (active), fn:parseFinanceTab (active) | tab thứ sáu Hóa đơn (không có thanh tháng) | giống: cùng thanh tab và trang; khác: thêm tab | cao | Mở rộng | thêm khóa bills vào FinanceTab, FinanceTabs và buildFinanceHref | Tab Hóa đơn mới |
| cmp:ChipRow, cmp:EmptyState, cmp:Sheet (active) | hàng 6 tab cuộn ngang, trống, sheet thêm/sửa | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Tab Hóa đơn mới |
| fn:formatVnd, fn:formatVndShort, fn:parseVnd (active) | hiển thị và nhập số tiền hóa đơn | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Tuần, Tháng, Năm |
| fn:toLocalDate, fn:addDays, fn:addMonths (lib/dates, active) | hôm nay theo múi giờ và cộng kỳ | giống một phần: addMonths không kẹp ngày cuối tháng theo ngày gốc | trung bình | Tái sử dụng | nextDueDate dùng lại addDays; tháng/năm tự cộng và kẹp trong logic.ts | 7 ngày tới |
| act:removeBudgetAction, fn:notifyUndo (active) | Xóa hóa đơn kèm Hoàn tác 6 giây | giống: cùng mẫu xóa hẳn kèm Hoàn tác; khác: đối tượng | thấp | Tái sử dụng | Hoàn tác gọi lại createBillAction với dữ liệu cũ | Xóa hẳn + Hoàn tác 6 giây |
| Không có: getBills, createBillAction, updateBillAction, deleteBillAction, nextDueDate, groupBills, describeBill, BillList, BillSheet | truy vấn, hành động, hàm thuần và giao diện hóa đơn | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Tối đa 100 |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.5 (FR-22): Hóa đơn định kỳ; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_bills` (chỉ mục `(user_id, next_due)`); migration `0011` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `BillRow`, `nextDueDate`, `groupBills`, `describeBill`; `buildFinanceHref` thêm tab `bills`.
3. `src/features/finance/schema.ts`: `FinanceTab` thêm `bills`; `billSchema`, `updateBillSchema`, `deleteBillSchema`.
4. `src/features/finance/queries.ts`: `listBills` (ownedBy).
5. `src/features/finance/actions.ts`: `createBillAction`, `updateBillAction`, `deleteBillAction` (`safeAction` + `requireUser`, giới hạn 100).
6. Giao diện: `src/features/finance/components/{BillList,BillSheet}.tsx` (mới), sửa `FinanceTabs` (6 tab), `src/app/(site)/finance/page.tsx` (tab bills, skeleton khớp kích thước), tái dùng `EmptyState`, `Sheet`, `ChipRow`.
7. `src/lib/i18n/vi.ts`: khóa `finance.bills.*`, `finance.tabs.bills`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts` (nextDueDate, groupBills, describeBill, tab, schema); `tests/db/finance.test.ts` (tạo, sửa, xóa, giới hạn 100, cách ly A/B); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.5 ghi đã làm; registry: planned → active và mục mới; ghi trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0031/](design/feat-0031/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0031/ui-ux-pro-max.md](design/feat-0031/ui-ux-pro-max.md)
- Mã duyệt: `7a90d0d5` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0031/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 7a90d0d5 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 7a90d0d5» (2026-11-25 08:17)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho tab Hóa đơn (`/finance?tab=bills`, không có thanh tháng), khi tạo Hóa đơn với tên 1..60 ký tự, số tiền nguyên 1 đến 10.000.000.000.000đ (nhập có phân cách nghìn), chu kỳ Tuần/Tháng/Năm, hạn kế tiếp hợp lệ (2000-01-01..2100-12-31) và ghi chú tùy chọn ≤ 200 ký tự, thì lưu vào `fin_bills` của chính người dùng và hiện trong danh sách; dữ liệu sai báo lỗi dưới trường.
- Cho danh sách Hóa đơn, khi xem (hôm nay theo múi giờ người dùng), thì chia Quá hạn (hạn < hôm nay, nhãn "Trễ n ngày", đứng đầu, chữ kèm màu `danger`), Sắp đến hạn (hạn ≥ hôm nay, nhãn "Hôm nay" hoặc "Còn n ngày"), Đã trả (rỗng đến Story 3.6, hiện câu giải thích); mỗi nhóm sắp theo hạn tăng rồi tên và có số lượng; hạn đúng hôm nay là Sắp đến hạn, hôm qua là Quá hạn.
- Cho hàm thuần `nextDueDate`, khi chạy Vitest, thì tuần +7 ngày; tháng +1 tháng giữ ngày gốc và kẹp ngày cuối tháng (31/1 → 28/2 năm thường, 29/2 năm nhuận; 30/1 → 28 hoặc 29/2; 31/3 → 30/4; 31/12 → 31/1); năm +1 năm (29/2 năm nhuận → 28/2); kết quả vượt 2100-12-31 thì kẹp 2100-12-31.
- Cho một Hóa đơn, khi mở menu ⋯, thì Sửa cập nhật đúng mọi trường và Xóa bỏ hẳn dòng kèm toast "Hoàn tác" 6 giây tạo lại đúng hóa đơn cũ.
- Cho người dùng đã có 100 Hóa đơn, khi tạo thêm, thì bị từ chối kèm "Bạn đã đạt tối đa 100 hóa đơn" (kiểm trong giao dịch DB, tạo song song không vượt 100).
- Cho chưa có Hóa đơn nào, khi mở tab, thì hiện EmptyState "Chưa có hóa đơn nào" với nút "Thêm hóa đơn".
- Cho hai người dùng A và B, khi A đọc hoặc ghi, thì A không thấy, không sửa, không xóa Hóa đơn của B (pnpm test:db).
- Cho lưu thất bại hoặc offline, thì sheet giữ nguyên dữ liệu kèm lỗi rõ; nút Lưu và Xóa `aria-disabled` kèm toast offline như nút `requiresOnline` khác.
- Cho giao diện, thì hàng 6 tab cuộn ngang trong `ChipRow` không xuống dòng ở 375px, tab hiện tại có `aria-current`, vùng chạm ≥ 44px, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới (kể cả `danger`), chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, không nhảy bố cục khi tải, mockup đã duyệt khớp bản dựng ở 375px, 768px và 1280px sáng/tối.

## 9. Checklist
- [x] schema.ts: fin_bills + migration bằng drizzle-kit generate (AD-9)
- [x] finance/logic.ts: BillRow, nextDueDate, groupBills, describeBill, buildFinanceHref tab bills + unit test biên (tháng 28–31, năm nhuận, hôm nay/hôm qua, kẹp 2100)
- [x] finance/schema.ts: tab bills, billSchema, updateBillSchema, deleteBillSchema + unit test
- [x] finance/queries.ts: listBills (ownedBy)
- [x] finance/actions.ts: createBillAction (giới hạn 100, khóa tư vấn), updateBillAction, deleteBillAction (trả dữ liệu cũ)
- [x] BillList (3 nhóm, nhãn trạng thái chữ, menu ⋯, EmptyState) và BillSheet (số tiền phân cách nghìn, chu kỳ radio, hạn, ghi chú)
- [x] FinanceTabs 6 tab trong ChipRow; /finance tab Hóa đơn, skeleton khớp kích thước
- [x] Offline (requiresOnline), lỗi dưới trường, toast Hoàn tác 6 giây khi Xóa
- [x] Chuỗi vi.ts cho finance.bills; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: tạo, sửa, xóa, giới hạn 100 (kể cả song song), cách ly A/B, id người khác bị từ chối
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối (kể cả danger), ảnh chụp 375/768/1280 sáng/tối, chữ 200%
- [x] epics.md Story 3.5 ghi đã làm; registry: planned → active và mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-22 (planned→active)
~ tbl:fin_bills (planned→active)
~ route:/finance
~ cmp:FinanceTabs
~ fn:buildFinanceHref
+ type:BillRow
+ fn:nextDueDate
+ fn:groupBills
+ fn:describeBill
+ fn:listBills
+ act:createBillAction
+ act:updateBillAction
+ act:deleteBillAction
+ cmp:BillList
+ cmp:BillSheet

## 11. Nhật ký task
- 2026-11-25 08:17 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-25 08:27 · started · ready → in-progress
- 2026-11-25 08:37 · review · in-progress → review
- 2026-11-25 08:38 · done · Story 3.5 (FR-22, AR8): Thu chi — Hóa đơn định kỳ (bảng fin_bills, tab Hóa đơn, thêm/sửa/xóa kèm Hoàn tác 6 giây, nhóm Quá hạn / Sắp đến hạn / Đã trả, hàm thuần nextDueDate)

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0031`

- **Task:** `feat-0031` — Story 3.5: Thu chi — Hóa đơn định kỳ (FR-22, AR8)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-25
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Mô hình dữ liệu & Migration (`fin_bills`, AD-9)**:
   - Bảng `fin_bills` trong `src/db/schema.ts` có `id`, `user_id` (FK cascade), `name` (`text`), `amount_vnd` (`bigint` mode number), `recurrence` (`text`: `weekly|monthly|yearly`), `next_due` (`date`), `note` (`text` nullable) và timestamps, kèm chỉ mục `(user_id, next_due)`.
   - Đã sinh migration `0011_light_ender_wiggin.sql` bằng `drizzle-kit generate` và áp dụng thành công.
2. **Hàm thuần & Schema (`logic.ts`, `schema.ts`, AD-3, AD-6)**:
   - `nextDueDate(due, recurrence, anchorDay?)`: cộng 7 ngày cho `weekly`, +1 tháng kẹp ngày cuối tháng (28/29/30/31) và giữ `anchorDay` cho `monthly`, +1 năm (29/02 năm nhuận → 28/02 năm thường) cho `yearly`, kẹp trong `"2000-01-01".."2100-12-31"`.
   - `groupBills(bills, today)` chia thành `overdue` (`nextDue < today`), `upcoming` (`nextDue >= today`), `paid` (rỗng đến Story 3.6), mỗi nhóm sắp theo `nextDue` tăng dần rồi `name` tăng dần.
   - `describeBill(bill, today)` ghép nhãn trạng thái chữ (`"Trễ n ngày"`, `"Hôm nay"`, `"Còn n ngày"`), dòng phụ chu kỳ + hạn (`"Hằng tháng · hạn 27/11"`), số tiền `formatVnd` và nhãn `ariaLabel` đầy đủ.
   - `billSchema`, `updateBillSchema`, `deleteBillSchema` kiểm tên 1..60 ký tự, số tiền nguyên 1..10^13 đồng, chu kỳ `weekly|monthly|yearly`, hạn kế tiếp hợp lệ và ghi chú ≤ 200 ký tự.
3. **Truy vấn & Server Actions (`queries.ts`, `actions.ts`, AD-1, AD-2)**:
   - `listBills(userId)` lọc theo `ownedBy(finBills, userId)`, sắp theo `next_due` tăng dần.
   - `createBillAction` kiểm giới hạn tối đa 100 Hóa đơn trên mỗi người dùng trong giao dịch DB có khóa tư vấn `pg_advisory_xact_lock`.
   - `updateBillAction` và `deleteBillAction` kiểm tra `ownedById`, xóa hẳn dòng và trả về bản ghi cũ để nút Hoàn tác 6 giây tạo lại đúng dữ liệu.
4. **Giao diện, Trợ năng & Đa ngôn ngữ (`BillList.tsx`, `BillSheet.tsx`, `FinanceTabs.tsx`, `vi.ts`, AD-7, AD-8)**:
   - `FinanceTabs` hiển thị 6 tab (`Tổng quan`, `Giao dịch`, `Ngân sách`, `Hóa đơn`, `Ví`, `Danh mục`) trong `ChipRow` cuộn ngang không xuống dòng ở 375px/390px, chiều cao 44px, `aria-current="page"`.
   - `BillList` hiển thị 3 nhóm (`Quá hạn` đứng đầu với nhãn chữ `"Trễ n ngày"` màu `text-danger font-semibold`, `Sắp đến hạn`, `Đã trả`), menu `⋯` (`Sửa hóa đơn` / `Xóa hóa đơn` + Hoàn tác 6 giây) và `EmptyState` khi chưa có hóa đơn.
   - Mọi chuỗi văn bản đều qua `src/lib/i18n/vi.ts`, dùng token màu CSS (không mã hex cứng).

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (108/108 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests, `pnpm test:db`): 17/17 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance?tab=bills`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0031/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).

### Kết quả code-review
Xanh (0 phát hiện mở). APPROVED: Đạt toàn bộ AC của Story 3.5 (FR-22, AR8), AD-1..9, unit tests (20/20), DB tests (17/17), kiểm tra UI trình duyệt và 6 ảnh chụp màn hình trong design/feat-0031/screens/.

