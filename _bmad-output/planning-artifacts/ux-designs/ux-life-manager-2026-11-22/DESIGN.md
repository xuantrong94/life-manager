---
name: Life Manager
description: Dashboard đời sống cá nhân tiếng Việt, pastel dịu, thẻ bo tròn kiểu Notion, thiết kế cho điện thoại trước.
status: draft
created: 2026-11-22
updated: 2026-12-08
colors:
  surface-base: '#FFFFFF'
  surface-subtle: '#F7F7F5'
  ink-primary: '#2B2A28'
  ink-secondary: '#6F6B65'
  ink-disabled: '#B9B5AE'
  border-hairline: '#EAE8E4'
  border-field: '#928D85'
  accent: '#3F7D58'
  on-accent: '#FFFFFF'
  danger: '#C8423B'
  today: '#D6453D'
  card-blue: '#E6F1F8'
  card-green: '#E7F2EA'
  card-purple: '#EFEAF6'
  card-pink: '#FBEAF0'
  card-orange: '#FCEBDD'
  card-yellow: '#FBF3D8'
  ink-blue: '#2F6B96'
  ink-green: '#3F7D58'
  ink-purple: '#6B53A0'
  ink-pink: '#B5416F'
  ink-orange: '#B8611F'
  ink-yellow: '#8A6D12'
  surface-base-dark: '#1B1B1A'
  surface-subtle-dark: '#242423'
  ink-primary-dark: '#F1EFEB'
  ink-secondary-dark: '#A8A39B'
  border-hairline-dark: '#34332F'
  accent-dark: '#7CC096'
  border-field-dark: '#77736B'
  danger-dark: '#E8736C'
  on-accent-dark: '#10231A'
  card-blue-dark: '#1F2D38'
  card-green-dark: '#1F2E25'
  card-purple-dark: '#2A2434'
  card-pink-dark: '#352230'
  card-orange-dark: '#35281D'
  card-yellow-dark: '#332D18'
  ink-yellow-dark: '#E8C75A'
typography:
  display:
    fontFamily: Be Vietnam Pro
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  meta:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  number:
    fontFamily: Be Vietnam Pro
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.2
    fontVariantNumeric: tabular-nums
rounded:
  sm: 8px
  md: 16px
  lg: 24px
  pill: 999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
components:
  card:
    rounded: '{rounded.md}'
    padding: '{spacing.4}'
  chip:
    rounded: '{rounded.pill}'
    height: 32px
  progress-bar:
    height: 6px
    rounded: '{rounded.pill}'
  tab-bar:
    height: 64px
  button-primary:
    rounded: '{rounded.pill}'
    minHeight: 36px (< 640px) / 44px (>= 640px)
---

## Brand & Style

Life Manager giống một cuốn sổ tay đẹp trên điện thoại: yên tĩnh, nhiều khoảng trắng, màu pastel nhẹ để mỗi khu vực có "gương mặt" riêng mà không gây rối. Tham chiếu trực tiếp là ảnh dashboard mẫu (`docs/tham-khao/dashboard.webp`): thẻ bo tròn tô nền pastel, tiêu đề đậm kèm biểu tượng, dòng mô tả nhỏ, số liệu nổi bật, thanh tiến độ mỏng.

Giọng điệu thân thiện, gần gũi, tiếng Việt tự nhiên ("Chào buổi trưa", "5/13 việc đã xong"). Không gamification ồn ào, không huy hiệu hay hiệu ứng thưởng.

## Colors

Nền trắng (`surface-base`) và xám rất nhạt (`surface-subtle`) làm khung; **màu sắc chỉ đến từ thẻ pastel** gắn với khu vực:
- **Xanh dương** — Lịch (và Social nếu sau này thêm).
- **Xanh lá** — Thu chi, Thực đơn.
- **Tím** — Thói quen (Học tập).
- **Cam** — Thói quen (Viết/Đọc) và Sale/nhắc.
- **Vàng** — Du lịch/Chuyến đi (sau này).
- **Hồng** — Ghi chú.
Mỗi màu có cặp *nền pastel* (`card-*`) và *chữ/đường nhấn* đậm hơn (`ink-*`) dùng cho tiêu đề tagline và thanh tiến độ; chữ trên nền pastel luôn là `ink-primary` hoặc `ink-*` đạt tương phản AA.
- **Đỏ hôm nay (`today`)** chỉ dùng cho dấu ngày hôm nay trên lịch; **đỏ cảnh báo (`danger`)** cho vượt ngân sách và quá hạn.
- Chế độ tối dùng bộ `*-dark` tương ứng; nền pastel chuyển thành các sắc trầm cùng tông.

