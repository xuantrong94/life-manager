---
id: feat-0029
type: feat
epic: "3"
story: "3.3"
title: "Thu chi: Tổng quan tháng và lọc Giao dịch (tab Tổng quan, thanh tháng, lọc Danh mục và Ví, chi theo Danh mục)"
description: "Tab Tổng quan mặc định cho /finance: tổng thu, tổng chi, còn lại theo tháng, chi theo Danh mục; lọc Giao dịch theo tháng, Danh mục, Ví qua URL."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: cb8c4043
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-21]
phu: []
created: 2026-11-24 21:48
closed: 2026-11-24 22:14
closed_by: agent
speckit_dir: specs/025-finance-overview
---

# feat-0029 — Thu chi: Tổng quan tháng và lọc Giao dịch (tab Tổng quan, thanh tháng, lọc Danh mục và Ví, chi theo Danh mục)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Tab Tổng quan mặc định cho /finance: tổng thu, tổng chi, còn lại theo tháng, chi theo Danh mục; lọc Giao dịch theo tháng, Danh mục, Ví qua URL.

## 2. Yêu cầu thô
task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Tổng quan tháng đặt ở đâu, tab mặc định của /finance? | Tab Tổng quan làm mặc định, tab Giao dịch có lọc; thứ tự Tổng quan · Giao dịch · Ví · Danh mục |
| 1 | Dữ liệu và cách ly người dùng | Điều hướng tháng và bộ lọc lưu ở đâu? | Trong URL: ?month=yyyy-MM&category=&wallet=; ‹ Hôm nay › đổi tháng |
| 1 | Phạm vi và loại trừ | Tab Giao dịch sau khi có lọc hiển thị bao nhiêu dòng? | Toàn bộ tháng đang lọc, tối đa 500 dòng, không phân trang |
| 2 | Phạm vi và loại trừ | Tổng quan hiển thị gì ngoài 3 số? | Thêm chi tiết chi theo Danh mục (thanh tỉ lệ) |
| 2 | Dữ liệu và cách ly người dùng | Bộ lọc có áp dụng cho 3 số tổng quan không? | Có: Tổng quan và Giao dịch cùng một bộ lọc |
| 2 | Lỗi và ca biên | Bộ lọc có gồm mục đã ẩn không? | Có, kèm nhãn "đã ẩn" vì Giao dịch cũ vẫn thuộc mục ẩn |
| 3 | Nội dung chữ | Hiển thị tiền và Còn lại khi âm? | formatVnd đầy đủ, rút gọn khi thẻ hẹp; âm có dấu trừ và nhãn |
| 3 | Trạng thái lỗi, rỗng, tải | Tháng không có giao dịch? | 3 số 0đ + EmptyState mời thêm giao dịch |
| 3 | Dữ liệu và cách ly người dùng | Ranh giới tháng và múi giờ? | Theo cột ngày giao dịch (date), tháng dương lịch; "Hôm nay" theo múi giờ người dùng (AD-4); được chọn mặc định không cần hỏi thêm |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng formatVnd/formatVndShort, startOfMonth/addMonths/formatMonthYear/toLocalDate, ProgressBar, EmptyState, Sheet/TransactionSheet, TransactionList/TransactionRowMenu, FinanceTabs, listActiveWallets/listActiveCategories, ownedBy, mẫu thanh ‹ Hôm nay › của CalendarToolbar; tạo mới truy vấn tổng hợp tháng, hàm thuần tháng/phần trăm, FinanceMonthNav, FinanceFilters, FinanceOverview; fn:getSummary@finance (thẻ Dashboard, FR-5) giữ planned cho Epic Dashboard |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và tính tổng? | Mặc định đề xuất: không đổi schema, không migration; tổng thu, tổng chi, chi theo Danh mục tính bằng truy vấn tổng hợp SQL (SUM, GROUP BY) trên giao dịch chưa xóa mềm trong [ngày 1, cuối tháng], mọi truy vấn qua ownedBy và nối Ví/Danh mục của chính người dùng; tham số category và wallet không hợp lệ hoặc không thuộc người dùng thì bị bỏ qua (về không lọc); còn lại = thu − chi; tổng đọc về số nguyên an toàn (cộng chuỗi bigint, kẹp báo lỗi nếu vượt 2^53); phần trăm Danh mục tính bằng số nguyên làm tròn |
| 4 | Lỗi và ca biên | Ca biên? | Mặc định đề xuất: tháng ngoài 2000-01..2100-12 kẹp lại, nút ‹ › vô hiệu ở biên; month hỏng về tháng hiện tại; tháng có hơn 500 giao dịch hiện dòng "Hiển thị 500 giao dịch mới nhất của tháng" nhưng tổng vẫn đủ; chi theo Danh mục không có chi thì ẩn khối; Danh mục đang lọc là thu thì khối chi theo Danh mục hiện rỗng kèm câu giải thích; thu nhập không vào "chi theo Danh mục" |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, rỗng, tải? | Mặc định đề xuất: Suspense skeleton cùng kích thước 3 thẻ và danh sách; tháng trống có EmptyState + nút Thêm giao dịch; đọc lỗi dùng trang lỗi chung có sẵn; lọc xóa bằng nút "Xóa lọc" |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: ‹ › và Hôm nay là liên kết 44px có aria-label ("Tháng trước"…) và vô hiệu aria-disabled ở biên; hai ô chọn lọc là select có nhãn nhìn thấy; thẻ tổng có tên đầy đủ cho trình đọc màn hình (đọc số đầy đủ, không đọc bản rút gọn); thanh tỉ lệ ProgressBar có nhãn chữ; Còn lại âm có nhãn chữ "Vượt thu" không chỉ dựa vào màu; tab hiện tại aria-current |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, danger, card-*, hairline, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (finance.overview.*, finance.filters.*): "Tổng quan", "Tổng thu", "Tổng chi", "Còn lại", "Vượt thu", "Chi theo danh mục", "Tất cả danh mục", "Tất cả ví", "Xóa lọc", "Tháng trước", "Tháng sau", "Hôm nay", "Tháng này chưa có giao dịch", "Hiển thị 500 giao dịch mới nhất của tháng" |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (đọc ?month/?category/?wallet và kẹp, dịch tháng ở biên, khoảng ngày của tháng nhuận/không nhuận, phần trăm làm tròn và tổng 100%, định dạng nhãn Còn lại âm); DB (tổng thu/chi/còn lại đúng, biên ngày 1 và cuối tháng, giao dịch xóa mềm không tính, lọc Ví và Danh mục, lọc mục đã ẩn, cách ly A/B, tham số lọc của người khác bị bỏ qua, giới hạn 500 và tổng vẫn đủ, chi theo Danh mục sắp xếp giảm dần); trình duyệt sáng/tối 375/768/1280, đổi tháng, lọc, từ Tổng quan sang Giao dịch đã lọc, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói, không migration; đổi tab mặc định của /finance từ Ví sang Tổng quan (liên kết cũ /finance vẫn hợp lệ, test mặc định phải cập nhật); tổng hợp trong SQL để không tải mọi giao dịch; chỉ mục (user_id, date) đã có phục vụ truy vấn tháng; thanh Chi theo Danh mục có nhiều Danh mục (tối đa 100) nên cần hiển thị gọn; truy vấn dùng cùng bộ lọc ở hai tab nên phải dùng chung một hàm đọc tham số |
| 5 | Duyệt thiết kế | Mockup Tổng quan tháng và lọc Giao dịch đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) Không đổi schema, không migration: dùng `fin_transactions` của feat-0028; chỉ thêm truy vấn tổng hợp. (2) URL là trạng thái duy nhất: `?tab=overview|transactions|wallets|categories` (mặc định `overview`, giá trị lạ về mặc định), `?month=yyyy-MM` (mặc định tháng hiện tại theo `toLocalDate`, kẹp 2000-01..2100-12, giá trị hỏng về mặc định), `?category=<uuid>` và `?wallet=<uuid>` (id hợp lệ nhưng không thuộc người dùng thì bị bỏ qua khi truy vấn; giá trị hỏng về không lọc). Hàm thuần `parseFinanceMonthView(searchParams, today)` trả `{ month, categoryId, walletId }`; liên kết giữa tab Tổng quan và Giao dịch giữ nguyên `month`, `category`, `wallet`; hai tab Ví và Danh mục không mang lọc. (3) Tháng: `monthRange(month)` trả `{ from, to }` (ngày 1 và cuối tháng, đúng tháng nhuận); `shiftFinanceMonth(month, ±1)` trả `null` ở biên 2000-01 / 2100-12 (nút ‹ › vô hiệu, `aria-disabled`); "Hôm nay" bỏ `month` khỏi URL, giữ lọc. (4) Truy vấn (`features/finance/queries.ts`, AD-1, mọi truy vấn `ownedBy`, `deleted_at IS NULL`, `date` trong khoảng, lọc `category_id` và `account_id` nếu có): `getMonthSummary(userId, month, filters)` → `{ incomeVnd, expenseVnd, balanceVnd, count }` bằng một truy vấn `SUM(CASE …)` (số nguyên, `balanceVnd = incomeVnd − expenseVnd`); `getExpenseByCategory(userId, month, filters)` → danh sách `{ categoryId, name, icon, color, archived, totalVnd, percent }` giảm dần theo `totalVnd`, chỉ giao dịch chi; `listTransactionsInMonth(userId, month, filters, limit = 500)` → `{ items, total, truncated }` (cùng nối Ví/Danh mục như `listTransactions`). Tổng bigint đọc bằng chuỗi rồi đổi về số nguyên an toàn (≤ 2^53, vượt thì lỗi rõ). `percentOfTotal(part, total)` (thuần, số nguyên làm tròn, 0 khi total = 0). (5) Giao diện (`/finance`, Server Component, Suspense quanh `searchParams`): `FinanceTabs` thành 4 tab (Tổng quan · Giao dịch · Ví · Danh mục) và giữ truy vấn tháng/lọc khi chuyển giữa Tổng quan và Giao dịch; `FinanceMonthNav` (‹ Hôm nay › + tiêu đề "Tháng 11, 2026", Link 44px theo mẫu `CalendarToolbar`); `FinanceFilters` (client, hai ô chọn có nhãn: Danh mục và Ví, liệt kê mọi mục kể cả đã ẩn kèm "đã ẩn", Danh mục gom nhóm Chi/Thu; đổi giá trị thì điều hướng URL; nút "Xóa lọc" khi đang lọc); `FinanceOverview` (3 thẻ Tổng thu, Tổng chi, Còn lại + khối "Chi theo danh mục" mỗi dòng icon, tên, số tiền, %, `ProgressBar` có nhãn chữ; dòng là liên kết sang tab Giao dịch với `category=` đó); `TransactionList` hiển thị dòng thông báo cắt 500. (6) Số tiền: thẻ dùng `formatVnd` đầy đủ; thẻ hẹp (điện thoại) hiện `formatVndShort` bằng cách hiển thị (`aria-hidden`) còn tên truy cập luôn đọc số đầy đủ (`sr-only`); Còn lại âm hiện `-…đ` kèm nhãn chữ "Vượt thu", dương hiện "Còn lại", không chỉ dựa vào màu. (7) Tháng trống: 3 thẻ `0đ`, khối chi theo Danh mục và tab Giao dịch hiện `EmptyState` "Tháng này chưa có giao dịch" kèm nút "Thêm giao dịch" (mở `TransactionSheet`). (8) Ngoài phạm vi: Ngân sách (Story 3.4), Hóa đơn, Tiết kiệm, biểu đồ theo ngày, so sánh tháng, xuất tệp, tìm kiếm, thẻ Dashboard (FR-5).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-21 (planned) | tổng thu, tổng chi, còn lại của tháng; lọc Giao dịch theo tháng, Danh mục, Ví | giống hoàn toàn với mục planned | cao | Tạo mới | hiện thực mục planned bằng truy vấn tổng hợp và tab Tổng quan | Tab Tổng quan làm mặc định |
| route:/finance (active), cmp:FinanceTabs (active) | tab Tổng quan mặc định, thứ tự 4 tab, giữ tháng và lọc khi chuyển tab | giống: cùng trang và thanh tab; khác: thêm tab và đổi mặc định | cao | Mở rộng | thêm khóa overview vào FinanceTab và thanh tab; page đọc tháng và lọc | Tổng quan · Giao dịch · Ví · Danh mục |
| cmp:TransactionList (active), fn:listTransactions (active) | tab Giao dịch theo tháng và bộ lọc, tối đa 500 dòng | giống: cùng danh sách; khác: phạm vi tháng và lọc thay cho 50 gần nhất | cao | Mở rộng | TransactionList nhận thông báo cắt 500; thêm listTransactionsInMonth cạnh listTransactions | Toàn bộ tháng đang lọc, tối đa 500 dòng |
| fn:formatVnd, fn:formatVndShort (active) | số tiền thẻ tổng và dòng Danh mục | giống hoàn toàn | cao | Tái sử dụng | không đổi API | formatVnd đầy đủ, rút gọn khi thẻ hẹp |
| fn:startOfMonth, fn:addMonths, fn:formatMonthYear, fn:toLocalDate (active) | điều hướng tháng, tiêu đề tháng, tháng hiện tại | giống hoàn toàn | cao | Tái sử dụng | không đổi API | ‹ Hôm nay › đổi tháng |
| cmp:CalendarToolbar (active, src/features/calendar) | thanh ‹ Hôm nay › của Thu chi | giống: cùng kiểu điều hướng kỳ; khác: thuộc module lịch và có chip Tháng/Tuần | trung bình | Tạo mới | FinanceMonthNav riêng theo cùng mẫu để không phụ thuộc chéo giữa module | Trong URL |
| cmp:ProgressBar, cmp:EmptyState, cmp:Sheet, cmp:TransactionSheet, cmp:TransactionRowMenu (active) | thanh tỉ lệ, tháng trống, sửa/xóa Giao dịch | giống hoàn toàn | cao | Tái sử dụng | không đổi API | 3 số 0đ + EmptyState |
| fn:getSummary@finance (planned, FR-5) | thẻ tổng quan trên Dashboard | khác: Dashboard là Epic sau, số liệu khác | thấp | Tạo mới | giữ planned; Story này tạo getMonthSummary riêng cho trang Thu chi, Dashboard có thể gọi lại sau | Tab Tổng quan làm mặc định |
| Không có: getMonthSummary, getExpenseByCategory, listTransactionsInMonth, parseFinanceMonthView, shiftFinanceMonth, FinanceMonthNav, FinanceFilters, FinanceOverview | tổng hợp tháng, đọc tham số tháng/lọc, thanh tháng, ô lọc, khối tổng quan | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Cùng một bộ lọc |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.3 (FR-21, UX-DR6): tổng quan tháng và lọc Giao dịch; không migration, không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/features/finance/schema.ts`: `FinanceTab` thêm `overview` (mặc định), `FinanceMonthView`, `parseFinanceMonthView(searchParams, today)` (Zod: `month` yyyy-MM kẹp 2000-01..2100-12; `category`, `wallet` uuid), cập nhật `parseFinanceTab` (mặc định `overview`).
2. `src/features/finance/logic.ts` (thuần, AD-6): `monthRange(month)`, `shiftFinanceMonth(month, dir)`, `percentOfTotal(part, total)`, `MonthSummary`, `CategoryBreakdown`, `buildFinanceHref(tab, view)`.
3. `src/features/finance/queries.ts`: `getMonthSummary`, `getExpenseByCategory`, `listTransactionsInMonth` (SUM/GROUP BY, ownedBy, chưa xóa mềm, lọc Danh mục/Ví, giới hạn 500).
4. Giao diện: `src/features/finance/components/{FinanceMonthNav,FinanceFilters,FinanceOverview}.tsx` (mới), sửa `FinanceTabs` (4 tab giữ truy vấn), `TransactionList` (dòng thông báo cắt 500, EmptyState tháng trống), `src/app/(site)/finance/page.tsx` (tab overview mặc định, tab transactions theo tháng + lọc, skeleton khớp kích thước).
5. `src/lib/i18n/vi.ts`: khóa `finance.overview.*`, `finance.filters.*`, `finance.monthNav.*`, `finance.tabs.overview`; không chuỗi cứng; màu bằng token.
6. Kiểm thử: `tests/unit/finance.test.ts` (đọc URL, kẹp tháng, dịch tháng ở biên, khoảng tháng nhuận, phần trăm); `tests/db/finance.test.ts` (tổng thu/chi/còn lại, biên tháng, xóa mềm, lọc Ví/Danh mục/đã ẩn, cách ly A/B, tham số lọc của người khác, giới hạn 500, thứ tự chi theo Danh mục); cập nhật test mặc định tab; trình duyệt sáng/tối 375/768/1280, đổi tháng, lọc, chuyển tab giữ lọc, đo tương phản, chữ 200%; registry check; validate.
7. Tài liệu: `epics.md` Story 3.3 ghi đã làm; registry: mục mới và `~` các mục mở rộng; ghi trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0029/](design/feat-0029/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0029/ui-ux-pro-max.md](design/feat-0029/ui-ux-pro-max.md)
- Mã duyệt: `cb8c4043` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0029/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt cb8c4043 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt cb8c4043» (2026-11-24 21:48)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho một tháng, khi mở /finance (tab Tổng quan là mặc định), thì hiện thẻ Tổng thu, Tổng chi và Còn lại (= thu − chi) đúng của tháng đó theo ngày giao dịch (tính cả ngày 1 và ngày cuối tháng, không tính Giao dịch đã xóa mềm); thẻ dùng định dạng tiền VND đầy đủ ("17.600.000đ"), rút gọn ("17,6tr") khi thẻ hẹp trên điện thoại nhưng tên truy cập luôn đọc số đầy đủ (pnpm test:db).
- Cho thanh ‹ Hôm nay ›, khi chạm ‹ hoặc ›, thì đổi sang tháng trước hoặc sau và URL đổi `?month=yyyy-MM` (Back hoạt động); "Hôm nay" về tháng hiện tại theo múi giờ người dùng; ‹ › vô hiệu (`aria-disabled`) ở 2000-01 và 2100-12; `month` hỏng hoặc ngoài khoảng được kẹp hoặc về tháng hiện tại, không lỗi trang.
- Cho khối "Chi theo danh mục", khi tháng có chi, thì liệt kê các Danh mục chi giảm dần theo số tiền, mỗi dòng có icon, tên, số tiền, phần trăm trên tổng chi và `ProgressBar` có nhãn chữ; thu nhập không vào khối này; chạm một dòng mở tab Giao dịch đã lọc Danh mục đó.
- Cho bộ lọc Danh mục và Ví (`?category=`, `?wallet=`), khi chọn, thì cả 3 thẻ tổng quan, khối chi theo Danh mục và danh sách Giao dịch cùng đúng tập đã lọc; ô chọn liệt kê mọi Danh mục và Ví kể cả mục đã ẩn kèm "đã ẩn"; có nút "Xóa lọc"; chuyển giữa Tổng quan và Giao dịch giữ tháng và lọc; id không thuộc người dùng bị bỏ qua (không lọc, không lỗi).
- Cho tab Giao dịch, khi mở, thì hiện toàn bộ Giao dịch của tháng đang lọc (sắp theo ngày giảm dần, nhóm theo ngày), tối đa 500 dòng; vượt 500 thì hiện dòng "Hiển thị 500 giao dịch mới nhất của tháng" và các thẻ tổng vẫn tính đủ; sửa và xóa Giao dịch (feat-0028) vẫn hoạt động và số liệu làm mới.
- Cho Còn lại âm, thì hiện số có dấu trừ ("-2.000.000đ") kèm nhãn chữ "Vượt thu", không chỉ dựa vào màu; dương hiện nhãn "Còn lại".
- Cho tháng không có Giao dịch (hoặc lọc ra rỗng), thì 3 thẻ hiện 0đ và khối chi theo Danh mục cùng tab Giao dịch hiện EmptyState "Tháng này chưa có giao dịch" kèm nút "Thêm giao dịch" mở sheet; không hiện "0" gây hiểu lầm ở phần chi tiết.
- Cho hai người dùng A và B, khi A xem, thì tổng, khối chi theo Danh mục và danh sách chỉ gồm Giao dịch của A; truyền `category` hoặc `wallet` của B không lộ gì (pnpm test:db).
- Cho trợ năng và giao diện, thì liên kết và ô chọn cao ≥ 44px và có nhãn nhìn thấy, tab hiện tại có `aria-current`, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, không nhảy bố cục khi tải (skeleton cùng kích thước), mockup đã duyệt khớp bản dựng ở 375px, 768px và 1280px sáng/tối.

## 9. Checklist
- [x] finance/schema.ts: tab overview mặc định, parseFinanceMonthView (month, category, wallet, kẹp 2000-01..2100-12) + unit test
- [x] finance/logic.ts: monthRange, shiftFinanceMonth, percentOfTotal, buildFinanceHref + unit test biên (tháng nhuận, biên khoảng)
- [x] finance/queries.ts: getMonthSummary, getExpenseByCategory, listTransactionsInMonth (SUM/GROUP BY, ownedBy, xóa mềm, lọc, giới hạn 500)
- [x] FinanceMonthNav (‹ Hôm nay ›, vô hiệu ở biên), FinanceFilters (select có nhãn, mục đã ẩn, Xóa lọc), FinanceOverview (3 thẻ, chi theo Danh mục, nhãn Vượt thu)
- [x] FinanceTabs 4 tab giữ tháng/lọc; TransactionList dòng cắt 500 và EmptyState tháng trống; /finance tab Tổng quan mặc định, skeleton khớp kích thước
- [x] Chuỗi vi.ts cho finance.overview/filters/monthNav; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): ownedBy; ghi pnpm test:db vào report
- [x] DB test: tổng thu/chi/còn lại, biên tháng, xóa mềm, lọc Ví/Danh mục/đã ẩn, cách ly A/B, tham số lọc của người khác, giới hạn 500, thứ tự chi theo Danh mục
- [x] Cập nhật test mặc định tab (Ví → Tổng quan) và các test liên quan
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375/768/1280 sáng/tối, đổi tháng, lọc, chữ 200%
- [x] epics.md Story 3.3 ghi đã làm; registry: mục mới và mục mở rộng
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ route:/finance
~ cmp:FinanceTabs
~ cmp:TransactionList
+ type:FinanceMonthView
+ fn:parseFinanceMonthView
+ fn:monthRange
+ fn:shiftFinanceMonth
+ fn:percentOfTotal
+ fn:buildFinanceHref
+ fn:getMonthSummary
+ fn:getExpenseByCategory
+ fn:listTransactionsInMonth
+ cmp:FinanceMonthNav
+ cmp:FinanceFilters
+ cmp:FinanceOverview

## 11. Nhật ký task
- 2026-11-24 21:48 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 21:59 · started · ready → in-progress
- 2026-11-24 22:14 · review · in-progress → review
- 2026-11-24 22:14 · done · Story 3.3 (FR-21, UX-DR6): Thu chi — Tổng quan tháng (3 thẻ Tổng thu/Tổng chi/Còn lại, nhãn Vượt thu, phân rã Chi theo danh mục kèm ProgressBar), điều hướng tháng ‹ Hôm nay › và bộ lọc Danh mục/Ví

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0029`

