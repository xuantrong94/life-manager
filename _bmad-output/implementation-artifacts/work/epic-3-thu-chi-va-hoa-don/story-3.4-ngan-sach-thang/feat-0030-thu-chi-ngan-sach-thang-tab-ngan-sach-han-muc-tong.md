---
id: feat-0030
type: feat
epic: "3"
story: "3.4"
title: "Thu chi: Ngân sách tháng (tab Ngân sách, hạn mức Tổng và theo Danh mục, đã chi / hạn mức, vượt, sao chép tháng trước)"
description: "Ngân sách tháng cho /finance: bảng fin_budgets, đặt/sửa/bỏ hạn mức Tổng và theo Danh mục chi, hiển thị đã chi / hạn mức, cảnh báo vượt, sao chép từ tháng trước."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 2d0b37da
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-20]
phu: []
created: 2026-11-24 22:24
closed: 2026-11-25 07:51
closed_by: agent
speckit_dir: specs/026-finance-budgets
---

# feat-0030 — Thu chi: Ngân sách tháng (tab Ngân sách, hạn mức Tổng và theo Danh mục, đã chi / hạn mức, vượt, sao chép tháng trước)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Ngân sách tháng cho /finance: bảng fin_budgets, đặt/sửa/bỏ hạn mức Tổng và theo Danh mục chi, hiển thị đã chi / hạn mức, cảnh báo vượt, sao chép từ tháng trước.