Tránh: gradient, đổ bóng đậm, dùng màu khu vực cho mục đích khác khu vực của nó.

## Typography

Một họ chữ duy nhất: **Be Vietnam Pro** (hỗ trợ dấu tiếng Việt tốt). Cỡ chữ nội dung tối thiểu 16px trên điện thoại (tránh trình duyệt iOS tự phóng to khi nhập). Số liệu tiền, giờ dùng `tabular-nums` để cột số thẳng hàng. Tiêu đề trang dùng `display` (chữ "All in one"), tiêu đề thẻ dùng `title`, mô tả dùng `meta` màu `ink-secondary`.

Nội dung tiếng Việt thường dài hơn tiếng Anh: không cắt cứng chiều rộng nhãn, cho phép xuống dòng hai dòng ở thẻ.

## Layout & Spacing

Thang 4 / 8 / 12 / 16 / 24 / 32. **Thiết kế từ 375px trở lên** rồi mở rộng:
- Điện thoại (< 768px): một cột nội dung, lề 16px; thanh đầu dính (logo, ngày ngắn, tìm kiếm, Sáng/Tối, avatar mở ngăn kéo tài khoản); thanh tab dưới cố định và nút "+" tròn nổi.
- Tablet (768–1023px): thanh bên gọn cố định 72px (chỉ biểu tượng kèm tooltip và nhãn trợ năng); thanh trên có ngày và nút tìm kiếm; nút "+" tròn nổi; lưới Thẻ 3 cột.
- Desktop (≥ 1024px): thanh bên trái 240px thu gọn được còn 72px (lưu cookie, gồm 7 khu vực, nhóm Tiện ích, Cài đặt, nút Sáng/Tối, thẻ tài khoản có email và menu Đăng xuất); thanh trên có ngày, lối vào tìm kiếm và nút "Thêm nhanh"; lưới Thẻ 5 cột.
Chừa vùng an toàn (safe-area) cho thanh tab dưới trên iPhone. Nội dung chính không bao giờ bị nút "+" nổi che.

## Elevation & Depth

Gần như phẳng: thẻ phân biệt bằng nền pastel + viền hairline 1px, không đổ bóng. Chỉ bottom sheet, menu "+" và hộp thoại có bóng mờ nhẹ và lớp phủ tối 40%.

## Shapes

Thẻ `rounded.md` (16px); chip, nút chính, thanh tiến độ dạng viên thuốc (`pill`); ô lịch và ô nhập `rounded.sm` (8px). Biểu tượng nét mảnh một họ (lucide), emoji chỉ dùng trong nội dung người dùng nhập. Ngoại lệ: icon có trạng thái động dùng bộ nét riêng `src/components/shared/motion-icons/` (lưới 24px, nét 1.75 `currentColor`, đầu và góc bo tròn) để đứng cạnh lucide không lệch; xem mục "SVG animation vi mô".

## Components