- **Task:** `feat-0029` — Story 3.3: Thu chi — Tổng quan tháng và lọc Giao dịch (FR-21, UX-DR6)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-24
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Tab Tổng quan mặc định & 4 tab chuyển đổi giữ bộ lọc (`FinanceTabs`, `parseFinanceTab`, `parseFinanceMonthView`)**:
   - `/finance` mặc định mở tab `"Tổng quan"` (`overview`), chuyển đổi mượt giữa 4 tab `Tổng quan` / `Giao dịch` / `Ví` / `Danh mục` (chip cao 44px, `aria-current="page"`).
   - Khi chuyển qua lại giữa `Tổng quan` và `Giao dịch`, các tham số URL `?month=YYYY-MM&category=<uuid>&wallet=<uuid>` được bảo toàn qua `buildFinanceHref`.
2. **3 thẻ Tổng thu / Tổng chi / Còn lại & Phân rã Chi theo danh mục (`FinanceOverview`, UX-DR6, AD-3, AD-7)**:
   - 3 thẻ chỉ số dùng đúng token màu pastel (`bg-card-green`, `bg-card-pink`, `bg-card-blue`) với chữ `text-ink-primary` tương phản cao.
   - Hiển thị rút gọn `formatVndShort` trên màn hình hẹp (`md:hidden`) và đầy đủ `formatVnd` từ `md:` trở lên, kèm `.sr-only` luôn đọc số tiền đầy đủ cho trình đọc màn hình.
   - Khi `balanceVnd < 0`, thẻ Còn lại hiển thị số âm màu `text-danger` kèm nhãn chữ `"Vượt thu"` (`border-danger text-danger`), không chỉ dựa vào màu sắc.
   - Khối `"Chi theo danh mục"` hiển thị từng Danh mục chi có phát sinh trong tháng kèm `ProgressBar` (`role="progressbar"`, nhãn chữ `{formatVnd} · {percent}%`) và liên kết điều hướng trực tiếp sang `/finance?tab=transactions&month=...&category=<id>`.
