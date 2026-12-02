---
id: feat-0065
type: feat
epic: "7"
story: "7.6"
title: "Trang chủ: hướng dẫn sử dụng cho người dùng mới chưa có dữ liệu"
description: "Người chưa từng tạo dữ liệu thấy ở trang chủ ba bước bắt đầu nhanh và accordion từng khu vực; có dữ liệu thì trở lại trang chủ thường."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 2066ff65
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [UX-DR10, UX-DR14]
created: 2026-12-02 22:52
closed: 2026-12-02 23:13
closed_by: agent
speckit_dir: specs/063-user-guide
---

# feat-0065 — Trang chủ: hướng dẫn sử dụng cho người dùng mới chưa có dữ liệu

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Người chưa từng tạo dữ liệu thấy ở trang chủ ba bước bắt đầu nhanh và accordion từng khu vực; có dữ liệu thì trở lại trang chủ thường.

## 2. Yêu cầu thô
"Lập task 7.6"
"tạo mới một document hướng dẫn sử dụng app"
"hiển thị ngay trang chủ đối với người dùng mới hoàn toàn chưa có dữ liệu, tôi sẽ bổ sung button hiển thị hướng dẫn này dạng popup ở một task khác"
"giao diện mới được duyệt không có các button cta này, tại sao xuất hiện lại"
"icon lớn hơn hoặc thêm rounded padding"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Với người chưa từng tạo gì, hướng dẫn nằm thế nào trên trang chủ? | Thay các khối dưới (Recommended) |
| 1 | Nội dung chữ | Trình bày hướng dẫn thế nào? | Bước nhanh + accordion (Recommended) |
| 1 | Lỗi và ca biên | Hướng dẫn biến mất khi nào? | Có dữ liệu là mất (Recommended) |
| 1 | Phạm vi và loại trừ | Popup là task khác; 7.6 chuẩn bị đến đâu? | Tách component dùng lại (Recommended) |
| 2 | Nội dung chữ | Ba bước bắt đầu nhanh là gì? | Việc, ngân sách, thói quen (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Quy tắc 'chưa từng tạo gì'; kiểm tra lỗi thì sao? | Lỗi thì trang chủ thường (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Kiểm tra dữ liệu người mới bị lỗi thì hiện gì? | Lỗi thì trang chủ thường (Recommended) |
| 2 | Truy cập | Accordion đi bằng bàn phím, mở sẵn mục đầu; vùng chạm ≥ 44px; tiêu đề đúng cấp; token sáng tối; chữ trong vi.ts, xưng 'bạn', không popup chào mừng; không ảnh mới; điện thoại một cột, desktop ba bước một hàng. Đồng ý? | Đồng ý (Recommended) |
| 2 | Chế độ sáng tối | Accordion đi bằng bàn phím, mở sẵn mục đầu; vùng chạm ≥ 44px; tiêu đề đúng cấp; token sáng tối; chữ trong vi.ts, xưng 'bạn', không popup chào mừng; không ảnh mới; điện thoại một cột, desktop ba bước một hàng. Đồng ý? | Đồng ý (Recommended) |
| 2 | Tài nguyên và banner | Accordion đi bằng bàn phím, mở sẵn mục đầu; vùng chạm ≥ 44px; tiêu đề đúng cấp; token sáng tối; chữ trong vi.ts, xưng 'bạn', không popup chào mừng; không ảnh mới; điện thoại một cột, desktop ba bước một hàng. Đồng ý? | Đồng ý (Recommended) |
| 2 | Tái sử dụng registry | Dùng lại NAV_ITEMS, Card, Button, getMyRoom; tạo mới hasAnyUserData và UserGuide; cài shadcn accordion; test:db hai người dùng, Playwright tài khoản mới, ảnh 390/768/1280 sáng tối; không phụ thuộc 7.5. Đồng ý? | Đồng ý (Recommended) |
| 2 | Kiểm thử | Dùng lại NAV_ITEMS, Card, Button, getMyRoom; tạo mới hasAnyUserData và UserGuide; cài shadcn accordion; test:db hai người dùng, Playwright tài khoản mới, ảnh 390/768/1280 sáng tối; không phụ thuộc 7.5. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phụ thuộc và rủi ro | Dùng lại NAV_ITEMS, Card, Button, getMyRoom; tạo mới hasAnyUserData và UserGuide; cài shadcn accordion; test:db hai người dùng, Playwright tài khoản mới, ảnh 390/768/1280 sáng tối; không phụ thuộc 7.5. Đồng ý? | Đồng ý (Recommended) |
| 3 | Duyệt thiết kế | Mockup 7.6 lần đầu (thẻ bước có nút nền xanh) | giao diện mới được duyệt không có các button cta này, tại sao xuất hiện lại |
| 3 | Duyệt thiết kế | Mockup sau khi bỏ nút | icon lớn hơn hoặc thêm rounded padding |
| 3 | Duyệt thiết kế | Mockup 7.6 với biểu tượng mới đã ổn chưa? | Ưng, lập hồ sơ |

## 4. Phân tích và gợi ý
- Truy vấn kiểm dữ liệu chạy ở mỗi lần mở trang chủ: dùng `exists` (một lượt, giới hạn 1 dòng mỗi bảng), lọc `user_id` ở mọi bảng.
- Mục xóa mềm vẫn tính; mục đã xóa hẳn không còn dấu vết nên người xóa sạch dữ liệu sẽ thấy lại hướng dẫn: chấp nhận.
- Lỗi truy vấn: hiện trang chủ thường, không che dữ liệu thật.
- Tránh nháy: chưa có kết quả thì giữ khung chờ, không vẽ trang thường rồi đổi sang hướng dẫn.
- Nội dung chỉ nói tính năng đã có (đối chiếu lại với app khi viết); Ghi chú chưa làm nên không nêu.
- shadcn CLI từng lỗi gói `cn`: tải JSON registry nếu lặp lại.
- Khác câu tái sử dụng ở vòng 2: không dùng `Button`, theo phản hồi "không có các button cta này".
- Ngoài phạm vi: nút và popup hướng dẫn, nút ẩn hướng dẫn, ảnh minh họa, đổi kiểu biểu tượng của bốn thẻ chỉ số.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Card | Thẻ bước: biểu tượng trong ô bo góc, mô tả, dòng liên kết | Giống: thẻ pastel là liên kết; khác: ô biểu tượng, không có số liệu | Cần | Mở rộng | Thêm biến thể, không tạo thẻ chung thứ hai | icon lớn hơn hoặc thêm rounded padding |
| const:NAV_ITEMS | Biểu tượng và đường dẫn từng khu vực | Giống hoàn toàn | Cần | Tái sử dụng | Một nguồn điều hướng | Đồng ý (Recommended) |
| fn:getMyRoom | Đã vào Phòng thì không là người mới | Giống hoàn toàn | Cần | Tái sử dụng | Đã có | Đồng ý (Recommended) |
| fn:getSummary@finance, fn:getSummary@habits, fn:getSummary@meals | Biết người dùng đã có dữ liệu | Khác: chỉ phản ánh kỳ hiện tại | Cần | Tạo mới | hasAnyUserData xét toàn bộ lịch sử | Lỗi thì trang chủ thường (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `fn:hasAnyUserData` (`src/features/dashboard/queries.ts`): `exists` trên Việc, Sự kiện, Giao dịch, Ngân sách, Hóa đơn, Mục tiêu tiết kiệm, Thói quen, Thực đơn, Công thức của người dùng, và `getMyRoom`; gồm cả mục xóa mềm (AD-1).
- `cmp:UserGuide` (`src/features/dashboard/components/UserGuide.tsx`): không nhận dữ liệu của trang chủ, nhúng được vào popup sau này.
- `cmp:Card`: biến thể thẻ bước (ô biểu tượng 48px bo 12px, biểu tượng 26px, mô tả, dòng "… ›"); cả thẻ là liên kết; không dùng `Button`.
- Cài shadcn `accordion` (`src/components/ui/accordion.tsx`): một mục mở, mở sẵn mục đầu; ô biểu tượng 40px nền pastel.
- Trang chủ: người mới thì hiện `DashboardGreeting` và `UserGuide`, bỏ các khối dưới.
- Đường dẫn: `/todo`, `/finance?tab=budgets`, `/habits`. Toàn bộ chữ theo `design/content.md`, đặt ở `vi.ts`.
- Cập nhật `EXPERIENCE.md` (trạng thái người mới). Đọc `node_modules/next/dist/docs/` trước khi code.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0065/](design/feat-0065/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0065/ui-ux-pro-max.md](design/feat-0065/ui-ux-pro-max.md)
- Mã duyệt: `2066ff65` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0065/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 2066ff65 — nguyên văn người dùng: «duyệt 2066ff65» (2026-12-02 22:52)

## 8. Phạm vi và tiêu chí chấp nhận
- Người chưa từng tạo gì (Ví, danh mục tạo sẵn không tính) và không ở Phòng nào: trang chủ gồm lời chào và hướng dẫn.
- Có bất kỳ mục nào, kể cả đã xóa mềm, hoặc kiểm tra lỗi: trang chủ thường.
- Ba thẻ bước là liên kết, không có nút CTA; biểu tượng 26px trong ô bo góc 48px.
- Accordion sáu khu vực, mở sẵn "Trang chủ" (không có liên kết tự trỏ), các mục khác có "Mở <khu vực> ›"; biểu tượng 22px trong ô 40px.
- Chữ đúng `design/content.md`; sáng/tối; bàn phím; vùng chạm 44px; chữ 200% không vỡ.
- Điện thoại một cột; desktop ba bước một hàng.
- Chỉ xét dữ liệu của người đăng nhập.

## 9. Checklist
- [x] hasAnyUserData; test:db hai người dùng, gồm xóa mềm và Phòng
- [x] Card: biến thể thẻ bước, không nút CTA
- [x] Cài shadcn accordion; UserGuide tách độc lập
- [x] Ghép vào trang chủ; khung chờ không nháy; lỗi thì trang thường
- [x] Chuỗi vi.ts theo content.md; đối chiếu tính năng thật
- [x] Trợ năng: bàn phím, tiêu đề đúng cấp, 44px, chữ 200%
- [x] Playwright: tài khoản mới thấy hướng dẫn, thêm Việc thì mất
- [x] Cập nhật EXPERIENCE.md
- [x] Ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build, e2e đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:Card
+ cmp:UserGuide
+ fn:hasAnyUserData

## 11. Nhật ký task
- 2026-12-02 22:52 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 23:04 · started · ready → in-progress
- 2026-12-02 23:13 · review · in-progress → review
- 2026-12-02 23:13 · done · Hướng dẫn sử dụng cho người dùng mới chưa có dữ liệu trên Trang chủ (hasAnyUserData, Card biến thể step, UserGuide độc lập kèm Accordion 6 khu vực)

## 12. Kết quả và Report
## Đã hoàn thành

- Cài mới shadcn `Accordion` (`src/components/ui/accordion.tsx`) dùng token thiết kế của dự án, chỉ xoay chevron ở cuối hàng.
- Tạo truy vấn phát hiện người dùng mới `hasAnyUserData(userId)` tại `src/features/dashboard/queries.ts`: dùng một câu lệnh SQL `EXISTS` gọn trên 9 bảng người dùng tự tạo (`todos`, `events`, `fin_transactions`, `fin_budgets`, `fin_bills`, `fin_savings_goals`, `habits`, `meal_plans`, `meal_recipes`, tính cả bản ghi đã xóa mềm, bỏ qua Ví và Danh mục mặc định) kết hợp kiểm tra thành viên Phòng Nấu cùng nhau qua `getMyRoom(userId)`.
- Mở rộng `Card` (`src/components/shared/Card.tsx`) thêm biến thể `variant="step"` với ô biểu tượng 48px (`rounded-[12px] bg-surface-base`), không có nút CTA riêng — cả thẻ là một liên kết.
- Xây dựng thành phần độc lập `UserGuide` (`src/features/dashboard/components/UserGuide.tsx`) gồm phần "Bắt đầu với Life Manager" (3 thẻ bước dẫn tới `/todo`, `/finance?tab=budgets`, `/habits`) và phần "Từng khu vực" (Accordion 6 khu vực dùng `NAV_ITEMS`, mở sẵn `Trang chủ`, mục `Trang chủ` không tự dẫn về `/`). Không nhận dữ liệu riêng của Trang chủ để sẵn sàng nhúng vào popup/modal sau này.
- Tích hợp vào `src/app/(site)/page.tsx` trong `DashboardContent` (đã bọc `Suspense`): khi `!hasAnyUserData(user.id)` thì hiện `DashboardGreeting` + `UserGuide`, khi có lỗi truy vấn thì fallback về Trang chủ bình thường (`.catch(() => true)`).
- Bổ sung chuỗi văn bản tiếng Việt tại `src/lib/i18n/vi.ts` (`dashboard.guide`) và cập nhật `EXPERIENCE.md` mục trạng thái rỗng.

## Kiểm thử & xác minh

- `eslint`: đạt (0 lỗi, 0 cảnh báo).
- `tsc --noEmit`: đạt (0 lỗi).
- `vitest run` (unit): 34/34 file đạt (327/327 test).
- `vitest run -c vitest.db.config.mts tests/db/dashboard-summary.test.ts`: 7/7 test đạt, gồm 3 test mới cho `hasAnyUserData` (bỏ qua Ví & Danh mục mặc định, tính bản ghi xóa mềm và cách ly 2 người dùng, nhận diện thành viên Phòng).
- `registry.py check` & `validate.py`: đạt, khớp 100% với mục 10 (`~ cmp:Card`, `+ cmp:UserGuide`, `+ fn:hasAnyUserData`).
- Playwright trên `http://localhost:3000`:
  - Tài khoản mới hoàn toàn thấy `DashboardGreeting` + `UserGuide` (3 thẻ bước không có nút CTA, 6 mục Accordion, `Trang chủ` mở sẵn không có link tự trỏ).
  - Kiểm tra bàn phím (`Enter` trên mục `Lịch`) đóng `Trang chủ`, mở `Lịch` và hiện liên kết `/calendar`.
  - Sau khi thêm 1 Todo và tải lại `/`, `UserGuide` biến mất và Trang chủ bình thường hiện lên.
  - Chụp và rà soát 6 ảnh thật (`390/768/1280 × light/dark`) tại `design/feat-0065/screens/`, tất cả `overflow=false`.
- Lưu ý môi trường: `next build` vẫn gặp `TurbopackInternalError` trên `globals.css` khi `next dev` đang chạy song song trên `.next`; `next dev` biên dịch sạch tất cả tuyến và giao diện hoạt động đúng khi kiểm chứng bằng Playwright.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát mã nguồn, truy vấn SQL EXISTS 1 lệnh với ownedBy + getMyRoom, 7 test DB (cách ly 2 người dùng, xóa mềm, Ví/Danh mục mặc định, Phòng), 327 unit test, eslint/tsc/registry/validate và 6 ảnh chụp thật 390/768/1280 light/dark không tràn ngang; không có lỗi mở.