- **Card (Thẻ tổng quan):** nền pastel theo khu vực (Thu chi `card-green`, Việc hôm nay `card-blue`, Học tập `card-purple`, Đọc sách & Nhắc `card-orange`), tiêu đề bên trái + biểu tượng màu `ink-*` bên phải, số liệu chính `number` (`tabular-nums`), thanh tiến độ 6px kèm nhãn chữ (`ink-primary`, vượt ngân sách đổi `danger` và đậm). Toàn thẻ là vùng chạm; trên Dashboard, thẻ rỗng trong hàng 4 thẻ chỉ số được ẩn sau khi tải xong.
- **Nhóm chọn một:** theo mục "Nhóm chọn một".
- **Chip / Pill lọc:** cao 32px (vùng chạm mở rộng tới 36px dưới 640px, 44px từ 640px), chấm màu + nhãn; trạng thái bật theo mục "Trạng thái active".
- **Progress bar:** cao 6px, nền `border-hairline`, phần đã đạt màu `ink-*`; chuyển `danger` khi vượt ngân sách.
- **Checkbox Việc:** hộp 24px dựng trên shadcn `checkbox` trong vùng chạm 36px dưới 640px / 44px từ 640px; trên Dashboard nhãn giờ, thời lượng, thẻ ("30 phút", "17:30", "Routine", "Cả ngày") nằm bên phải; dòng hóa đơn dùng `PaidBadge` (hóa đơn có huy hiệu, đã trả thì tô `accent` và vẽ ✓) + nhãn `Hóa đơn · Chưa trả` / `Hóa đơn · Đã trả` mở `/finance?tab=bills`.
- **Ô lịch:** ô vuông trong lưới 7 cột; ngày hôm nay có nền `accent`; ngày ngoài tháng (`!inMonth`) làm nhạt với nền `surface-subtle` và chữ `ink-secondary`; Sự kiện là chấm tròn (`ink-blue`), Hóa đơn là chấm vuông (`ink-orange`) để phân biệt ngoài màu sắc.
- **Tab bar dưới:** 5 mục (Trang chủ, Lịch, To-do, Thu chi, Thêm) + nút "+" tròn nổi nằm giữa/cạnh; mục đang chọn tô `accent` và có vạch chỉ báo (xem "Trạng thái active").
- **Bottom sheet:** biểu mẫu thêm/sửa trượt từ dưới lên, có tay nắm kéo, nút chính dính đáy.
- **Ô nhập thông minh (phiên bản 3):** ô nhập một đến ba dòng ở đầu menu "+", nút micro và nút gửi dạng biểu tượng nằm cạnh (cỡ theo quy ước control: 36px dưới 640px, 44px từ 640px); khi đang nghe nút micro tô `accent` kèm chữ trạng thái, không chỉ đổi màu.
- **Tóm tắt kết quả:** danh sách viền hairline, mỗi mục có biểu tượng loại, dòng chính và dòng phụ; mục chưa ghi có nhãn chữ "Chưa ghi" kèm lý do, không chỉ đổi màu; "Hoàn tác" và liên kết tới khu vực là liên kết chữ.
- **Biểu đồ & Đồng hồ ngân sách (Dashboard):** biểu đồ vùng chi cộng dồn Tuần/Tháng (dựng trên shadcn `chart` / Recharts, tải lười, tắt animation, đường hạn mức nét đứt `border-field` kèm chữ, vượt đổi `danger`, có bảng ẩn trợ năng) kết hợp đồng hồ bán nguyệt ngân sách tháng 2 mức (`Trong hạn mức` / `Vượt ngân sách`); desktop 8/4 ngay dưới hàng thẻ, dưới 1024px một cột; ẩn cả hàng khi người dùng chưa từng có giao dịch và chưa đặt ngân sách.
- **Trạng thái rỗng:** biểu tượng nhỏ + một câu thân thiện + nút hành động chính.
- **Phản hồi thao tác (feat-0092, thay toast):** không dùng toast nổi. Mỗi trang có `FeedbackSlot` giữ chỗ 36px ngay dưới tiêu đề; Sheet đang mở có khe riêng phía trên chân Sheet (ưu tiên hơn khe trang); khung có khe dự phòng không giữ chỗ cho trang chưa có khe. Mỗi lúc một dòng `InlineFeedback` dạng viên thuốc (glyph SVG tự vẽ + câu + nút hành động nếu có), mới thay cũ; 4 giây, có Hoàn tác thì 6 giây với vòng đếm ngược `CountdownRing`; rê chuột/focus thì tạm dừng; chuyển trang thì phản hồi đi theo. Glyph theo loại: Đã lưu/Đã thêm/Đã cập nhật/Đã sao chép/Đã hoàn tác (`accent`), Đã xóa và Thông tin (`ink-primary`), Lỗi (`danger`, viền `danger`, `role="alert"`), Mất mạng (`ink-secondary`, `role="alert"`). Nút Lưu của Sheet dùng `SaveButtonLabel` (Lưu → Đang lưu → Thử lại, bề rộng không đổi). Hàng Việc và Giao dịch vừa thêm/sửa, cùng thẻ Ghi chú vừa Hoàn tác, nháy nền `accent` 12% (`data-row-state`); hàng đang xóa thu gọn và `inert` trong lúc chờ máy chủ, xóa lỗi thì hiện lại. Khe đã cuộn khuất khỏi màn hình thì phản hồi nổi lên trên tab bar và nút "+" (từ 768px ở dưới giữa) để vẫn thấy và bấm được Hoàn tác. Vòng đếm ngược chỉ có ở Hoàn tác và chạy tiếp khi phản hồi đổi khe. Vùng live cố định trong khe đọc mỗi phản hồi một lần. Skeleton giữ khối 36px cùng vị trí. Nút hành động trong viên phản hồi là `<button>` thuần của thư viện `motion-icons` (ngoại lệ AD-10: thư viện độc lập để chạy được ở trang demo không có shadcn/Tailwind), vùng chạm 36px dưới 640px, 44px từ 640px.

### Trạng thái active

Áp dụng toàn dự án.

