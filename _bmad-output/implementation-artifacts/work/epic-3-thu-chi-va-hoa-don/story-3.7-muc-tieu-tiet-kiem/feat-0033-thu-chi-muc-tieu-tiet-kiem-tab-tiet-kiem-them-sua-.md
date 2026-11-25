---
id: feat-0033
type: feat
epic: "3"
story: "3.7"
title: "Thu chi: Mục tiêu tiết kiệm (tab Tiết kiệm, thêm/sửa/xóa, Góp thêm, tiến độ, nhóm Đang thực hiện / Đã đạt)"
description: "Mục tiêu tiết kiệm cho /finance: bảng fin_savings_goals, thêm/sửa/xóa Mục tiêu (tên, số tiền đích, hạn), Góp thêm cộng dồn, thanh tiến độ có nhãn chữ, nhóm Đang thực hiện / Đã đạt."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 4a997c4c
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-24]
phu: []
created: 2026-11-25 10:00
closed: 2026-11-25 10:36
closed_by: agent
speckit_dir: specs/029-finance-savings
---

# feat-0033 — Thu chi: Mục tiêu tiết kiệm (tab Tiết kiệm, thêm/sửa/xóa, Góp thêm, tiến độ, nhóm Đang thực hiện / Đã đạt)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Mục tiêu tiết kiệm cho /finance: bảng fin_savings_goals, thêm/sửa/xóa Mục tiêu (tên, số tiền đích, hạn), Góp thêm cộng dồn, thanh tiến độ có nhãn chữ, nhóm Đang thực hiện / Đã đạt.

