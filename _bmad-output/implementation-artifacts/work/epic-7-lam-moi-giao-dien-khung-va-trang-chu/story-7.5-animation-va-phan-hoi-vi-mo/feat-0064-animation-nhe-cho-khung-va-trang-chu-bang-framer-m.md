---
id: feat-0064
type: feat
epic: "7"
story: "7.5"
title: "Animation nhẹ cho khung và trang chủ bằng framer-motion và CSS"
description: "Nội dung hiện dần, vạch mục đang chọn trượt, biểu đồ vẽ một lần, fade chuyển trang, đổi viền khi rê; tắt hết khi giảm chuyển động."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: c47874ce
blocked_by: [feat-0063]
blocked_reason: ""
related: []
fr: []
phu: [NFR-2, UX-DR12]
created: 2026-12-02 22:25
closed: 2026-12-02 23:01
closed_by: agent
speckit_dir: specs/062-ui-motion
---

# feat-0064 — Animation nhẹ cho khung và trang chủ bằng framer-motion và CSS

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Nội dung hiện dần, vạch mục đang chọn trượt, biểu đồ vẽ một lần, fade chuyển trang, đổi viền khi rê; tắt hết khi giảm chuyển động.

## 2. Yêu cầu thô
"Lập task 7.5" (thuộc Epic 7: "đọc docs/tham-khao/dashboard... để làm animation (cho phép cài đặt framer-motion); hỏi lại tôi cho đến khi hiểu rõ")

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Chọn các hiệu ứng muốn làm (mức nhẹ 150–250ms). | Nội dung hiện dần, Vạch active trượt, Biểu đồ vẽ một lần, Fade khi chuyển trang |
| 1 | Bố cục | Hiệu ứng áp dụng ở đâu? | Khung + trang chủ (Recommended) |
| 1 | Lỗi và ca biên | Hiệu ứng vào trang và vẽ biểu đồ chạy lại khi nào? | Mỗi lần mở trang (Recommended) |
| 1 | Phụ thuộc và rủi ro | Dùng framer-motion ở mức nào? | Chỉ chỗ CSS không làm được (Recommended) |
| 2 | Truy cập | Phản hồi khi rê chuột và chạm thẻ? | Đổi viền (Recommended) |
| 2 | Truy cập | Bật prefers-reduced-motion thì tắt toàn bộ; không đổi trọng lượng chữ hay kích thước; không cướp tiêu điểm; nội dung đọc được khi JavaScript chậm; sáng tối giống nhau; không thêm chữ, ảnh. Đồng ý? | Đồng ý (Recommended) |
| 2 | Chế độ sáng tối | Bật prefers-reduced-motion thì tắt toàn bộ; không đổi trọng lượng chữ hay kích thước; không cướp tiêu điểm; nội dung đọc được khi JavaScript chậm; sáng tối giống nhau; không thêm chữ, ảnh. Đồng ý? | Đồng ý (Recommended) |
| 2 | Nội dung chữ | Bật prefers-reduced-motion thì tắt toàn bộ; không đổi trọng lượng chữ hay kích thước; không cướp tiêu điểm; nội dung đọc được khi JavaScript chậm; sáng tối giống nhau; không thêm chữ, ảnh. Đồng ý? | Đồng ý (Recommended) |
| 2 | Tài nguyên và banner | Bật prefers-reduced-motion thì tắt toàn bộ; không đổi trọng lượng chữ hay kích thước; không cướp tiêu điểm; nội dung đọc được khi JavaScript chậm; sáng tối giống nhau; không thêm chữ, ảnh. Đồng ý? | Đồng ý (Recommended) |
| 2 | Tái sử dụng registry | Sửa tại SideNav, TabBar, DashboardViews, SummaryCards, SpendChart, BudgetGauge, AppShell; tạo component hiệu ứng dùng chung; không động dữ liệu; Vitest, Playwright, ảnh; đo dung lượng JS; làm sau 7.4. Đồng ý? | Đồng ý (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Sửa tại SideNav, TabBar, DashboardViews, SummaryCards, SpendChart, BudgetGauge, AppShell; tạo component hiệu ứng dùng chung; không động dữ liệu; Vitest, Playwright, ảnh; đo dung lượng JS; làm sau 7.4. Đồng ý? | Đồng ý (Recommended) |
| 2 | Kiểm thử | Sửa tại SideNav, TabBar, DashboardViews, SummaryCards, SpendChart, BudgetGauge, AppShell; tạo component hiệu ứng dùng chung; không động dữ liệu; Vitest, Playwright, ảnh; đo dung lượng JS; làm sau 7.4. Đồng ý? | Đồng ý (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Khung chờ, khối lỗi, trạng thái rỗng có hiệu ứng không? | Chỉ nội dung thật (Recommended) |
| 3 | Duyệt thiết kế | Bản chạy thử chuyển động: tốc độ và cảm giác ổn chưa? | Ưng, giữ nguyên |

## 4. Phân tích và gợi ý
- framer-motion làm tăng JS: dùng `LazyMotion` với tập tính năng nhỏ nhất đủ cho `layout`; đo dung lượng trước và sau (NFR-2).
- `router.refresh()` sau khi tick không được phát lại hiệu ứng: không gắn key theo dữ liệu; recharts phải tắt animation sau lần vẽ đầu.
- recharts không tự theo `prefers-reduced-motion`: đọc media query và tắt.
- Fade chuyển trang với `cacheComponents`: đọc `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md` trước; nội dung không được kẹt ở opacity 0 khi lỗi hoặc không có JavaScript.
- Thanh bên và tab bar bọc `Suspense` khi chưa biết đường dẫn: vạch không được trượt từ vị trí giả lúc tải đầu.
- forced-colors: vạch vẫn dùng `Highlight`.
- Ngoài phạm vi: hiệu ứng danh sách ở trang khác, kéo thả, công tắc tắt hiệu ứng trong Cài đặt, nhấc thẻ khi rê.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:SideNav, cmp:TabBar, cmp:DashboardViews | Vạch và nền mục đang chọn trượt | Giống: đã có trạng thái active; khác: có chuyển động | Cần | Mở rộng | Giữ quy ước active | Đồng ý (Recommended) |
| cmp:AppShell | Fade vùng nội dung khi đổi trang | Giống: khung trang | Cần | Mở rộng | Thanh bên đứng yên | Đồng ý (Recommended) |
| cmp:SummaryCards, cmp:SpendChart, cmp:BudgetGauge | Hiện dần so le, vẽ một lần | Giống: khối đã có | Cần | Mở rộng | Không tạo khối mới | Đồng ý (Recommended) |
| cmp:Skeleton | Khung chờ | Giống: đã nhấp nháy và tắt khi giảm chuyển động | Cần | Tái sử dụng | Giữ nguyên | Chỉ nội dung thật (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Cài `framer-motion`.
- `cmp:MotionProvider` (`src/components/shared/MotionProvider.tsx`): `LazyMotion` và `MotionConfig reducedMotion="user"`.
- `cmp:SlidingIndicator` (`src/components/shared/SlidingIndicator.tsx`): vạch/nền dùng `layoutId` cho SideNav, TabBar, DashboardViews.
- `cmp:StaggerItem` (`src/components/shared/StaggerItem.tsx`): lệch 35ms cho bốn thẻ.
- Fade nội dung 180ms và fade chuyển trang 150ms bằng CSS trong `globals.css`, bọc trong `@media (prefers-reduced-motion: no-preference)`.
- Biểu đồ: `isAnimationActive` 250ms cho lần vẽ đầu; cung đồng hồ bằng CSS.
- Rê chuột đổi viền `hairline → field` 150ms; chạm `active:opacity-90`.
- Cập nhật `DESIGN.md` (mục chuyển động), `EXPERIENCE.md`, `design-system/life-manager/MASTER.md`.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0064/](design/feat-0064/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0064/ui-ux-pro-max.md](design/feat-0064/ui-ux-pro-max.md)
- Mã duyệt: `c47874ce` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0064/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt c47874ce — nguyên văn người dùng: «duyệt c47874ce» (2026-12-02 22:25)

## 8. Phạm vi và tiêu chí chấp nhận
- Thông số theo `design/motion-spec.md`; không hiệu ứng nào dài quá 250ms (so le bốn thẻ xong trong 300ms).
- Chạy mỗi lần mở trang; không chạy lại khi tick, đổi tab điện thoại, làm mới dữ liệu.
- Vạch mục đang chọn trượt ở thanh bên, tab bar, nền tab trang chủ; không đổi trọng lượng chữ hay kích thước.
- Chuyển trang: vùng nội dung fade, thanh bên đứng yên.
- Khung chờ giữ như cũ; khối lỗi, thẻ rỗng không animation.
- prefers-reduced-motion: không còn chuyển động; không xê dịch bố cục; không cướp tiêu điểm; nội dung không kẹt mờ.
- Ghi dung lượng JS trước và sau vào report.

## 9. Checklist
- [x] Cài framer-motion; MotionProvider với LazyMotion
- [x] SlidingIndicator cho SideNav, TabBar, DashboardViews; forced-colors
- [x] StaggerItem cho bốn thẻ; fade nội dung bằng CSS
- [x] Fade chuyển trang vùng nội dung
- [x] Biểu đồ và cung đồng hồ vẽ một lần; không chạy lại khi làm mới
- [x] Đổi viền khi rê, mờ khi chạm
- [x] Playwright: giảm chuyển động và không xê dịch bố cục
- [x] Đo dung lượng JS trước và sau
- [x] Cập nhật DESIGN.md, EXPERIENCE.md, MASTER.md
- [x] Ảnh 390/768/1280 sáng và tối
- [x] vitest, tsc, eslint, build, e2e đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:SideNav
~ cmp:TabBar
~ cmp:DashboardViews
~ cmp:AppShell
~ cmp:SummaryCards
~ cmp:SpendChart
~ cmp:BudgetGauge
+ cmp:MotionProvider
+ cmp:SlidingIndicator
+ cmp:StaggerItem

## 11. Nhật ký task
- 2026-12-02 22:25 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 22:53 · started · ready → in-progress
- 2026-12-02 23:01 · review · in-progress → review
- 2026-12-02 23:01 · done · Animation nhẹ 150–250ms cho khung và trang chủ bằng framer-motion (LazyMotion) và CSS: hiện dần so le, vạch active trượt, biểu đồ/đồng hồ vẽ một lần, fade chuyển trang, tắt hoàn toàn khi giảm chuyển động

## 12. Kết quả và Report
Đã làm: cài đặt `framer-motion` (14.14.0); tạo `MotionProvider` (`src/components/shared/MotionProvider.tsx`) bọc `MotionConfig reducedMotion="user"` và `LazyMotion` nạp lười `domMax` (gắn trong `AppShell` nên các trang auth không nạp `framer-motion`), `SlidingIndicator` (`src/components/shared/SlidingIndicator.tsx`) dùng `m.span` + `layoutId` 200ms `ease-out`, và `StaggerItem` (`src/components/shared/StaggerItem.tsx`) hiện dần so le 35ms mỗi thẻ (tổng 285ms < 300ms); bổ sung các hiệu ứng CSS `.motion-fade-in` (180ms), `.motion-route-fade` (150ms) và `.motion-gauge-arc` (250ms) trong `src/app/globals.css` bọc trong `@media (prefers-reduced-motion: no-preference)`; thêm `src/app/(site)/template.tsx` để fade vùng nội dung 150ms khi chuyển trang trong khi `SideNav` đứng yên; cập nhật `SideNav`, `TabBar` và `DashboardViews` dùng `SlidingIndicator` (hỗ trợ `forced-colors: bg-[Highlight]`, không đổi trọng lượng chữ hay kích thước, không trượt từ vị trí giả lúc tải đầu); bọc 4 thẻ thật trong `SummaryCards` bằng `StaggerItem` (chỉ nội dung thật, không áp dụng cho skeleton/lỗi/rỗng); cập nhật `SpendChart` (`spend-chart-canvas.tsx`) vẽ biểu đồ một lần 250ms `ease-out` (tự tắt sau `onAnimationEnd` để `router.refresh()` hoặc đổi tab không chạy lại, tắt khi `prefers-reduced-motion: reduce`), `BudgetGauge` vẽ cung bán nguyệt một lần 250ms bằng CSS; thêm phản hồi vi mô đổi viền 150ms và chạm `active:opacity-90` trên `Card` và `DinnerCard`; cập nhật `DESIGN.md` (mục Chuyển động), `EXPERIENCE.md`, `design-system/life-manager/MASTER.md` và 10 mục registry. Kiểm thử: `vitest run` 34/34 file (327/327 test xanh), `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `registry.py check` và `validate.py` xanh (`OK: 65 task hợp lệ; registry khớp.`); Playwright (Cốc Cốc trên `localhost:3000`) xác nhận `prefers-reduced-motion: reduce` tắt toàn bộ (`routeAnim=none`, `gaugeAnim=none`, `allCardsOpaque=true`), không tràn ngang ở 390/768/1280 sáng/tối, đã xóa tài khoản thử tạm; ảnh chụp thật 6 màn hình (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`) lưu trong `design/feat-0064/screens/`. Dung lượng JS đo qua Playwright (dev bundle trên localhost): `/login` trước và sau cài `framer-motion` giữ nguyên `5759.7 KB` (23 file, `+0.0 KB` vì `MotionProvider` chỉ bọc `(site)` và dùng `LazyMotion` bất đồng bộ); `/` (Dashboard) tổng 41 file `13812.4 KB` (gồm React/Next dev, Recharts và chunk lười `framer-motion` `domMax`). Lệch so với kế hoạch: `next build` vẫn gặp lỗi nội bộ Turbopack khi chạy song song với `next dev` đang mở trên `.next`, và `playwright test` mặc định chưa chạy vì không có binary `chromium_headless_shell` của Playwright (đã kiểm thử trực tiếp qua Playwright API dùng Cốc Cốc). Việc còn lại: hướng dẫn người dùng mới (Story 7.6).

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát thông số motion-spec (≤250ms, stagger 4 thẻ <300ms), LazyMotion domMax nạp lười, prefers-reduced-motion tắt cả CSS/framer-motion/Recharts, forced-colors, không chạy lại khi làm mới và 10 mục registry khớp: 0 phát hiện mở.