- **Tab và chip dạng viên thuốc** (gồm cả chip chọn giá trị trong bottom sheet): active dùng nền `accent` đặc, viền `accent`, chữ và biểu tượng `on-accent`.
- **Không** thêm dấu ✓; **không** đổi font-weight, độ dày viền, padding hay thêm/bớt biểu tượng giữa hai trạng thái. Chỉ đổi màu, nên không xê dịch bố cục.
- Vẫn khai trạng thái cho trình đọc màn hình bằng `aria-pressed`, `aria-selected` hoặc `aria-current`.
- **Chấm màu** trên chip active có vòng viền `on-accent` vẽ không chiếm chỗ (ví dụ `ring`).
- **Thanh tab dưới:** mục đang chọn đổi màu chữ và biểu tượng sang `accent`, kèm một vạch chỉ báo ngắn màu `accent` ở mép trên của mục, vẽ chồng không chiếm chỗ. Vạch là dấu hiệu ngoài sắc màu chữ (`accent` và `ink-secondary` gần cùng độ sáng).
- **Thanh bên:** mục menu, nút giao diện, khung tài khoản và mục trong ngăn kéo bo góc 8px (`rounded-control`); giữ nền nhạt, kèm vạch `accent` ở mép trái mục đang chọn, vẽ chồng không chiếm chỗ, để phân biệt với mục đang rê chuột. Thanh tab dưới và thanh bên đều không đổi font-weight.
- **Focus bàn phím:** vòng focus `accent` cách mép phần tử một khoảng (ring offset màu nền), để không chìm vào nền `accent`; hàng cuộn ngang chừa chỗ cho vòng.
- **Tương phản cao (`forced-colors`):** mục đang chọn dùng màu hệ thống `Highlight` / `HighlightText`; vạch chỉ báo dùng `Highlight`.
- Chip active cùng màu nút chính nhưng không tính là nút chính thứ hai; phân biệt bằng kích thước và vị trí.
- Không thuộc quy tắc này: checkbox Việc, checkbox bộ lọc loại Mục lịch trên `/calendar`, biểu tượng trên nút hành động, ô ngày đang chọn trên lịch.

### Nhóm chọn một

Áp dụng cho nhóm **chọn một có danh sách cố định**: thanh chuyển trang trong một khu vực và lựa chọn trong biểu mẫu. Dùng `SegmentedNav` (link, `aria-current`) hoặc `SegmentedField` (radio) ở `components/shared/Segmented.tsx`.

- **Màn dưới 768px:** từ 5 mục là **dropdown có nhãn**; 2–4 mục vừa một hàng là **tabs**, tràn thì **lưới có icon**.
- **Từ 768px:** vừa một hàng thì tabs với mọi số mục, không vừa thì theo quy tắc trên.
- **Tabs (theo Tabs của shadcn):** khung `surface-subtle` viền `border-hairline`; khung và mục **bo tròn hẳn** như nút (khung dùng bán kính `1.375rem` dưới 640px / `1.75rem` từ 640px, nên khi xuống dòng ở chữ to thì thành khung bo lớn); mục cao ≥ 36px dưới 640px / ≥ 44px từ 640px, không viền riêng. Tabs có nội dung riêng dùng `components/ui/tabs.tsx`. Mục chọn nền `accent` đặc, chữ `on-accent`; không ✓, không đổi độ đậm.
- **Lưới:** cùng màu; khung bo 14px, ô bo 10px (không bo tròn hẳn); icon Lucide trên, nhãn dưới (được xuống dòng); 3 mục dùng 3 cột khi đủ chỗ, còn lại 2 cột; quá hẹp thì 1 cột.
- **Dropdown:** nút cao ≥ 48px hiện icon và giá trị đang chọn, luôn có nhãn nhìn thấy; trong danh sách mục đang chọn có dấu ✓.
- Mỗi mục phải khai icon Lucide hợp nghĩa. Lỗi: viền `danger` quanh khung hoặc nút, kèm câu lỗi bên dưới.
- Vẫn dùng **chip** cho: danh sách người dùng tự thêm (Danh mục, Ví), chọn nhiều, bật/tắt, lọc thư viện, thẻ, gợi ý nhập, chọn màu.
- **Ngoại lệ (feat-0090):** bộ lọc hiển thị loại Mục lịch trên `/calendar` dùng nhóm checkbox (`fieldset` + `legend` "Hiển thị:", shadcn `Checkbox` 20px + nhãn, hàng chạm ≥ 44px) thay vì chip, vì hai chip cùng bật mặc định dễ bị hiểu là nút hành động.

### Chữ trên tab, chip, nút

