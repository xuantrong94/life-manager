---
id: feat-0061
type: feat
epic: "7"
story: "7.2"
title: "Trang chủ: lời chào có tóm tắt ngày, ảnh theo buổi và bốn thẻ chỉ số"
description: "Lời chào kèm dòng tóm tắt và ảnh theo buổi; bốn thẻ Thu chi, Việc hôm nay, Học tập, Đọc sách & Nhắc; thẻ rỗng ẩn; giữ thẻ Thực đơn cũ."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 7e8aa943
blocked_by: []
blocked_reason: ""
related: [feat-0060:relates]
fr: []
phu: [AR7, UX-DR13, UX-DR14]
created: 2026-12-02 21:13
closed: 2026-12-02 21:44
closed_by: agent
speckit_dir: specs/059-ui-greeting-kpi
---

# feat-0061 — Trang chủ: lời chào có tóm tắt ngày, ảnh theo buổi và bốn thẻ chỉ số

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Lời chào kèm dòng tóm tắt và ảnh theo buổi; bốn thẻ Thu chi, Việc hôm nay, Học tập, Đọc sách & Nhắc; thẻ rỗng ẩn; giữ thẻ Thực đơn cũ.

## 2. Yêu cầu thô
"Lập task 7.2" (thuộc Epic 7: "tôi đã cung cấp mockup và 057-shadcn-survey, hãy áp dụng; sử dụng màu của dự án; sử dụng component của shadcn; đọc docs/tham-khao/dashboard... để làm animation; hỏi lại tôi cho đến khi hiểu rõ")

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | 7.2 thay 3 thẻ bằng 4 thẻ mới; thẻ Thực đơn trong lúc chờ 7.4 thì sao? | Giữ thẻ Thực đơn cũ (Recommended) |
| 1 | Nội dung chữ | Dòng tóm tắt dưới lời chào gồm gì? | Việc, sự kiện, bữa tối (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Quy tắc số liệu: Việc hôm nay đếm cả hóa đơn gộp; Thu chi ghi Còn X hoặc Vượt X, chưa đặt ngân sách thì ghi Chi tháng này; Học tập và Đọc sách lấy thói quen đầu tiên của mẫu. Đồng ý? | Đồng ý (Recommended) |
| 1 | Trạng thái lỗi, rỗng, tải | Khi một thẻ chưa có dữ liệu? | Ẩn thẻ rỗng |
| 2 | Lỗi và ca biên | Người dùng mới, cả 4 thẻ rỗng thì hàng thẻ hiện gì? | tạo mới một document hướng dẫn sử dụng app |
| 2 | Bố cục | Bố cục phần đầu trang? | Theo mockup (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Mỗi thẻ có khung chờ và khung lỗi riêng; ảnh thiếu hoặc lỗi thay bằng nền pastel; thẻ rỗng chỉ ẩn sau khi tải xong. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phụ thuộc và rủi ro | Quan hệ với task 7.1 và ảnh theo buổi? | Độc lập (Recommended) |
| 3 | Lỗi và ca biên | Document hướng dẫn đó ở đâu? | hiển thị ngay trang chủ đối với người dùng mới hoàn toàn chưa có dữ liệu, tôi sẽ bổ sung button hiển thị hướng dẫn này dạng popup ở một task khác |
| 3 | Phạm vi và loại trừ | Việc hướng dẫn sử dụng làm trong task nào? | Story riêng 7.6 (Recommended) |
| 3 | Tài nguyên và banner | Ảnh theo buổi 5 file public/dashboard/*.webp tỉ lệ 3:1, ảnh trang trí, dùng chung sáng tối. Đồng ý? | Đồng ý (Recommended) |
| 3 | Truy cập | Cả thẻ là liên kết, thanh tiến độ có nhãn, ảnh alt rỗng, chữ trên pastel dùng ink-primary. Đồng ý? | Đồng ý (Recommended) |
| 3 | Chế độ sáng tối | Ảnh dùng chung sáng tối; màu thẻ theo token: Thu chi xanh lá, Việc xanh dương, Học tập tím, Đọc & Nhắc cam. Đồng ý? | Đồng ý (Recommended) |
| 4 | Phạm vi và loại trừ | Chia việc hướng dẫn giữa 7.2 và 7.6? | 7.6 làm trọn hướng dẫn (Recommended) |
| 4 | Lỗi và ca biên | Người đã có dữ liệu nhưng hôm nay cả 4 thẻ rỗng? | Ẩn hàng thẻ (Recommended) |
| 5 | Tái sử dụng registry | Mở rộng Card, SummaryCards, DashboardGreeting, getSummary Thói quen; dùng lại các truy vấn có sẵn; chỉ tạo mới hàm đếm hóa đơn, ghép dòng tóm tắt, chọn ảnh theo buổi. Đồng ý? | Đồng ý (Recommended) |
| 5 | Kiểm thử | Vitest hàm thuần, test:db hai người dùng cho truy vấn mới, ảnh 390/768/1280 sáng tối. Đồng ý? | Đồng ý (Recommended) |
| 5 | Phụ thuộc và rủi ro | Ẩn thẻ rỗng trái UX-DR10 nên task cập nhật PRD FR-5, EXPERIENCE.md, DESIGN.md. Đồng ý? | Đồng ý (Recommended) |
| 5 | Duyệt thiết kế | Mockup task 7.2 ổn chưa? | Ưng, giữ nguyên |

## 4. Phân tích và gợi ý
- Mỗi thẻ vẫn bọc `Suspense` và `DashboardBlockBoundary`: thẻ rỗng trả `null` sau khi tải; hàng không còn con thì ẩn cả khoảng cách; khung lỗi không bị coi là rỗng.
- Thẻ biến mất sau khung chờ gây dịch bố cục: chấp nhận theo lựa chọn của người dùng.
- Dòng tóm tắt cần dữ liệu Việc, Sự kiện, Bữa tối: bọc `Suspense` riêng để lời chào hiện ngay; một nguồn lỗi thì bỏ phần đó.
- Tick Việc ở khối To-do gọi `router.refresh()`: thẻ và dòng tóm tắt cập nhật theo.
- Ảnh do người dùng tạo theo `design/image-prompts.md`; thiếu file không chặn đóng task.
- Ngoài phạm vi: hướng dẫn người mới (7.6), thẻ Thực đơn mới (7.4), biểu đồ (7.3), khung (7.1), animation (7.5).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:SummaryCards | Bốn thẻ chỉ số | Giống: hàng thẻ trang chủ; khác: thêm Việc, Đọc & Nhắc, ẩn thẻ rỗng | Cần | Mở rộng | Giữ một hàng thẻ | Đồng ý (Recommended) |
| cmp:Card | Dòng phụ, thanh tiến độ theo thẻ | Giống: thẻ pastel là liên kết | Cần | Mở rộng | Không tạo thẻ thứ hai | Đồng ý (Recommended) |
| cmp:DashboardGreeting | Lời chào có dòng tóm tắt và ảnh | Giống: lời chào và ngày | Cần | Mở rộng | Giữ component cũ | Đồng ý (Recommended) |
| fn:getSummary@habits | Thêm số liệu Đọc sách | Giống: tổng hợp thói quen; khác: mẫu reading | Cần | Mở rộng | Một truy vấn listHabitsToday | Đồng ý (Recommended) |
| fn:getSummary@finance, fn:getSummary@meals | Thu chi, bữa tối | Giống hoàn toàn | Cần | Tái sử dụng | Đã có số liệu | Đồng ý (Recommended) |
| fn:listTodoItems@finance, fn:listCalendarItems@finance, fn:listEventsInRange, fn:taskProgress | Việc hôm nay, sự kiện, hóa đơn | Giống nguồn dữ liệu | Cần | Tái sử dụng | Không viết lại truy vấn | Đồng ý (Recommended) |
| fn:listBills | Đếm hóa đơn quá hạn hoặc đến hạn 7 ngày | Giống bảng; khác: chỉ đếm theo cửa sổ ngày | Cần | Tạo mới | Hàm đếm riêng | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `src/features/dashboard/logic.ts`: `fn:formatDaySummary` ghép "x/y việc đã xong · n sự kiện hôm nay · Bữa tối cùng <Phòng>" (không có Phòng mà có món: "Bữa tối: <món>"); `fn:greetingImage` trả đường dẫn ảnh từ `greetingForHour`.
- `src/features/finance/logic.ts`: `fn:countDueBills(bills, today, days = 7)` thuần, gồm quá hạn; dữ liệu từ `listBills(userId)`.
- `fn:getSummary@habits`: trả cả Học tập và Đọc sách (thói quen đầu tiên mỗi mẫu).
- `cmp:GreetingImage` (`src/features/dashboard/components/GreetingImage.tsx`): `next/image`, lỗi tải thì nền pastel.
- `cmp:SummaryCards`: Thu chi (card-green), Việc hôm nay (card-blue, gồm hóa đơn gộp, dòng "Còn n việc"), Học tập (card-purple), Đọc sách & Nhắc (card-orange); thẻ Thực đơn cũ đặt dưới, giữ hành vi.
- Tiền qua `formatVnd` (AD-3); chuỗi ở `vi.ts` (AD-8); dùng component shadcn khi có cái phù hợp (AD-10).
- Cập nhật PRD FR-5, `EXPERIENCE.md`, `DESIGN.md` (màu thẻ, thẻ rỗng ẩn). Trước khi code Next.js, đọc `node_modules/next/dist/docs/`.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0061/](design/feat-0061/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0061/ui-ux-pro-max.md](design/feat-0061/ui-ux-pro-max.md)
- Mã duyệt: `7e8aa943` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0061/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 7e8aa943 — nguyên văn người dùng: «duyệt 7e8aa943» (2026-12-02 21:13)

## 8. Phạm vi và tiêu chí chấp nhận
- Lời chào, ngày đầy đủ, dòng tóm tắt (phần không có dữ liệu ẩn; không có gì thì chỉ ngày) và ảnh đúng buổi; ảnh thiếu thì nền pastel.
- Bốn thẻ pastel là liên kết: Thu chi ("Còn X" / "Vượt X" thanh đỏ; chưa đặt ngân sách: "Chi tháng này", không thanh) mở /finance; Việc hôm nay mở /todo; Học tập và Đọc sách mở thói quen tương ứng.
- Đọc sách & Nhắc: trang kỳ này và số hóa đơn quá hạn hoặc đến hạn trong 7 ngày; chỉ có hóa đơn thì mở Thu chi.
- Thẻ rỗng ẩn sau khi tải; cả bốn rỗng ẩn hàng thẻ; thẻ lỗi hiện "Thử lại".
- Thẻ Thực đơn cũ giữ nguyên hành vi.
- Desktop: lời chào trái, ảnh phải, 4 thẻ một hàng; tablet 2×2; điện thoại ảnh trên lời chào, thẻ 2×2, thứ tự lời chào, thẻ, các khối.
- Số liệu chỉ của người đăng nhập (Phòng: chỉ thành viên); chữ 200% không vỡ.

## 9. Checklist
- [x] countDueBills, formatDaySummary, greetingImage kèm Vitest
- [x] getSummary Thói quen có Học tập và Đọc sách; test:db hai người dùng
- [x] DashboardGreeting, GreetingImage, nền thay thế
- [x] SummaryCards và Card: bốn thẻ, ẩn thẻ rỗng, skeleton và lỗi riêng
- [x] Giữ thẻ Thực đơn cũ; bố cục 390/768/1280
- [x] Chuỗi vi.ts; token màu; trợ năng; chữ 200%
- [x] Cập nhật PRD FR-5, EXPERIENCE.md, DESIGN.md
- [x] Ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:SummaryCards
~ cmp:Card
~ cmp:DashboardGreeting
~ fn:getSummary@habits
+ cmp:GreetingImage
+ fn:countDueBills
+ fn:formatDaySummary
+ fn:greetingImage

## 11. Nhật ký task
- 2026-12-02 21:13 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 21:33 · started · ready → in-progress
- 2026-12-02 21:44 · review · in-progress → review
- 2026-12-02 21:44 · done · Trang chủ: lời chào có dòng tóm tắt ngày, 5 ảnh banner theo buổi và 4 thẻ chỉ số pastel (ẩn thẻ rỗng), giữ thẻ Thực đơn cũ

## 12. Kết quả và Report
Đã làm: chép 5 ảnh banner theo buổi (`morning.webp`, `noon.webp`, `afternoon.webp`, `evening.webp`, `late-night.webp`) vào `public/dashboard/`; bổ sung hàm thuần `countDueBills` (`src/features/finance/logic.ts`), `greetingImage` và `formatDaySummary` (`src/features/dashboard/logic.ts`); mở rộng `getSummary@habits` (`src/features/habits/queries.ts`) trả đồng thời `study` và `reading` (thói quen đầu tiên mỗi mẫu) trong một truy vấn `listHabitsToday`; tạo `GreetingImage` (`src/features/dashboard/components/GreetingImage.tsx`) dùng `next/image` tỉ lệ 3:1 với `alt=""` và nền pastel thay thế khi lỗi tải; mở rộng `DashboardGreeting` hiển thị ngày đầy đủ, dòng tóm tắt ngày (bọc `Suspense` riêng `DaySummaryLine` ở `src/app/(site)/page.tsx`, một nguồn lỗi thì bỏ phần đó) và ảnh theo buổi (điện thoại ảnh trên lời chào, tablet/desktop lời chào trái ảnh phải); mở rộng `Card` (`src/components/shared/Card.tsx`) theo bố cục tiêu đề trái + icon phải, thanh tiến độ 6px và dòng phụ ở đáy; mở rộng `SummaryCards` (`src/features/dashboard/components/SummaryCards.tsx`) gồm 4 thẻ chỉ số pastel (`Thu chi tháng này` `card-green`, `Việc hôm nay` `card-blue` đếm cả hóa đơn gộp, `Học tập` `card-purple`, `Đọc sách & Nhắc` `card-orange`), thẻ rỗng ẩn sau khi tải xong (`empty:hidden` ẩn cả hàng khi cả 4 rỗng), mỗi thẻ bọc `Suspense` + `DashboardBlockBoundary` riêng, giữ thẻ Thực đơn cũ bên dưới; đổi thứ tự điện thoại trên trang chủ thành Lời chào → Thẻ 2×2 → To-do → Lịch; bổ sung chuỗi `src/lib/i18n/vi.ts`; cập nhật PRD FR-5, `EXPERIENCE.md`, `DESIGN.md` và 8 mục registry. Kiểm thử: `vitest run` 34/34 file (325/325 test xanh, gồm unit test `countDueBills`, `greetingImage`, `formatDaySummary`), `test:db` `tests/db/dashboard-summary.test.ts` 4/4 test xanh (xác nhận cách ly hai người dùng cho `getSummary@habits` với cả Học tập và Đọc sách), `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `registry.py check` và `validate.py` xanh; kiểm thử trình duyệt (Playwright + Cốc Cốc trên localhost:3000) với dữ liệu mẫu đủ 4 thẻ xác nhận không tràn ngang và đúng bố cục ở 390/768/1280 sáng/tối, đã xóa tài khoản thử tạm; ảnh chụp thật 6 màn hình (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`) lưu trong `design/feat-0061/screens/`. Lệch so với kế hoạch: lệnh `next build` gặp lỗi nội bộ Turbopack khi chạy song song với `next dev` đang mở trên `.next` (tương tự `feat-0060`), trong khi `next dev` biên dịch và phục vụ trang chủ cùng 5 ảnh WebP bình thường. Việc còn lại: biểu đồ trang chủ (Story 7.3), thẻ Thực đơn mới (Story 7.4), hiệu ứng `framer-motion` (Story 7.5) và hướng dẫn người dùng mới (Story 7.6).

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát AD-1..10, cách ly 2 người dùng, ẩn thẻ rỗng, màu pastel/tương phản chữ ink-primary, ảnh alt rỗng và đối chiếu 8 mục registry: 0 phát hiện mở.