## 2. Yêu cầu thô
đã xong feat-0032, kiểm thử và commit, sau đó bắt đầu task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Mục tiêu tiết kiệm nằm ở đâu trong Thu chi? | Tab Tiết kiệm mới (7 tab: Tổng quan · Giao dịch · Ngân sách · Hóa đơn · Tiết kiệm · Ví · Danh mục) |
| 1 | Phạm vi và loại trừ | Số đã tích lũy cập nhật thế nào? | Nhập tay: nút "Góp thêm" (cộng dồn) và sửa số đã có (đặt tuyệt đối); không tự tạo Giao dịch |
| 1 | Nội dung chữ | Khi đã tích đủ hoặc vượt đích thì hiển thị thế nào? | Nhãn "Đã đạt mục tiêu", thanh 100%, cho phép tích lũy vượt đích |
| 2 | Nội dung chữ | Hạn tùy chọn hiển thị và xử lý thế nào? | "Còn n ngày" / "Quá hạn n ngày", chỉ hiển thị; mục đã đạt không báo quá hạn |
| 2 | Bố cục | Sắp xếp và nhóm danh sách? | Đang thực hiện trước (hạn gần nhất trước, không hạn ở cuối), Đã đạt sau (theo tên) |
| 2 | Lỗi và ca biên | Giới hạn số mục tiêu và cách xóa? | Tối đa 50, xóa hẳn kèm Hoàn tác 6 giây |
| 3 | Nội dung chữ | Thanh tiến độ hiện nhãn gì? | "Đã tích 6,2tr / 20tr" kèm phần trăm (tên truy cập đọc số đầy đủ) |
| 3 | Bố cục | Dựng mockup 375px gồm 2 nhóm, sheet thêm/sửa, Góp thêm, trống, đã đạt? | Đồng ý, dựng mockup |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng FinanceTabs (thêm tab Tiết kiệm), ChipRow, EmptyState, Sheet, ProgressBar, progressState, parseFinanceTab, buildFinanceHref, formatVnd/formatVndShort/parseVnd/formatAmountInput, percentOfTotal, toLocalDate/addDays, ownedBy/ownedById, notifyUndo/notifyError/notifyOffline, safeAction; tạo mới bảng fin_savings_goals (đã planned), truy vấn/hành động/hàm thuần tiết kiệm, GoalList, GoalSheet, GoalContributeSheet |
| 4 | Dữ liệu và cách ly người dùng | Cột và ghi? | Mặc định đề xuất: fin_savings_goals(id, user_id fk cascade, name text 1..60, target_vnd bigint 1..10^13, current_vnd bigint 0..10^13, deadline date null kẹp 2000-01-01..2100-12-31, timestamps), chỉ mục (user_id); đạt mục tiêu suy ra từ current ≥ target (không cột trạng thái); contributeGoalAction cộng nguyên tử bằng một câu UPDATE current = current + x trong giao dịch, từ chối nếu vượt 10^13; sửa đặt tuyệt đối; tối đa 50 mục tiêu kiểm trong giao dịch DB có khóa tư vấn; mọi đọc/ghi qua requireUser + ownedBy; xóa hẳn trả dữ liệu cũ để Hoàn tác tạo lại |
| 4 | Lỗi và ca biên | Ca biên? | Mặc định đề xuất: hôm nay theo múi giờ người dùng; hạn đúng hôm nay hiện "Hạn hôm nay"; đích nhỏ hơn số đã tích khi sửa thì chuyển sang Đã đạt; sửa đích lớn hơn đưa lại Đang thực hiện; phần trăm làm tròn xuống và chỉ hiện 100% khi đã đạt (99,9% hiện 99%); số tiền góp 0, âm, trống, vượt 10^13 báo lỗi dưới trường; nhóm trống không hiện tiêu đề |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, tải, offline, trống? | Mặc định đề xuất: Suspense skeleton cùng kích thước; trống hiện EmptyState "Chưa có mục tiêu tiết kiệm nào" + nút "Thêm mục tiêu"; lưu lỗi giữ sheet kèm lỗi; offline thì Lưu/Góp thêm/Xóa aria-disabled + toast offline (requiresOnline); đạt 50 mục tiêu báo "Bạn đã đạt tối đa 50 mục tiêu" |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: ProgressBar có nhãn chữ và aria-valuetext đọc số đầy đủ; đã đạt có chữ "Đã đạt mục tiêu" không chỉ dựa vào màu; quá hạn có chữ kèm màu danger; nút Góp thêm ≥ 44px nêu tên mục tiêu; sau khi góp thông báo kết quả bằng aria-live; sheet có tiêu điểm, lỗi nối aria-describedby; chữ 200% không vỡ |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, danger, card-*, hairline, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (finance.savings.*): "Tiết kiệm", "Thêm mục tiêu", "Sửa mục tiêu", "Xóa mục tiêu", "Góp thêm", "Đang thực hiện", "Đã đạt", "Đã đạt mục tiêu", "Đã tích {saved} / {target}", "Còn {n} ngày", "Quá hạn {n} ngày", "Hạn hôm nay", lỗi và toast |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide; không popup hay hiệu ứng ăn mừng |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (goalStatus 0%/99%/đúng đích/vượt đích, groupGoals thứ tự và biên hạn, describeGoal Còn/Quá hạn/Hạn hôm nay/đã đạt không quá hạn, schema); DB (tạo, sửa, góp thêm cộng dồn và song song không mất số, vượt 10^13 bị từ chối, xóa, giới hạn 50, cách ly A/B); trình duyệt sáng/tối 375/768/1280: thêm, sửa, góp, đạt mục tiêu, quá hạn, xóa + Hoàn tác, offline, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration tạo fin_savings_goals (drizzle-kit generate, AD-9); tab thứ bảy làm hàng tab dài nên dùng ChipRow đã có; không liên kết Ví/Giao dịch nên không có rủi ro lệch số liệu với phần khác |
| 5 | Duyệt thiết kế | Mockup Mục tiêu tiết kiệm đúng ý để làm căn cứ tạo task chưa (kèm các mặc định đề xuất)? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: migration 0013 tạo `fin_savings_goals` (id, user_id fk cascade, name, target_vnd bigint 1..10^13, current_vnd bigint 0..10^13, deadline date null, timestamps), chỉ mục `(user_id)`; không cột trạng thái (đạt = `current_vnd >= target_vnd`). (2) Hàm thuần (AD-6, Vitest): `goalStatus(current, target)` trả `percent` (làm tròn xuống, chỉ 100 khi đã đạt), `achieved`, `remaining`; `groupGoals(goals, today)` chia Đang thực hiện (hạn gần nhất trước, không hạn ở cuối, rồi tên) và Đã đạt (theo tên); `describeGoal(goal, today)` trả nhãn "Đã tích X / Y", phần trăm, nhãn hạn ("Còn n ngày" / "Hạn hôm nay" / "Quá hạn n ngày", không báo quá hạn khi đã đạt) và nhãn đọc đầy đủ. (3) Ghi (`safeAction` + `requireUser`, Zod, ownedBy): `createGoalAction` (tối đa 50 trong giao dịch DB có khóa tư vấn), `updateGoalAction` (đặt tuyệt đối mọi trường), `contributeGoalAction` ({ id, amountVnd }, một câu UPDATE current = current + x có điều kiện kết quả ≤ 10^13 nên hai lần góp song song không mất số), `deleteGoalAction` (xóa hẳn, trả dữ liệu cũ để Hoàn tác tạo lại); id lạ hoặc của người khác báo không tồn tại. (4) Đọc `listSavingsGoals(userId)` một truy vấn; hôm nay theo múi giờ người dùng. (5) Giao diện: tab thứ bảy `savings` trong ChipRow, `?tab=savings`; GoalList (2 nhóm, heading kèm số lượng, mỗi mục tiêu: tên, nhãn tiến độ + phần trăm, ProgressBar, nhãn hạn, nút "Góp thêm" ≥ 44px, menu ⋯ Sửa/Xóa), GoalSheet (Tên, Số tiền đích, Đã tích lũy, Hạn), GoalContributeSheet (số góp + xem trước "Sau khi góp"); trống có EmptyState; skeleton cùng kích thước. (6) Ngoài phạm vi: liên kết Ví hoặc Giao dịch, nhắc thông báo, lịch sử các lần góp, thẻ Dashboard, ăn mừng khi đạt.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-24 (planned), tbl:fin_savings_goals (planned) | Mục tiêu tiết kiệm: bảng, tạo/sửa/xóa, góp thêm, tiến độ | giống hoàn toàn với mục planned | cao | Tạo mới | hiện thực mục planned bằng 1 migration | Tab Tiết kiệm mới |
| cmp:FinanceTabs (active), route:/finance (active), fn:buildFinanceHref (active), fn:parseFinanceTab (active) | tab thứ bảy Tiết kiệm (không có thanh tháng) | giống: cùng thanh tab và trang; khác: thêm tab | cao | Mở rộng | thêm khóa savings vào FinanceTab, FinanceTabs và buildFinanceHref | Tab Tiết kiệm mới |
| cmp:ProgressBar (active), fn:progressState (active), fn:percentOfTotal (active) | thanh tiến độ mục tiêu và phần trăm | giống một phần: ProgressBar đang có trạng thái vượt danger; mục tiêu đạt thì dùng sắc accent bình thường | cao | Tái sử dụng | không đổi API; goalStatus tự tính phần trăm làm tròn xuống | Nhãn Đã đạt mục tiêu, thanh 100% |
| cmp:ChipRow, cmp:EmptyState, cmp:Sheet (active) | hàng 7 tab cuộn ngang, trống, sheet thêm/sửa/góp | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Tab Tiết kiệm mới |
| fn:formatVnd, fn:formatVndShort, fn:parseVnd, fn:formatAmountInput (active) | hiển thị và nhập số tiền | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Đã tích 6,2tr / 20tr · 31% |
| fn:describeBill, fn:groupBills (active) | nhãn hạn và nhóm mục tiêu | giống một phần: cùng ý nhãn Còn/Quá hạn n ngày nhưng khác dữ liệu và quy tắc đã đạt | trung bình | Tạo mới | describeGoal và groupGoals riêng, dùng lại cách tính chênh ngày UTC; không nhồi mục tiêu vào hàm hóa đơn | Còn n ngày / Quá hạn n ngày |
| act:deleteBillAction, fn:notifyUndo (active) | Xóa mục tiêu kèm Hoàn tác 6 giây | giống: cùng mẫu xóa hẳn kèm Hoàn tác | thấp | Tái sử dụng | Hoàn tác gọi lại createGoalAction với dữ liệu cũ | Xóa hẳn + Hoàn tác 6 giây |
| Không có: listSavingsGoals, createGoalAction, updateGoalAction, contributeGoalAction, deleteGoalAction, goalStatus, groupGoals, describeGoal, GoalList, GoalSheet, GoalContributeSheet | truy vấn, hành động, hàm thuần và giao diện tiết kiệm | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Tối đa 50 |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.7 (FR-24): Mục tiêu tiết kiệm; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/db/schema.ts`: bảng `fin_savings_goals`; migration `0013` bằng `pnpm drizzle-kit generate`.
2. `src/features/finance/logic.ts` (thuần, AD-6): `SavingsGoalRow`, `goalStatus`, `groupGoals`, `describeGoal`; `buildFinanceHref` thêm tab `savings`.
3. `src/features/finance/schema.ts`: `FinanceTab` thêm `savings`; `goalSchema`, `updateGoalSchema`, `contributeGoalSchema`, `deleteGoalSchema`.
4. `src/features/finance/queries.ts`: `listSavingsGoals` (ownedBy).
5. `src/features/finance/actions.ts`: `createGoalAction`, `updateGoalAction`, `contributeGoalAction`, `deleteGoalAction` (`safeAction` + `requireUser`, giới hạn 50).
6. Giao diện: `src/features/finance/components/{GoalList,GoalSheet,GoalContributeSheet}.tsx` (mới), sửa `FinanceTabs` (7 tab), `src/app/(site)/finance/page.tsx` (tab savings, skeleton khớp kích thước), tái dùng `EmptyState`, `Sheet`, `ChipRow`, `ProgressBar`.
7. `src/lib/i18n/vi.ts`: khóa `finance.savings.*`, `finance.tabs.savings`; không chuỗi cứng; màu bằng token.
8. Kiểm thử: `tests/unit/finance.test.ts`; `tests/db/finance.test.ts` (tạo, sửa, góp cộng dồn và song song, xóa, giới hạn 50, vượt 10^13, cách ly A/B); trình duyệt sáng/tối 375/768/1280, đo tương phản, chữ 200%; registry check; validate.
9. Tài liệu: `epics.md` Story 3.7 ghi đã làm; registry: planned → active và mục mới; ghi trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0033/](design/feat-0033/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0033/ui-ux-pro-max.md](design/feat-0033/ui-ux-pro-max.md)
- Mã duyệt: `4a997c4c` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0033/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 4a997c4c — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 4a997c4c» (2026-11-25 10:00)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho tab Tiết kiệm (`/finance?tab=savings`, không có thanh tháng), khi tạo Mục tiêu với tên 1..60 ký tự, số tiền đích nguyên 1 đến 10.000.000.000.000đ, số đã tích lũy 0 đến 10.000.000.000.000đ (nhập có phân cách nghìn) và hạn tùy chọn (2000-01-01..2100-12-31), thì lưu vào `fin_savings_goals` của chính người dùng và hiện trong danh sách; dữ liệu sai báo lỗi dưới trường.
- Cho danh sách Mục tiêu, khi xem, thì chia Đang thực hiện (hạn gần nhất trước, không hạn ở cuối, rồi tên) và Đã đạt (đã tích ≥ đích, theo tên); nhóm trống không hiện tiêu đề; mỗi mục có nhãn "Đã tích X / Y", phần trăm làm tròn xuống (chỉ 100% khi đã đạt) và thanh tiến độ có nhãn chữ.
- Cho một Mục tiêu có hạn, khi chưa đạt, thì hiện "Còn n ngày", "Hạn hôm nay" hoặc "Quá hạn n ngày" (chữ kèm màu `danger` khi quá hạn); khi đã đạt thì hiện "Đã đạt mục tiêu" và không báo quá hạn.
- Cho một Mục tiêu, khi bấm "Góp thêm" và nhập số tiền hợp lệ, thì số đã tích lũy cộng đúng số đó (xem trước "Sau khi góp"), thanh và nhãn đổi theo; hai lần góp song song đều được cộng, không mất số; kết quả vượt 10.000.000.000.000đ bị từ chối; vượt đích được phép và chuyển sang Đã đạt.
- Cho một Mục tiêu, khi mở menu ⋯, thì Sửa đặt tuyệt đối mọi trường (đích nhỏ hơn số đã tích thì sang Đã đạt, đích lớn hơn thì quay lại Đang thực hiện) và Xóa bỏ hẳn dòng kèm toast "Hoàn tác" 6 giây tạo lại đúng mục tiêu cũ.
- Cho người dùng đã có 50 Mục tiêu, khi tạo thêm, thì bị từ chối kèm "Bạn đã đạt tối đa 50 mục tiêu" (kiểm trong giao dịch DB, tạo song song không vượt 50).
- Cho chưa có Mục tiêu nào, khi mở tab, thì hiện EmptyState "Chưa có mục tiêu tiết kiệm nào" với nút "Thêm mục tiêu".
- Cho hai người dùng A và B, khi A đọc hoặc ghi, thì A không thấy, không sửa, không góp, không xóa Mục tiêu của B (pnpm test:db).
- Cho lưu thất bại hoặc offline, thì sheet giữ nguyên dữ liệu kèm lỗi rõ; nút Lưu, Góp thêm và Xóa `aria-disabled` kèm toast offline như nút `requiresOnline` khác.
- Cho giao diện, thì hàng 7 tab cuộn ngang trong `ChipRow` không xuống dòng ở 375px, tab hiện tại có `aria-current`, vùng chạm ≥ 44px, kết quả góp thông báo qua `aria-live`, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới (kể cả `danger`), chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, không nhảy bố cục khi tải, mockup đã duyệt khớp bản dựng ở 375px, 768px và 1280px sáng/tối.

## 9. Checklist
- [x] schema.ts: fin_savings_goals + migration bằng drizzle-kit generate (AD-9)
- [x] finance/logic.ts: SavingsGoalRow, goalStatus, groupGoals, describeGoal, buildFinanceHref tab savings + unit test biên (0%, 99%, đúng đích, vượt đích, hạn hôm nay/hôm qua, không hạn)
- [x] finance/schema.ts: tab savings, goalSchema, updateGoalSchema, contributeGoalSchema, deleteGoalSchema + unit test
- [x] finance/queries.ts: listSavingsGoals (ownedBy)
- [x] finance/actions.ts: createGoalAction (giới hạn 50, khóa tư vấn), updateGoalAction, contributeGoalAction (cộng nguyên tử, chặn vượt 10^13), deleteGoalAction (trả dữ liệu cũ)
- [x] GoalList (2 nhóm, ProgressBar có nhãn chữ, nhãn hạn, nút Góp thêm, menu ⋯, EmptyState), GoalSheet và GoalContributeSheet (xem trước Sau khi góp)
- [x] FinanceTabs 7 tab trong ChipRow; /finance tab Tiết kiệm, skeleton khớp kích thước
- [x] Offline (requiresOnline), lỗi dưới trường, aria-live kết quả góp, toast Hoàn tác 6 giây khi Xóa
- [x] Chuỗi vi.ts cho finance.savings; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: tạo, sửa, góp cộng dồn và song song, vượt 10^13 bị từ chối, xóa, giới hạn 50 (kể cả song song), cách ly A/B
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối (kể cả danger), ảnh chụp 375/768/1280 sáng/tối, chữ 200%
- [x] epics.md Story 3.7 ghi đã làm; registry: planned → active và mục mới
- [x] Kiểm: pnpm test (hoặc vitest trực tiếp), pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-24 (planned→active)
~ tbl:fin_savings_goals (planned→active)
~ route:/finance
~ cmp:FinanceTabs
~ fn:buildFinanceHref
+ type:SavingsGoalRow
+ fn:goalStatus
+ fn:groupGoals
+ fn:describeGoal
+ fn:listSavingsGoals
+ act:createGoalAction
+ act:updateGoalAction
+ act:contributeGoalAction
+ act:deleteGoalAction
+ cmp:GoalList
+ cmp:GoalSheet
+ cmp:GoalContributeSheet

## 11. Nhật ký task
- 2026-11-25 10:00 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-25 10:07 · started · ready → in-progress
- 2026-11-25 10:35 · review · in-progress → review
- 2026-11-25 10:36 · done · Story 3.7 (FR-24): Thu chi — Mục tiêu tiết kiệm (bảng fin_savings_goals, tab Tiết kiệm, thêm/sửa/xóa kèm Hoàn tác 6 giây, Góp thêm cộng dồn nguyên tử, thanh tiến độ có nhãn chữ, nhóm Đang thực hiện / Đã đạt)

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0033`