3. **Điều hướng tháng & Bộ lọc Danh mục / Ví (`FinanceMonthNav`, `FinanceFilters`)**:
   - `FinanceMonthNav` có nút `‹` (`Tháng trước`), nhãn tháng `formatMonthYear` (`aria-live="polite"`), `›` (`Tháng sau`) và `"Hôm nay"` đều cao ≥ 44px; vô hiệu hóa ở biên `2000-01` và `2100-12`.
   - `FinanceFilters` có 2 `<select>` gắn `<label>` rõ ràng cho Danh mục và Ví (hiển thị cả mục đã ẩn với hậu tố `" (đã ẩn)"` để lọc lịch sử) cùng liên kết `"Xóa lọc"` khi có bộ lọc đang bật.
4. **Cách ly dữ liệu người dùng & Truy vấn tổng hợp (`queries.ts`, AD-1)**:
   - `getMonthSummary`, `getExpenseByCategory`, `listTransactionsInMonth` đều kiểm tra `ownedBy` trên `fin_transactions`, `fin_accounts`, `fin_categories`, loại trừ giao dịch xóa mềm (`deleted_at IS NULL`) và tự bỏ qua `categoryId`/`walletId` không thuộc người dùng hiện tại.

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (102/102 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests): 10/10 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`, `OK: 29 task hợp lệ`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0029/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).

### Kết quả code-review
Xanh (0 phát hiện mở). APPROVED: Đạt toàn bộ AC của Story 3.3 (FR-21, UX-DR6), AD-1..9, unit tests (14/14), DB tests (10/10), kiểm tra UI trình duyệt và 6 ảnh chụp màn hình trong design/feat-0029/screens/.