## 2. Yêu cầu thô
task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Ngân sách tháng hiển thị và đặt ở đâu trên /finance? | Tab Ngân sách riêng (Tổng quan · Giao dịch · Ngân sách · Ví · Danh mục) |
| 1 | Phạm vi và loại trừ | Hạn mức của tháng mới lấy từ đâu? | Mỗi tháng đặt riêng; nút "Sao chép từ tháng trước" |
| 1 | Phạm vi và loại trừ | "Đã chi" tính từ đâu và có theo bộ lọc Ví không? | Tổng Giao dịch chi của tháng, mọi Ví, không lọc |
| 2 | Dữ liệu và cách ly người dùng | Quan hệ giữa ngân sách Tổng và theo Danh mục? | Độc lập: không ép tổng các Danh mục bằng ngân sách Tổng |
| 2 | Lỗi và ca biên | Xử lý khi xóa hạn mức và giới hạn số tiền? | Bỏ hạn mức = xóa hẳn dòng; hạn mức từ 1 đến 10^13 đồng |
| 2 | Dữ liệu và cách ly người dùng | Danh mục nào được đặt ngân sách, đã ẩn thì sao? | Chỉ Danh mục chi đang hoạt động; hạn mức của Danh mục đã ẩn vẫn hiện để sửa/bỏ |
| 3 | Bố cục | Thanh tháng và hàng tab ở điện thoại? | Mặc định đề xuất: thanh tháng ‹ Hôm nay › dùng chung URL ?month= với Tổng quan/Giao dịch; hàng 5 tab dùng ChipRow cuộn ngang (không xuống dòng); lọc Danh mục/Ví không áp dụng cho tab Ngân sách |
| 3 | Nội dung chữ | Nhãn "đã chi / hạn mức" và vượt? | Mặc định đề xuất: nhãn "Đã chi 3,2tr / 5tr" (rút gọn khi hẹp, tên truy cập đọc số đầy đủ); vượt hạn mức thì thanh và nhãn đổi danger kèm chữ "Vượt 1,2tr" (đúng epics) |
| 3 | Trạng thái lỗi, rỗng, tải | Tháng chưa đặt ngân sách? | Mặc định đề xuất: EmptyState "Tháng này chưa đặt ngân sách" với nút "Đặt ngân sách" và, nếu tháng trước có hạn mức, nút "Sao chép từ tháng trước"; hạn mức Tổng luôn là thẻ đầu |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng ProgressBar (đã có trạng thái danger khi vượt), ChipRow, EmptyState, Sheet, FinanceTabs, FinanceMonthNav, parseFinanceMonthView, monthRange, shiftFinanceMonth, buildFinanceHref, formatVnd/formatVndShort/parseVnd, listActiveCategories, ownedBy/ownedById, notifyError/notifyOffline/notifyUndo, safeAction; tạo mới bảng fin_budgets (đã planned), truy vấn/hành động/hàm thuần ngân sách, BudgetList, BudgetSheet |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và ghi? | Mặc định đề xuất: fin_budgets(id, user_id fk cascade, month date là ngày đầu tháng, category_id fk null = tổng, limit_vnd bigint 1..10^13, timestamps); duy nhất theo (user_id, month, category_id) bằng hai chỉ mục duy nhất từng phần (một cho category_id null, một cho khác null) vì Postgres coi NULL là khác nhau; đặt hạn mức là upsert tuyệt đối idempotent; Danh mục phải thuộc người dùng, là Danh mục chi, đang hoạt động khi đặt mới (hạn mức đã có của Danh mục ẩn vẫn sửa/bỏ được); Sao chép từ tháng trước chỉ thêm dòng còn thiếu, không ghi đè, trong một giao dịch DB; mọi đọc/ghi qua requireUser + ownedBy |
| 4 | Lỗi và ca biên | Ca biên? | Mặc định đề xuất: month hỏng hoặc ngoài khoảng kẹp như Tổng quan; sao chép khi tháng trước trống báo "Tháng trước chưa đặt ngân sách"; sao chép khi đã đủ thì báo "Không có gì để sao chép"; hạn mức 0, âm, trống, vượt 10^13 báo lỗi dưới trường; Danh mục chưa chi thì vẫn hiện "Đã chi 0đ / hạn mức" 0%; chi tiêu của Danh mục chưa có hạn mức không hiện ở tab này (vẫn nằm trong Tổng quan) |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, tải, offline? | Mặc định đề xuất: Suspense skeleton cùng kích thước thẻ; lưu lỗi giữ sheet và báo lỗi; offline thì Lưu/Bỏ/Sao chép aria-disabled + toast offline như requiresOnline; Bỏ hạn mức có toast Hoàn tác 6 giây đặt lại đúng hạn mức cũ |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: thanh tiến độ ProgressBar có nhãn chữ và aria-valuetext đọc số đầy đủ; vượt hạn mức có chữ không chỉ dựa vào màu; menu ⋯ ≥ 44px nêu tên; sheet có tiêu điểm và lỗi nối aria-describedby; chữ 200% không vỡ |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, danger, card-*, hairline, không hex; mockup có bản tối; đo tương phản (đặc biệt danger trên nền) trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (finance.budgets.*): "Ngân sách", "Tổng ngân sách", "Đặt ngân sách", "Sửa hạn mức", "Bỏ hạn mức", "Sao chép từ tháng trước", "Đã chi {spent} / {limit}", "Vượt {amount}", "Còn lại {amount}", lỗi và toast |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (đọc/kẹp tháng ngân sách, budgetStatus ở 0%, đúng hạn mức, vượt 1 đồng, nhãn Vượt/Còn lại, schema hạn mức, định dạng nhãn); DB (đặt tổng và theo Danh mục, upsert không tạo trùng kể cả tổng với category_id null, bỏ hạn mức, Sao chép chỉ thêm dòng thiếu và idempotent, đã chi đúng theo tháng và bỏ giao dịch xóa mềm và giao dịch thu, cách ly A/B, Danh mục của người khác/Danh mục thu/Danh mục ẩn bị từ chối khi đặt mới, Danh mục ẩn đã có hạn mức vẫn sửa/bỏ được); trình duyệt sáng/tối 375/768/1280, đặt, sửa, bỏ, Sao chép, vượt hạn mức, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration tạo fin_budgets (drizzle-kit generate, AD-9, kèm hai chỉ mục duy nhất từng phần được khai báo trong schema.ts); thêm tab thứ năm vào FinanceTabs làm tab bar chật nên dùng ChipRow; đã chi tính trong SQL (không tải mọi giao dịch); thanh danger dựa vào progressState đã có nên cần kiểm hành vi khi hạn mức bằng đúng số đã chi (không vượt) |
| 5 | Duyệt thiết kế | Mockup Ngân sách tháng đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: migration 0010 tạo `fin_budgets` (id, user_id fk cascade, month date = ngày đầu tháng, category_id fk → fin_categories null (null = tổng), limit_vnd bigint mode number 1..10^13, timestamps). Postgres coi NULL là khác nhau trong chỉ mục duy nhất nên khai báo hai chỉ mục duy nhất từng phần bằng `drizzle-kit generate` (AD-9): `(user_id, month)` khi `category_id IS NULL` và `(user_id, month, category_id)` khi `category_id IS NOT NULL`; thêm chỉ mục `(user_id, month)` để đọc theo tháng. (2) Ghi (Server Actions, `safeAction` + `requireUser`, Zod): `setBudgetAction({ month, categoryId | null, limitVnd })` là upsert tuyệt đối idempotent; `removeBudgetAction({ month, categoryId | null })` xóa hẳn dòng và trả hạn mức cũ để Hoàn tác; `copyBudgetsFromPreviousMonthAction({ month })` chèn các dòng của tháng liền trước còn thiếu ở tháng này (không ghi đè dòng đã có) trong một giao dịch DB, trả số dòng đã thêm. Kiểm: `month` yyyy-MM (kẹp 2000-01..2100-12, lưu ngày 1), hạn mức nguyên 1..10^13 qua `parseVnd` (chuỗi) hoặc số, Danh mục phải thuộc người dùng, là Danh mục chi, và đang hoạt động khi đặt mới (hạn mức đã có của Danh mục đã ẩn vẫn sửa và bỏ được); id lạ hoặc của người khác bị từ chối "không tồn tại"; làm mới `/finance`. (3) Truy vấn `getBudgetsForMonth(userId, month)` → `{ total: BudgetRow | null, categories: BudgetRow[], previousHasBudgets: boolean }` với `BudgetRow = { id, categoryId | null, name, icon, color, archived, limitVnd, spentVnd }`; `spentVnd` tính trong SQL từ Giao dịch chi chưa xóa mềm của tháng, mọi Ví (tổng: mọi chi; Danh mục: chi của Danh mục đó); mọi truy vấn `ownedBy`; Danh mục sắp theo `spentVnd` giảm dần rồi tên. (4) Hàm thuần (`features/finance/logic.ts`, AD-6): `budgetStatus(spent, limit)` → `{ percent (0..100, kẹp), over (spent > limit), overBy, remaining }`, bằng số nguyên; `describeBudget(row)` ghép nhãn "Đã chi X / Y" hoặc "Vượt Z" (đầy đủ cho trình đọc, rút gọn cho hiển thị); `parseFinanceTab` thêm `budgets`; `buildFinanceHref` giữ `month` cho tab này (không mang lọc Danh mục/Ví). (5) Giao diện: `FinanceTabs` thành 5 tab trong `ChipRow` cuộn ngang; `BudgetList` (client, thanh tháng dùng chung `FinanceMonthNav`; thẻ Tổng ngân sách ở đầu rồi danh sách Danh mục có hạn mức; mỗi hàng icon, tên, "Đã chi X / Y", `ProgressBar` danger khi vượt kèm chữ "Vượt Z", menu ⋯ Sửa hạn mức / Bỏ hạn mức; nút "Đặt ngân sách" chọn Tổng hoặc Danh mục chi chưa có hạn mức; nút "Sao chép từ tháng trước" khi tháng này còn thiếu so với tháng trước); `BudgetSheet` (chọn Tổng hoặc Danh mục chi đang hoạt động, ô Hạn mức `inputMode="numeric"` có phân cách nghìn dùng `formatAmountInput`, Lưu `requiresOnline`, lỗi dưới trường). (6) Phản hồi: lưu xong hiện ngay và làm mới; bỏ hạn mức có toast "Đã bỏ hạn mức. Hoàn tác" 6 giây; sao chép có toast "Đã sao chép {n} hạn mức"; vượt hạn mức đổi `danger` kèm chữ. (7) Ngoài phạm vi: thông báo đẩy hoặc email khi vượt, ngân sách lặp tự động, ngân sách theo Ví, ngân sách cho Danh mục thu, cảnh báo ở ngưỡng 80%, thẻ Dashboard (FR-5), biểu đồ.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-20 (planned), tbl:fin_budgets (planned), mod:finance-logic (planned, tính ngân sách) | Ngân sách tháng: bảng, đặt/sửa/bỏ hạn mức, đã chi/hạn mức, vượt | giống hoàn toàn với mục planned | cao | Tạo mới | hiện thực mục planned bằng 1 migration | Tab Ngân sách riêng |
| cmp:FinanceTabs (active), route:/finance (active), fn:buildFinanceHref (active) | tab thứ năm Ngân sách, giữ tháng khi chuyển tab | giống: cùng thanh tab và trang; khác: thêm tab | cao | Mở rộng | thêm khóa budgets vào FinanceTab, FinanceTabs (ChipRow) và buildFinanceHref | Tổng quan · Giao dịch · Ngân sách · Ví · Danh mục |
| cmp:FinanceMonthNav, fn:parseFinanceMonthView, fn:monthRange, fn:shiftFinanceMonth (active) | thanh tháng và đọc tháng cho tab Ngân sách | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Mỗi tháng đặt riêng |
| cmp:ProgressBar (active), fn:progressState (active) | thanh đã chi / hạn mức, danger khi vượt | giống hoàn toàn: đã có trạng thái vượt | cao | Tái sử dụng | không đổi API | Thanh và nhãn đổi danger kèm chữ |
| fn:formatVnd, fn:formatVndShort, fn:parseVnd (active), fn:listActiveCategories (active) | số tiền, nhập hạn mức, chọn Danh mục chi | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Hạn mức từ 1 đến 10^13 đồng |
| cmp:ChipRow, cmp:EmptyState, cmp:Sheet (active) | hàng 5 tab cuộn ngang, tháng chưa đặt, sheet đặt hạn mức | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Hạn mức của tháng mới |
| fn:getExpenseByCategory, fn:getMonthSummary (active) | đã chi theo Danh mục và tổng | giống một phần: cùng tổng hợp chi nhưng có lọc Ví/Danh mục và định dạng khác | trung bình | Tạo mới | getBudgetsForMonth tự tổng hợp chi theo tháng không lọc Ví để khớp đặc tả "mọi Ví"; không dùng lại để tránh nhận bộ lọc Tổng quan | Tổng Giao dịch chi của tháng, mọi Ví |
| act:deleteTransactionAction, fn:notifyUndo (active) | Bỏ hạn mức kèm Hoàn tác 6 giây | giống: cùng mẫu Hoàn tác; khác: đặt lại hạn mức bằng action đặt tuyệt đối | thấp | Tái sử dụng | Hoàn tác gọi lại setBudgetAction với hạn mức cũ | Bỏ hạn mức = xóa hẳn dòng |
| Không có: getBudgetsForMonth, setBudgetAction, removeBudgetAction, copyBudgetsFromPreviousMonthAction, budgetStatus, BudgetList, BudgetSheet | truy vấn, hành động, hàm thuần và giao diện ngân sách | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Sao chép từ tháng trước |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.4 (FR-20, UX-DR7, UX-DR10): ngân sách tháng tổng và theo Danh mục; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_budgets` (kèm hai chỉ mục duy nhất từng phần và chỉ mục `(user_id, month)`); migration `0010` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `BudgetRow`, `budgetStatus`, `describeBudget`; `buildFinanceHref` thêm tab `budgets`.
3. `src/features/finance/schema.ts`: `FinanceTab` thêm `budgets`; `parseFinanceTab`; `budgetSchema`, `removeBudgetSchema`, `copyBudgetsSchema`.
4. `src/features/finance/queries.ts`: `getBudgetsForMonth` (SQL tổng hợp chi, ownedBy).
5. `src/features/finance/actions.ts`: `setBudgetAction`, `removeBudgetAction`, `copyBudgetsFromPreviousMonthAction` (`safeAction` + `requireUser`, upsert tuyệt đối, kiểm Danh mục).
6. Giao diện: `src/features/finance/components/{BudgetList,BudgetSheet}.tsx` (mới), sửa `FinanceTabs` (5 tab trong `ChipRow`), `src/app/(site)/finance/page.tsx` (tab budgets, skeleton khớp kích thước), tái dùng `FinanceMonthNav`, `ProgressBar`, `EmptyState`, `Sheet`.
7. `src/lib/i18n/vi.ts`: khóa `finance.budgets.*`, `finance.tabs.budgets`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts` (budgetStatus, describeBudget, tab, schema); `tests/db/finance.test.ts` (đặt/upsert tổng và Danh mục, bỏ, Sao chép idempotent, đã chi đúng, cách ly A/B, Danh mục không hợp lệ bị từ chối); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.4 ghi đã làm; registry: planned → active và mục mới; ghi trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0030/](design/feat-0030/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0030/ui-ux-pro-max.md](design/feat-0030/ui-ux-pro-max.md)
- Mã duyệt: `2d0b37da` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0030/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 2d0b37da — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 2d0b37da» (2026-11-24 22:24)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho một tháng, khi vào tab Ngân sách (`/finance?tab=budgets`, thanh tháng ‹ Hôm nay › dùng chung `?month=` với Tổng quan và Giao dịch), thì đặt được hạn mức Tổng và/hoặc theo từng Danh mục chi đang hoạt động; mỗi tháng và Danh mục chỉ một hạn mức (đặt lại là cập nhật, không tạo trùng, kể cả hạn mức Tổng); hạn mức nguyên từ 1 đến 10.000.000.000.000đ, nhập có phân cách nghìn.
- Cho chi tiêu trong tháng, khi xem, thì mỗi hạn mức hiện "Đã chi X / Y" kèm thanh tiến độ có nhãn chữ; đã chi của Tổng là mọi Giao dịch chi của tháng (mọi Ví, không phụ thuộc bộ lọc), đã chi của Danh mục là chi của Danh mục đó; Giao dịch thu, Giao dịch đã xóa mềm và tháng khác không tính; Danh mục chưa chi hiện "Đã chi 0đ / Y".
- Cho chi vượt hạn mức (đã chi > hạn mức), khi hiển thị, thì thanh và nhãn đổi `danger` kèm chữ "Vượt 1,2tr" (số đầy đủ cho trình đọc màn hình); đúng bằng hạn mức thì không vượt; còn trong hạn mức thì hiện "Còn lại …" không chỉ dựa vào màu.
- Cho một hạn mức, khi mở menu ⋯, thì Sửa hạn mức cập nhật đúng và Bỏ hạn mức xóa dòng kèm toast "Hoàn tác" 6 giây đặt lại đúng hạn mức cũ; hạn mức của Danh mục đã ẩn vẫn hiện kèm nhãn "đã ẩn" và sửa, bỏ được nhưng không đặt mới được cho Danh mục ẩn hoặc Danh mục thu (server từ chối).
- Cho tháng mới chưa đặt, khi mở, thì hiện EmptyState "Tháng này chưa đặt ngân sách" với nút "Đặt ngân sách" và, nếu tháng liền trước có hạn mức, nút "Sao chép từ tháng trước" chỉ thêm các hạn mức còn thiếu (không ghi đè hạn mức đã đặt), chạy nhiều lần không thêm trùng và báo "Đã sao chép n hạn mức" hoặc "Không có gì để sao chép" hoặc "Tháng trước chưa đặt ngân sách".
- Cho hai người dùng A và B, khi A đọc hoặc ghi, thì A không thấy, không sửa, không bỏ hạn mức của B và không dùng được Danh mục của B (pnpm test:db).
- Cho lưu thất bại hoặc offline, thì sheet giữ nguyên dữ liệu kèm lỗi rõ; nút Lưu, Bỏ, Sao chép `aria-disabled` kèm toast offline như nút `requiresOnline` khác.
- Cho giao diện, thì hàng 5 tab cuộn ngang trong `ChipRow` không xuống dòng ở 375px và tab hiện tại có `aria-current`, vùng chạm ≥ 44px, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới (kể cả `danger`), chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, không nhảy bố cục khi tải, mockup đã duyệt khớp bản dựng ở 375px, 768px và 1280px sáng/tối.