- Luôn một dòng (`white-space: nowrap`), trừ nhãn trong lưới của nhóm chọn một.
- Thiếu chỗ: hàng tab/chip cuộn ngang, hoặc cả phần tử xuống hàng. Không cắt bằng "…", không làm cả trang cuộn ngang. Nhãn nút quá dài thì viết ngắn lại.
- Kiểm ở 375px và khi chữ to 200%.
- **Ngoại lệ:** nhãn thanh tab dưới và thanh bên thu gọn được xuống dòng.
- Nội dung thẻ và danh sách vẫn được xuống dòng. Thẻ hoặc hàng danh sách bấm được không tính là nút.

## Do's and Don'ts

### Chuyển động (Motion)
- **Nguyên tắc:** nhẹ, nhanh (150–250ms `ease-out`), không đổi trọng lượng chữ hay kích thước, không nhấc thẻ khi rê chuột, chỉ chạy trên nội dung thật (khung chờ, khối lỗi, trạng thái rỗng không thêm animation).
- **Thông số:** nội dung hiện dần 180ms (CSS), 4 thẻ chỉ số so le 35ms (tổng < 300ms, `StaggerItem`), vạch/nền active trượt 200ms (`SlidingIndicator` dùng `layoutId` cho `SideNav`, `TabBar`, `DashboardViews`), đường biểu đồ và cung đồng hồ (`GaugeArc`, `data-intro`) vẽ một lần 250ms mỗi lần mở trang, fade vùng nội dung khi chuyển trang 150ms (thanh bên đứng yên), rê chuột đổi viền `hairline → field` 150ms và chạm `active:opacity-90`.
- **SVG animation vi mô (feat-0091):** icon có trạng thái dùng `motion-icons`, token `--lm-svg-fast` 150ms (màu, nền), `--lm-svg-base` 200ms (vẽ nét, xoay), `--lm-svg-slow` 250ms (vòng tiến độ, đồng hồ, làm mới), `--lm-svg-spin` 800ms (vòng quay chờ), `--lm-svg-twinkle` 1200ms; easing `--lm-svg-ease` = `cubic-bezier(0.2, 0.7, 0.3, 1)` (dạng ease-out). Vị trí: ✓ tự vẽ của mọi checkbox shadcn (`CheckTick`); vòng tiến độ Kỳ trên nút ghi nhận chính của hàng Thói quen Hôm nay (`ProgressRing`, có ở cả hai trạng thái của nút); huy hiệu hóa đơn đã trả (`PaidBadge`); cung đồng hồ ngân sách (`GaugeArc`); nút "+" xoay thành × khi mở menu (`PlusClose`); Sáng ↔ Tối (`SunMoon`); trạng thái lưu Ghi chú (`SaveStatus`); "Câu khác" xoay một vòng (`RefreshSpin`); chevron mở rộng xoay theo `data-state`/`aria-expanded`/`details[open]` (`ChevronToggle`); ghim và ẩn/hiện vẽ vạch chéo (`PinIcon`, `EyeIcon`); AI đang chạy (`SparklesBusy`); chờ thao tác dùng `Spinner` chung (không dùng `Loader2` + `animate-spin`). Chỉ ba thứ được lặp, và chỉ trong lúc chờ: `Spinner`, cung "đang lưu" của `SaveStatus`, `SparklesBusy` khi AI đang chạy. `Spinner` tự viết thay cho `spinner` của shadcn vì bản shadcn là `Loader2` + `animate-spin` (không tôn trọng token, nét lucide). Trạng thái lấy từ props nên lỗi/Hoàn tác chạy ngược; SVG `aria-hidden`, nhãn đặt trên nút; khung icon cố định, không xê dịch bố cục. Không dùng cho trang lỗi, khung chờ, trạng thái rỗng; không hiệu ứng thưởng.
- **Giảm chuyển động:** khi bật `prefers-reduced-motion: reduce`, toàn bộ CSS (`@media (prefers-reduced-motion: no-preference)`), `MotionConfig reducedMotion="user"` và Recharts tắt hoàn toàn; icon động hiện ngay trạng thái cuối, `Spinner` đứng yên; không xê dịch bố cục, nội dung không kẹt ở `opacity: 0`.

**Nên:** dùng đúng màu khu vực; giữ một hành động chính mỗi màn hình; hiển thị tiền bằng định dạng VND thống nhất; để khoảng trắng rộng rãi; hiển thị trạng thái tải bằng skeleton theo EXPERIENCE.md, mục "Skeleton".

**Không nên:** dùng hover làm cách duy nhất để hiện thông tin; đặt hai nút chính cùng lúc; dùng màu đỏ cho thứ không phải cảnh báo/hôm nay; cắt chữ tiếng Việt trong thẻ và danh sách bằng dấu "…" khi còn chỗ xuống dòng (tab, chip, nút: xem "Chữ trên tab, chip, nút"); dùng cỡ chữ dưới 13px.
