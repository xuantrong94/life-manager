---
id: feat-0027
type: feat
epic: "3"
story: "3.1"
title: "Thu chi: Ví, Danh mục và định dạng tiền (money.ts, bảng, bộ mặc định, trang quản lý, ẩn/hiện)"
description: "Hiện thực lib/money.ts, bảng fin_accounts và fin_categories, bộ Danh mục và Ví mặc định, trang /finance quản lý Ví và Danh mục (thêm, sửa, ẩn/hiện)."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 2b5b1999
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-19, FR-25]
phu: []
created: 2026-11-24 20:29
closed: 2026-11-24 20:52
closed_by: agent
speckit_dir: specs/023-finance-wallets-categories
---

# feat-0027 — Thu chi: Ví, Danh mục và định dạng tiền (money.ts, bảng, bộ mặc định, trang quản lý, ẩn/hiện)

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Hiện thực lib/money.ts, bảng fin_accounts và fin_categories, bộ Danh mục và Ví mặc định, trang /finance quản lý Ví và Danh mục (thêm, sửa, ẩn/hiện).

## 2. Yêu cầu thô
task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Phạm vi UI của Story 3.1 trên /finance làm đến đâu? | Trang quản lý Ví + Danh mục: xem, thêm, sửa, ẩn/hiện. Chưa có Giao dịch (Story 3.2) nên chưa có tổng quan tháng |
| 1 | Dữ liệu và cách ly người dùng | Bộ Danh mục mặc định tạo khi nào? | Tạo lười khi vào Thu chi lần đầu (một giao dịch DB, idempotent); tài khoản cũ cũng có |
| 1 | Dữ liệu và cách ly người dùng | Ví mặc định cho tài khoản mới? | Một ví "Tiền mặt" |
| 2 | Dữ liệu và cách ly người dùng | Danh mục chi mặc định? | 8 mục chi phổ biến: Ăn uống, Đi lại, Nhà ở, Hóa đơn, Mua sắm, Sức khỏe, Giải trí, Khác |
| 2 | Dữ liệu và cách ly người dùng | Danh mục thu mặc định? | Lương, Thưởng, Thu nhập khác |
| 2 | Phạm vi và loại trừ | Xóa hay chỉ ẩn Danh mục/Ví? | Chỉ ẩn/hiện lại, không có nút Xóa |
| 2 | Phạm vi và loại trừ | Quy tắc sửa? | Đổi tên, icon, màu; không đổi thu/chi của Danh mục |
| 3 | Bố cục | Chọn icon và màu Danh mục thế nào? | Bảng icon và màu token có sẵn, lưu khóa không lưu hex |
| 3 | Bố cục | Bố cục /finance? | Hai tab Ví / Danh mục, thêm và sửa bằng sheet |
| 3 | Phạm vi và loại trừ | Ví có hiện số dư không? | Tên + loại, chưa hiện số dư (số dư cần Giao dịch, để Story 3.2/3.3) |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng Sheet, Chip/ChipRow, EmptyState, DropdownMenu, OnlineProvider, notifyError/notifyOffline, safeAction, ownedBy, idSchema, màu token card-*; tạo mới lib/money.ts (đã planned), bảng fin_accounts, fin_categories (đã planned), module src/features/finance |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và ghi? | Mặc định đề xuất: mọi truy vấn và ghi qua requireUser + ownedBy (AD-1); ẩn bằng archived_at; tên không trùng (không phân biệt hoa thường) trong cùng người dùng và cùng loại (Ví cùng người dùng); tối đa 30 Ví và 100 Danh mục; không cho ẩn Ví đang hoạt động cuối cùng; gieo mặc định bằng khóa tư vấn pg_advisory_xact_lock theo user để hai tab mở cùng lúc không gieo đôi |
| 4 | Lỗi và ca biên | Quy tắc tiền? | Mặc định đề xuất: formatVnd(17600000) = "17.600.000đ", số âm "-45.000đ"; formatVndShort: ≥ 1 tỷ "1,2 tỷ", ≥ 1 triệu "17,6tr" (tối đa 1 chữ số thập phân, bỏ ",0"), ≥ 1 nghìn "45k", dưới đó "950đ"; parseVnd nhận "17.600.000", "17600000", "17,6tr", "45k", "1,2 tỷ", trả null nếu rỗng, âm, có phần lẻ không hậu tố, sai chữ, hoặc vượt 10^13; chỉ dùng số nguyên (BigInt/Math, không tính trôi số thực) |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, rỗng, tải? | Mặc định đề xuất: tab rỗng (đã ẩn hết) có EmptyState + nút thêm; lưu lỗi thì giữ sheet và hiện lỗi dưới trường; tên trùng báo "Tên này đã có"; offline thì nút Lưu/ẩn aria-disabled và toast offline như nút requiresOnline; Suspense skeleton cùng kích thước |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: tab là liên kết có aria-current, hàng có menu ⋯ ≥ 44px với tên nêu rõ, sheet có tiêu điểm, chọn icon/màu bằng nhóm radio có nhãn, màu không là thông tin duy nhất (có tên và icon), ẩn/hiện báo qua toast aria-live |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, card-*, hairline, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (khóa finance.*): tab "Ví", "Danh mục", loại ví "Tiền mặt/Ngân hàng/Khác", nhóm "Chi", "Thu", "Đã ẩn", nút "Ẩn", "Hiện lại", lỗi và toast |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit money.ts (định dạng, rút gọn, đọc, biên, khứ hồi), schema và logic (bảng mặc định, chuẩn hóa tên, trùng tên); DB (gieo mặc định idempotent kể cả gọi song song, thêm/sửa/ẩn, cách ly A/B, tên trùng, giới hạn, ẩn Ví cuối cùng bị từ chối, Danh mục ẩn không vào danh sách chọn nhưng còn hàng); trình duyệt sáng/tối 375/1280, sheet, ẩn/hiện, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration tạo 2 bảng (drizzle-kit generate, AD-9); các bảng fin_* khác vẫn planned cho Story sau; không có số dư và không có xóa nên ít rủi ro mất dữ liệu; gieo lười ghi khi render trang nên phải idempotent |
| 5 | Duyệt thiết kế | Mockup Ví và Danh mục đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.