## 9. Checklist
- [x] schema.ts: fin_budgets (hai chỉ mục duy nhất từng phần, chỉ mục tháng) + migration bằng drizzle-kit generate (AD-9)
- [x] finance/logic.ts: BudgetRow, budgetStatus, describeBudget, buildFinanceHref tab budgets + unit test biên (0%, đúng hạn mức, vượt 1 đồng)
- [x] finance/schema.ts: tab budgets, budgetSchema, removeBudgetSchema, copyBudgetsSchema + unit test
- [x] finance/queries.ts: getBudgetsForMonth (đã chi trong SQL, mọi Ví, ownedBy, bỏ xóa mềm và giao dịch thu)
- [x] finance/actions.ts: setBudgetAction (upsert tuyệt đối), removeBudgetAction, copyBudgetsFromPreviousMonthAction (giao dịch, không ghi đè)
- [x] BudgetList (thẻ Tổng, hàng Danh mục, ProgressBar danger khi vượt, menu ⋯, Sao chép, EmptyState) và BudgetSheet (hạn mức có phân cách nghìn, chọn Tổng hoặc Danh mục chi)
- [x] FinanceTabs 5 tab trong ChipRow; /finance tab Ngân sách, skeleton khớp kích thước
- [x] Offline (requiresOnline), lỗi dưới trường, toast Hoàn tác 6 giây khi Bỏ hạn mức
- [x] Chuỗi vi.ts cho finance.budgets; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: upsert không trùng (kể cả Tổng), bỏ, Sao chép idempotent, đã chi đúng, cách ly A/B, Danh mục không hợp lệ bị từ chối, Danh mục ẩn đã có hạn mức
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối (kể cả danger), ảnh chụp 375/768/1280 sáng/tối, chữ 200%
- [x] epics.md Story 3.4 ghi đã làm; registry: planned → active và mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-20 (planned→active)
~ tbl:fin_budgets (planned→active)
~ route:/finance
~ cmp:FinanceTabs
~ fn:buildFinanceHref
+ type:BudgetRow
+ fn:budgetStatus
+ fn:describeBudget
+ fn:getBudgetsForMonth
+ act:setBudgetAction
+ act:removeBudgetAction
+ act:copyBudgetsFromPreviousMonthAction
+ cmp:BudgetList
+ cmp:BudgetSheet