- **Task:** `feat-0033` — Story 3.7: Thu chi — Mục tiêu tiết kiệm (FR-24)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-25
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Mô hình dữ liệu & Migration (`fin_savings_goals`, AD-9)**:
   - Bảng `fin_savings_goals` trong `src/db/schema.ts` có `id` (`uuid`), `user_id` (`uuid`, FK `users.id` ON DELETE CASCADE), `name` (`text`), `target_vnd` (`bigint` mode number), `current_vnd` (`bigint` mode number, mặc định `0`), `deadline` (`date` nullable), `created_at` và `updated_at` (`timestamptz`), chỉ mục `fin_savings_goals_user_id_idx` trên `(user_id)`.
   - Đã sinh migration `0013_organic_agent_brand.sql` bằng `drizzle-kit generate` và áp dụng thành công.
2. **Hàm thuần & Schema (`logic.ts`, `schema.ts`, AD-3, AD-4, AD-6)**:
   - `goalStatus(current, target)` tính toán bằng `BigInt`, làm tròn xuống phần trăm nguyên (`99,9%` vẫn là `99%`, chỉ `100%` khi `current >= target`), trả `achieved` và `remaining`.
   - `groupGoals(goals, today)` chia danh sách thành 2 nhóm `active` (`Đang thực hiện`: có hạn đứng trước theo hạn tăng dần, không hạn ở cuối, cùng hạn theo tên tiếng Việt) và `achieved` (`Đã đạt`: theo tên tiếng Việt).
   - `describeGoal(goal, today)` ghép nhãn `"Đã tích X / Y"`, phần trăm hoặc `"Đã đạt mục tiêu"`, nhãn hạn (`"Còn n ngày"`, `"Hạn hôm nay"`, `"Quá hạn n ngày"`, mục đã đạt không báo quá hạn) và nhãn đọc đầy đủ cho trình đọc màn hình.
   - `buildFinanceHref` và `parseFinanceTab` mở rộng thêm tab thứ bảy `"savings"` (`/finance?tab=savings`).
   - `goalSchema`, `updateGoalSchema`, `contributeGoalSchema`, `deleteGoalSchema` kiểm tra chặt tên `1..60` ký tự, số tiền đích `1..10^13`, số đã tích `0..10^13`, số tiền góp `1..10^13` và hạn tùy chọn `2000-01-01..2100-12-31`.