## 4. Phân tích và gợi ý
Phân tích: (1) DB: migration 0008 tạo `fin_accounts` (id, user_id fk cascade, name, kind `cash|bank|other`, archived_at null, timestamps; chỉ mục user_id) và `fin_categories` (id, user_id, name, kind `income|expense`, icon, color, archived_at null, timestamps; chỉ mục user_id) bằng `drizzle-kit generate` (AD-9); không có số dư, không xóa; các bảng `fin_*` khác để Story sau. (2) Tiền (AD-3): `src/lib/money.ts` thuần, chỉ số nguyên (không số thực): `formatVnd(n)` "17.600.000đ" (âm "-45.000đ", dấu chấm nghìn bằng chuỗi/BigInt, không Intl để tránh khác biệt), `formatVndShort(n)` "1,2 tỷ" / "17,6tr" / "45k" / "950đ" (làm tròn xuống 1 chữ số thập phân bằng số học nguyên, bỏ ",0"), `parseVnd(text)` đọc "17.600.000", "17600000", "17,6tr", "45k", "1,2 tỷ" (viết thường, bỏ khoảng trắng, hậu tố tr/triệu, k/nghìn/ngàn, tỷ/ty), trả `null` khi rỗng, âm, lẻ không hậu tố, sai chữ hoặc > 10^13. (3) Gieo mặc định: `ensureFinanceDefaults(userId)` trong một giao dịch có `pg_advisory_xact_lock(hashtext(userId))`: nếu người dùng chưa có hàng `fin_categories` nào (kể cả đã ẩn) thì chèn 8 chi + 3 thu; nếu chưa có hàng `fin_accounts` nào thì chèn "Tiền mặt" (cash); gọi khi mở /finance, nên idempotent và an toàn khi hai tab mở cùng lúc; người dùng ẩn hết mục thì không bị gieo lại vì hàng ẩn vẫn tính. (4) Hàm thuần (`features/finance/logic.ts`, AD-6): `DEFAULT_CATEGORIES`, `DEFAULT_WALLET`, `CATEGORY_ICONS` (12 khóa icon Lucide), `CATEGORY_COLORS` (6 khóa token), `WALLET_KINDS`, `normalizeFinanceName` (cắt khoảng trắng, gộp khoảng trắng), `isDuplicateName(items, name, exceptId)` (không phân biệt hoa thường và dấu cách), `splitArchived(items)`, `canArchiveWallet(wallets, id)` (không cho ẩn Ví hoạt động cuối cùng). (5) Ghi (Server Actions, `safeAction` + `requireUser` + `ownedBy`/`ownedById`, Zod): `createWalletAction`, `updateWalletAction` (tên, loại), `setWalletArchivedAction`, `createCategoryAction` (tên, loại thu/chi, icon, màu), `updateCategoryAction` (tên, icon, màu; loại bị khóa, bỏ qua nếu gửi), `setCategoryArchivedAction`; tên 1..40 ký tự, không trùng trong cùng người dùng (Ví) hoặc cùng người dùng và cùng loại (Danh mục), kể cả mục đã ẩn; tối đa 30 Ví và 100 Danh mục; ẩn/hiện đặt tuyệt đối (idempotent); làm mới `/finance`. (6) Giao diện: `/finance` (Server Component, Suspense quanh `searchParams`, `?tab=wallets|categories`, mặc định Ví, giá trị lạ về mặc định): `FinanceTabs` (hai liên kết dạng chip, `aria-current`), `WalletList` (hàng: icon theo loại, tên, loại; menu ⋯ Sửa / Ẩn; mục đã ẩn gom dưới "Đã ẩn" có nút Hiện lại; nút "+ Thêm ví"), `CategoryList` (hai nhóm Chi và Thu, hàng có icon trong ô màu token, tên; menu ⋯; "Đã ẩn" gom cuối; nút "+ Thêm danh mục"), `WalletSheet`, `CategorySheet` (tên, loại thu/chi chỉ chọn khi tạo, nhóm radio icon 12 mục, nhóm radio màu 6 mục, Lưu `requiresOnline`, hỏi lại khi bỏ thay đổi). (7) Phản hồi: lỗi dưới trường; tên trùng "Tên này đã có"; ẩn/hiện toast; offline `aria-disabled` + toast. (8) Mục đã ẩn "không hiện ở danh sách chọn": `listActiveCategories`/`listActiveWallets` (truy vấn cho Story 3.2) loại `archived_at IS NOT NULL`, còn `listCategories`/`listWallets` trả cả ẩn cho trang quản lý. (9) Ngoài phạm vi: Giao dịch, số dư, ngân sách, hóa đơn, mục tiêu, xóa hẳn, chuyển tiền giữa ví, sắp xếp thủ công, tổng quan tháng.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-19 (planned), tbl:fin_accounts (planned), tbl:fin_categories (planned) | Ví và Danh mục: bảng, bộ mặc định, thêm/sửa/ẩn | giống hoàn toàn với mục đã khai báo planned; chưa có mã | cao | Tạo mới | hiện thực mục planned bằng 1 migration; các bảng fin_* khác giữ planned | Trang quản lý Ví + Danh mục |
| feat:FR-25 (planned), fn:formatVnd, fn:formatVndShort, fn:parseVnd (planned) | định dạng và đọc tiền VND | giống hoàn toàn với mục planned | cao | Tạo mới | hiện thực đúng chữ ký đã khai ở src/lib/money.ts (AD-3) | 17.600.000đ ↔ 17,6tr |
| route:/finance (active, EmptyState sắp ra mắt) | trang Thu chi có tab Ví và Danh mục | giống: cùng route; khác: nay có nội dung | cao | Mở rộng | thay EmptyState bằng trang thật, giữ route và mục điều hướng | Hai tab Ví / Danh mục |
| cmp:Sheet, cmp:Chip, cmp:ChipRow, cmp:EmptyState, cmp:DropdownMenu, cmp:OnlineProvider, fn:notifyError, fn:notifyOffline, fn:safeAction, fn:ownedBy (active) | sheet, chip, trạng thái rỗng, menu, offline, toast, cách ly | giống hoàn toàn | cao | Tái sử dụng | không đổi API | Thêm/sửa bằng sheet |
| EVENT_COLORS (active, src/features/calendar/schema.ts) | 6 màu token chọn cho Danh mục | giống: cùng 6 khóa màu card-*; khác: thuộc module lịch | trung bình | Tạo mới | module finance có bảng màu riêng cùng 6 khóa để không phụ thuộc chéo giữa module (AD-5 về ranh giới feature) | Bảng icon và màu token có sẵn |
| Không có: module src/features/finance, CATEGORY_ICONS, DEFAULT_CATEGORIES, ensureFinanceDefaults | gieo mặc định, icon, hàm thuần tên và trùng | không có mục tương đương | cao | Tạo mới | đăng ký mục mới | Tạo lười khi vào Thu chi lần đầu |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: Story 3.1 (FR-19, FR-25): tiền VND, Ví và Danh mục; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/lib/money.ts` (thuần, AD-3): `formatVnd`, `formatVndShort`, `parseVnd`, `MAX_VND` (10^13); chỉ số nguyên.
2. `src/db/schema.ts`: bảng `fin_accounts`, `fin_categories`; migration `0008` bằng `pnpm drizzle-kit generate`.
3. `src/features/finance/logic.ts` (thuần, AD-6): `DEFAULT_CATEGORIES`, `DEFAULT_WALLET`, `CATEGORY_ICONS`, `CATEGORY_COLORS`, `WALLET_KINDS`, `normalizeFinanceName`, `isDuplicateName`, `splitArchived`, `canArchiveWallet`.
4. `src/features/finance/schema.ts`: Zod `walletSchema`, `updateWalletSchema`, `categorySchema`, `updateCategorySchema`, `archiveSchema`.
5. `src/features/finance/queries.ts`: `ensureFinanceDefaults(userId)` (giao dịch + advisory lock, idempotent), `listWallets`, `listCategories`, `listActiveWallets`, `listActiveCategories` (mọi truy vấn `ownedBy`, AD-1).
6. `src/features/finance/actions.ts`: 6 Server Action (`safeAction` + `requireUser` + `ownedById`), kiểm tên trùng, giới hạn số lượng, không ẩn Ví cuối cùng, `revalidatePath("/finance")`.
7. Giao diện: `src/app/(site)/finance/page.tsx` (Suspense + `?tab=`), `src/features/finance/components/{FinanceTabs,WalletList,WalletSheet,CategoryList,CategorySheet}.tsx`, tái dùng `Sheet`, `Chip`, `EmptyState`, `DropdownMenu`, `OnlineProvider`.
8. `src/lib/i18n/vi.ts`: khóa `finance.*`; không chuỗi cứng; màu bằng token.
9. Kiểm thử: `tests/unit/money.test.ts`, `tests/unit/finance.test.ts`, `tests/db/finance.test.ts` (gieo idempotent và song song, thêm/sửa/ẩn, cách ly A/B, tên trùng, giới hạn, ẩn Ví cuối); trình duyệt sáng/tối 375/1280, sheet, ẩn/hiện, đo tương phản, chữ 200%; registry check; validate.
10. Tài liệu: `epics.md` Story 3.1 ghi đã làm; registry: đổi các mục `planned` thành `active`, thêm mục mới; ghi trong report.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0027/](design/feat-0027/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0027/ui-ux-pro-max.md](design/feat-0027/ui-ux-pro-max.md)
- Mã duyệt: `2b5b1999` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0027/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 2b5b1999 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fo-2 = local_f86dcba2-8198-400c-b32d-0e4c63de1be1 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt 2b5b1999» (2026-11-24 20:29)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho `lib/money.ts`, khi chạy Vitest, thì `formatVnd(17600000)` = "17.600.000đ", `formatVndShort(17600000)` = "17,6tr", số âm "-45.000đ", `formatVndShort` cho "1,2 tỷ", "45k", "950đ", `parseVnd` đọc "17.600.000", "17600000", "17,6tr", "45k", "1,2 tỷ" ra số nguyên đúng và trả `null` cho rỗng, âm, lẻ không hậu tố, sai chữ và vượt 10^13; không dùng số thực để tính; khứ hồi `parseVnd(formatVnd(n))` = n.
- Cho tài khoản mới hoặc chưa có dữ liệu Thu chi, khi vào /finance lần đầu, thì có 8 Danh mục chi (Ăn uống, Đi lại, Nhà ở, Hóa đơn, Mua sắm, Sức khỏe, Giải trí, Khác), 3 Danh mục thu (Lương, Thưởng, Thu nhập khác) và Ví "Tiền mặt"; mở lại hoặc mở hai tab cùng lúc không tạo thêm (pnpm test:db); ẩn hết không bị tạo lại.
- Cho trang /finance, khi mở trên điện thoại hoặc desktop, thì có hai tab Ví và Danh mục (`?tab=wallets|categories`, mặc định Ví, giá trị lạ về mặc định), tab hiện tại có `aria-current`, danh sách theo token màu và không nhảy bố cục khi tải (skeleton cùng kích thước).
- Cho Ví, khi thêm, sửa tên/loại (Tiền mặt, Ngân hàng, Khác) hoặc ẩn/hiện lại bằng menu ⋯ và sheet, thì lưu đúng và hiện ngay; Ví đã ẩn nằm trong nhóm "Đã ẩn" kèm nút Hiện lại và không có trong `listActiveWallets`; không ẩn được Ví hoạt động cuối cùng (báo lỗi rõ).
- Cho Danh mục, khi thêm (tên, loại thu hoặc chi, icon từ 12 mục, màu từ 6 token), sửa tên/icon/màu hoặc ẩn/hiện lại, thì lưu đúng; loại thu/chi không đổi được sau khi tạo; Danh mục ẩn không có trong `listActiveCategories` nhưng giữ hàng (lịch sử) và hiện trong nhóm "Đã ẩn" của trang quản lý.
- Cho tên Ví hoặc Danh mục, khi trùng (không phân biệt hoa thường và khoảng trắng thừa, kể cả mục đã ẩn) trong cùng người dùng (và cùng loại với Danh mục), hoặc rỗng, hoặc > 40 ký tự, hoặc vượt 30 Ví / 100 Danh mục, thì từ chối và hiện lỗi dưới trường ("Tên này đã có", …), sheet giữ nguyên.
- Cho hai người dùng A và B, khi A đọc hoặc ghi, thì A không thấy, không sửa, không ẩn Ví/Danh mục của B; id của B bị từ chối (pnpm test:db).
- Cho lưu thất bại hoặc offline, thì sheet và hàng giữ nguyên với lỗi rõ; nút Lưu và Ẩn/Hiện lại `aria-disabled` kèm toast offline như nút `requiresOnline` khác.
- Cho trợ năng và giao diện, thì vùng chạm ≥ 44px, menu ⋯ có tên nêu rõ mục, nhóm chọn icon và màu là radio có nhãn, thông tin không chỉ dựa vào màu, tương phản sáng/tối đạt 4,5:1 chữ và 3:1 ranh giới, chữ 200% không vỡ, token màu không hex, mọi chuỗi qua vi.ts, mockup đã duyệt khớp bản dựng ở 375px và 1280px sáng/tối.

## 9. Checklist
- [x] lib/money.ts: formatVnd, formatVndShort, parseVnd (số nguyên, AD-3) + unit test biên và khứ hồi
- [x] schema.ts: fin_accounts, fin_categories + migration bằng drizzle-kit generate (AD-9)
- [x] finance/logic.ts: bảng mặc định, icon, màu, loại Ví, chuẩn hóa và trùng tên, tách ẩn, canArchiveWallet + unit test
- [x] finance/schema.ts: Zod cho Ví, Danh mục, ẩn/hiện + unit test
- [x] finance/queries.ts: ensureFinanceDefaults (advisory lock, idempotent), list/listActive cho Ví và Danh mục (ownedBy)
- [x] finance/actions.ts: 6 Server Action (safeAction + requireUser + ownedById, tên trùng, giới hạn, không ẩn Ví cuối)
- [x] /finance: tab Ví/Danh mục theo URL, Suspense và skeleton, FinanceTabs, WalletList, WalletSheet, CategoryList, CategorySheet
- [x] Offline (requiresOnline), lỗi dưới trường, toast ẩn/hiện, hỏi lại khi bỏ thay đổi
- [x] Chuỗi vi.ts cho finance.*; không chuỗi cứng; màu bằng token
- [x] Cách ly người dùng (AD-1): requireUser + ownedBy; ghi pnpm test:db vào report
- [x] DB test: gieo idempotent và song song, thêm/sửa/ẩn, cách ly A/B, tên trùng, giới hạn, ẩn Ví cuối, ẩn không vào danh sách chọn
- [x] Giao diện: token màu (không hex), vùng chạm 44px, đo tương phản sáng/tối, ảnh chụp 375px và 1280px sáng/tối, chữ 200%
- [x] epics.md Story 3.1 ghi đã làm; registry: planned → active và mục mới
- [x] Kiểm: pnpm test, pnpm test:db, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ fn:formatVnd (planned→active)
~ fn:formatVndShort (planned→active)
~ fn:parseVnd (planned→active)
~ tbl:fin_accounts (planned→active)
~ tbl:fin_categories (planned→active)
~ route:/finance
+ fn:ensureFinanceDefaults
+ fn:listWallets
+ fn:listCategories
+ fn:listActiveWallets
+ fn:listActiveCategories
+ fn:normalizeFinanceName
+ fn:isDuplicateName
+ fn:canArchiveWallet
+ const:DEFAULT_CATEGORIES
+ const:CATEGORY_ICONS
+ const:CATEGORY_COLORS
+ act:createWalletAction
+ act:updateWalletAction
+ act:setWalletArchivedAction
+ act:createCategoryAction
+ act:updateCategoryAction
+ act:setCategoryArchivedAction
+ cmp:FinanceTabs
+ cmp:WalletList
+ cmp:WalletSheet
+ cmp:CategoryList
+ cmp:CategorySheet

## 11. Nhật ký task
- 2026-11-24 20:29 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 20:31 · started · ready → in-progress
- 2026-11-24 20:52 · review · in-progress → review
- 2026-11-24 20:52 · done · Hoàn thành Story 3.1 (FR-19, FR-25): hiện thực src/lib/money.ts (formatVnd, formatVndShort, parseVnd bằng số học nguyên BigInt); tạo bảng fin_accounts và fin_categories (migration 0008); gieo lười Ví Tiền mặt và 11 Danh mục mặc định qua ensureFinanceDefaults có advisory lock; dựng trang /finance với 2 tab Ví và Danh mục (thêm, sửa, ẩn/hiện, kiểm trùng tên, chặn ẩn Ví hoạt động cuối cùng).

## 12. Kết quả và Report
# Báo cáo rà soát mã nguồn — `feat-0027` (Story 3.1: Ví, Danh mục và định dạng tiền)

- **Task:** `feat-0027` — Thu chi: Ví, Danh mục và định dạng tiền (`money.ts`, bảng, bộ mặc định, trang quản lý, ẩn/hiện)
- **Story / Epic:** `epic-3-thu-chi-va-hoa-don` / `story-3.1-vi-danh-muc-va-dinh-dang-tien`
- **FR:** `FR-19`, `FR-25`
- **Người rà soát:** `bmad-code-review`
- **Kết luận:** **PASS** (`open_findings = 0`)

## 1. Đã làm gì & Đối chiếu Constitution (AD-1…AD-9)
1. **Định dạng và đọc tiền VND (`src/lib/money.ts`, AD-3, FR-25):**
   - Hiện thực `formatVnd`, `formatVndShort`, `parseVnd` chỉ dùng số học nguyên (`BigInt` + chuỗi, không `Intl`, không nhân/chia số thực dấu phẩy động).
   - Hỗ trợ khứ hồi `parseVnd(formatVnd(n)) === n` từ `0` đến `10^13` (`MAX_VND`), đọc được `"17.600.000"`, `"17600000"`, `"17,6tr"`, `"45k"`, `"1,2 tỷ"`, từ chối số âm, phần lẻ không hậu tố, chuỗi hỏng hoặc vượt `10^13`.
2. **Database & Migration (AD-9):**
   - Tạo bảng `fin_accounts` (Ví: `id`, `user_id` fk cascade, `name`, `kind`, `archived_at`, timestamps + index `user_id`) và `fin_categories` (Danh mục: `id`, `user_id` fk cascade, `name`, `kind`, `icon`, `color`, `archived_at`, timestamps + index `user_id`) trong `src/db/schema.ts`.
   - Sinh và áp dụng migration `src/db/migrations/0008_shiny_ma_gnuci.sql`.
3. **Logic thuần & Schema (`src/features/finance/logic.ts`, `src/features/finance/schema.ts`, AD-6):**
   - Khai báo `DEFAULT_CATEGORIES` (8 chi + 3 thu), `CATEGORY_ICONS` (12 icon Lucide), `CATEGORY_COLORS` (6 màu token `card-*`), `normalizeFinanceName`, `isDuplicateName`, `canArchiveWallet`, cùng các schema Zod `parseFinanceTab`, `walletSchema`, `updateWalletSchema`, `categorySchema`, `updateCategorySchema`, `archiveSchema`.
4. **Truy vấn & Server Actions (`src/features/finance/queries.ts`, `src/features/finance/actions.ts`, AD-1, AD-2):**
   - `ensureFinanceDefaults(userId)` chạy trong một giao dịch DB có khóa tư vấn `pg_advisory_xact_lock(hashtext(userId))` để idempotent ngay cả khi mở nhiều tab cùng lúc, và kiểm tra cả hàng đã ẩn để không gieo lại khi người dùng ẩn hết.
   - `listWallets`, `listActiveWallets`, `listCategories`, `listActiveCategories` lọc theo `ownedBy(..., userId)`.
   - 6 Server Actions (`createWalletAction`, `updateWalletAction`, `setWalletArchivedAction`, `createCategoryAction`, `updateCategoryAction`, `setCategoryArchivedAction`) dùng `safeAction` + `ownedBy`/`ownedById`, kiểm trùng tên không phân biệt hoa thường & khoảng trắng thừa, giới hạn 30 Ví / 100 Danh mục, khóa loại thu/chi khi sửa Danh mục và chặn ẩn Ví đang hoạt động cuối cùng.
5. **Giao diện `/finance` & Chuỗi tiếng Việt (AD-7, AD-8):**
   - Dựng `src/app/(site)/finance/page.tsx` (Suspense + skeleton khớp kích thước) và `FinanceTabs`, `WalletList`, `WalletSheet`, `CategoryList`, `CategorySheet`.
   - Mọi chuỗi đặt trong `src/lib/i18n/vi.ts` (`finance.*`), chỉ dùng token màu (`bg-card-*`, `text-ink-*`, `border-field`, `border-hairline`), không có mã màu hex cứng.

## 2. Kết quả kiểm thử & Ảnh chụp màn hình (`screens/`)
- **Unit tests (`pnpm test` / `vitest run`):** 14 file, 94/94 test PASS (gồm `tests/unit/money.test.ts` và `tests/unit/finance.test.ts`).
- **DB integration tests (`pnpm test:db` / `vitest run -c vitest.db.config.mts`):** 5 file, 45/45 test PASS (gồm `tests/db/finance.test.ts`: gieo mặc định song song idempotent, ẩn hết không gieo lại, thêm/sửa/ẩn Ví & Danh mục, chặn ẩn Ví hoạt động cuối cùng, chặn trùng tên & vượt 30 Ví, loại mục ẩn khỏi `listActiveWallets`/`listActiveCategories`, cách ly dữ liệu giữa người dùng A và B).
- **Lint & Typecheck (`eslint .`, `tsc --noEmit`):** PASS, 0 lỗi.
- **Registry & Task validation (`registry.py check`, `validate.py`):** PASS, 100% khớp mã nguồn.
- **Kiểm tra trình duyệt & Ảnh chụp (`design/feat-0027/screens/`):** Đã xác minh trên `http://localhost:3000/finance` và lưu đủ 6 ảnh chụp màn hình (`390x844`, `768x800`, `1280x800` × `light`/`dark`) trong `design/feat-0027/screens/`.

## 3. Lệch kế hoạch & Việc còn lại
- **Lệch kế hoạch:** Không có.
- **Việc còn lại:** Không có (Story 3.1 đã hoàn thành).
- **Phát hiện còn mở (Open Findings):** `0`.

### Kết quả code-review
Xanh (0 phát hiện mở). Đạt toàn bộ tiêu chí Story 3.1 (FR-19, FR-25), AD-1..AD-9, 94 unit tests + 45 DB tests + kiểm tra trình duyệt 3 kích thước × Sáng/Tối.