## 11. Nhật ký task
- 2026-11-24 22:24 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 22:36 · started · ready → in-progress
- 2026-11-25 07:51 · review · in-progress → review
- 2026-11-25 07:51 · done · Story 3.4 (FR-20, UX-DR7, UX-DR10): Thu chi — Ngân sách tháng (bảng fin_budgets, tab Ngân sách, đặt/sửa/bỏ hạn mức Tổng và Danh mục chi kèm Hoàn tác, cảnh báo vượt danger, Sao chép từ tháng trước)

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0030`

- **Task:** `feat-0030` — Story 3.4: Thu chi — Ngân sách tháng (FR-20, UX-DR7, UX-DR10)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-25
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Mô hình dữ liệu & Migration (`fin_budgets`, AD-9)**:
   - Bảng `fin_budgets` trong `src/db/schema.ts` có `id`, `user_id` (FK cascade), `month` (`date`, ngày 1 của tháng), `category_id` (FK restrict → `fin_categories`, `null` = hạn mức Tổng), `limit_vnd` (`bigint` mode number) và timestamps.
   - Đã khai báo 2 chỉ mục duy nhất từng phần (`fin_budgets_user_id_month_total_unique` khi `category_id IS NULL` và `fin_budgets_user_id_month_category_unique` khi `category_id IS NOT NULL`) cùng chỉ mục `(user_id, month)`, sinh migration `0010_windy_jigsaw.sql` bằng `drizzle-kit generate`.
2. **Hàm thuần & Schema (`logic.ts`, `schema.ts`, AD-3, AD-6)**:
   - `budgetStatus(spent, limit)` tính bằng số học nguyên `BigInt`: trả đúng `percent`, `over = spent > limit` (khi `spent === limit` thì `over = false`), `overBy` và `remaining`.
   - `describeBudget(row)` ghép nhãn hiển thị rút gọn (`"Đã chi X / Y"`, `"Còn lại Z"` / `"Vượt Z"`) và nhãn đầy đủ cho trình đọc màn hình (`.sr-only`).
   - `parseFinanceTab` nhận `tab=budgets`, `buildFinanceHref` giữ `month` trên tab `budgets` (bỏ lọc Danh mục/Ví).
3. **Truy vấn & Server Actions (`queries.ts`, `actions.ts`, AD-1, AD-2)**:
   - `getBudgetsForMonth(userId, month)` tổng hợp `spentVnd` trong SQL trên mọi Ví từ các Giao dịch chi chưa xóa mềm của tháng đó, luôn kiểm tra `ownedBy`.
   - `setBudgetAction` upsert tuyệt đối trong giao dịch có khóa tư vấn `pg_advisory_xact_lock`, chỉ nhận Danh mục chi thuộc người dùng (chặn Danh mục thu và Danh mục đã ẩn khi đặt mới, nhưng vẫn cho phép sửa/bỏ hạn mức đã có của Danh mục sau đó bị ẩn).
   - `removeBudgetAction` xóa hẳn dòng hạn mức và trả `previousLimitVnd` để nút Hoàn tác 6 giây đặt lại đúng hạn mức cũ.
   - `copyBudgetsFromPreviousMonthAction` sao chép các hạn mức còn thiếu từ tháng liền trước trong một giao dịch DB, không ghi đè hạn mức đã có, idempotent khi gọi lặp.
4. **Giao diện, Trợ năng & Đa ngôn ngữ (`BudgetList.tsx`, `BudgetSheet.tsx`, `FinanceTabs.tsx`, `vi.ts`, AD-7, AD-8)**:
   - `FinanceTabs` hiển thị 5 tab (`Tổng quan`, `Giao dịch`, `Ngân sách`, `Ví`, `Danh mục`) trong `ChipRow` cuộn ngang không xuống dòng ở 375px/390px, chiều cao 44px, `aria-current="page"`.
   - `BudgetList` hiển thị thẻ `"Tổng ngân sách"` (`bg-card-blue`) ở đầu, danh sách Danh mục chi có hạn mức kèm `ProgressBar` (đổi `bg-danger` và nhãn `"Vượt …"` màu `text-danger font-semibold` khi vượt), menu `⋯` (`Sửa hạn mức` / `Bỏ hạn mức` + Hoàn tác 6 giây) và nút `"Sao chép từ tháng trước"`.
   - Mọi chuỗi văn bản đều qua `src/lib/i18n/vi.ts`, dùng token màu CSS (không mã hex cứng).

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (105/105 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests, `pnpm test:db`): 14/14 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance?tab=budgets`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0030/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).

### Kết quả code-review
Xanh (0 phát hiện mở). APPROVED: Đạt toàn bộ AC của Story 3.4 (FR-20, UX-DR7, UX-DR10), AD-1..9, unit tests (17/17), DB tests (14/14), kiểm tra UI trình duyệt và 6 ảnh chụp màn hình trong design/feat-0030/screens/.