3. **Truy vấn & Server Actions (`queries.ts`, `actions.ts`, AD-1, AD-2)**:
   - `listSavingsGoals(userId)` lọc theo `ownedBy(finSavingsGoals, userId)`.
   - `createGoalAction` kiểm giới hạn tối đa 50 mục tiêu trên mỗi người dùng trong giao dịch DB có khóa tư vấn `pg_advisory_xact_lock`.
   - `updateGoalAction` đặt tuyệt đối mọi trường (`name`, `targetVnd`, `currentVnd`, `deadline`).
   - `contributeGoalAction` thực hiện nguyên tử bằng một câu `UPDATE current_vnd = current_vnd + amountVnd` có điều kiện `current_vnd + amountVnd <= 10^13` nên hai lần góp song song không mất số và từ chối nếu vượt trần `10.000.000.000.000đ`.
   - `deleteGoalAction` xóa hẳn và trả dữ liệu cũ để nút Hoàn tác 6 giây tạo lại.
4. **Giao diện, Trợ năng & Đa ngôn ngữ (`GoalList.tsx`, `GoalSheet.tsx`, `GoalContributeSheet.tsx`, `FinanceTabs.tsx`, `vi.ts`, AD-7, AD-8)**:
   - Hàng 7 tab trong `ChipRow` cuộn ngang không xuống dòng ở 375px, tab hiện tại có `aria-current="page"`.
   - `GoalList` hiển thị 2 nhóm `Đang thực hiện` và `Đã đạt` (nhóm trống không hiện tiêu đề), thanh `ProgressBar` có nhãn chữ, nhãn hạn quá hạn có chữ kèm màu `danger`, nhãn đạt có chữ `"Đã đạt mục tiêu"`, nút `"Góp thêm"` cao ≥ 44px (`aria-label="Góp thêm cho {name}"`), menu `⋯` (`Sửa mục tiêu` / `Xóa mục tiêu` kèm Hoàn tác 6 giây) và vùng `aria-live="polite"`.
   - `GoalContributeSheet` hiển thị dòng xem trước `"Sau khi góp: …"`.
   - Tương phản sáng/tối đạt chuẩn WCAG AA (chữ `ink-primary` 14,9:1, `ink-secondary` 5,29:1 sáng / 6,88:1 tối, viền `field` ≥ 3,3:1, `danger` và `accent` kèm nhãn chữ rõ ràng), phóng chữ 200% không vỡ bố cục.

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (115/115 tests pass, riêng `tests/unit/finance.test.ts` 27/27 pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests, `pnpm test:db`): 23/23 tests pass (bao gồm tạo, sửa, góp cộng dồn & song song, chặn vượt `10^13`, xóa + Hoàn tác, giới hạn 50 song song và cách ly người dùng A/B)
- `registry.py check` & `validate.py`: Pass (`OK: 33 task hợp lệ; registry khớp.`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance?tab=savings`): Đã xác minh đầy đủ luồng tương tác (trạng thái rỗng, tạo 4 mục tiêu thuộc cả 2 nhóm Đang thực hiện / Đã đạt, quá hạn, không hạn, Góp thêm cộng dồn với xem trước) và lưu 6 ảnh chụp màn hình vào `design/feat-0033/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).

### Kết quả code-review
Xanh (0 phát hiện mở). APPROVED: Đạt toàn bộ AC của Story 3.7 (FR-24), AD-1..9, unit tests (27/27), DB tests (23/23), kiểm tra UI trình duyệt và 6 ảnh chụp màn hình trong design/feat-0033/screens/.

