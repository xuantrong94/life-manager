---
name: Life Manager
description: Dashboard đời sống cá nhân tiếng Việt, pastel dịu, thẻ bo tròn kiểu Notion, thiết kế cho điện thoại trước.
status: draft
created: 2026-11-22
updated: 2026-11-30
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
    minHeight: 44px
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
- Điện thoại (< 640px): một cột nội dung, lề 16px; Thẻ tổng quan lưới 2 cột; thanh tab dưới cố định.
- Tablet (640–1023px): lưới Thẻ 3 cột; thanh tab dưới hoặc thanh bên thu gọn.
- Desktop (≥ 1024px): thanh bên trái; lưới Thẻ 5 cột; hàng dưới là Lịch (trái) + To-do (phải) như ảnh mẫu.
Chừa vùng an toàn (safe-area) cho thanh tab dưới trên iPhone. Nội dung chính không bao giờ bị nút "+" nổi che.

## Elevation & Depth

Gần như phẳng: thẻ phân biệt bằng nền pastel + viền hairline 1px, không đổ bóng. Chỉ bottom sheet, menu "+" và hộp thoại có bóng mờ nhẹ và lớp phủ tối 40%.

## Shapes

Thẻ `rounded.md` (16px); chip, nút chính, thanh tiến độ dạng viên thuốc (`pill`); ô lịch và ô nhập `rounded.sm` (8px). Biểu tượng nét mảnh một họ (lucide), emoji chỉ dùng trong nội dung người dùng nhập.

## Components

- **Card (Thẻ tổng quan):** nền pastel theo khu vực, tiêu đề `title` kèm biểu tượng, tagline `meta` màu `ink-*`, một số liệu chính `number`, thanh tiến độ tùy chọn, dòng phụ `meta`. Toàn thẻ là vùng chạm.
- **Nhóm chọn một:** theo mục "Nhóm chọn một".
- **Chip / Pill lọc:** cao 32px (vùng chạm mở rộng tới 44px), chấm màu + nhãn; trạng thái bật theo mục "Trạng thái active".
- **Progress bar:** cao 6px, nền `border-hairline`, phần đã đạt màu `ink-*`; chuyển `danger` khi vượt ngân sách.
- **Checkbox Việc:** hộp 24px trong vùng chạm 44px; chip thời lượng ("30 phút") và chip giờ + thẻ ("13:30 · Routine") ở bên phải.
- **Ô lịch:** ô vuông trong lưới 7 cột; ngày hôm nay có vòng tròn `today`; mục lịch là chấm màu trên điện thoại, là nhãn chữ ở desktop; "+N" khi quá nhiều.
- **Tab bar dưới:** 5 mục (Trang chủ, Lịch, To-do, Thu chi, Thêm) + nút "+" tròn nổi nằm giữa/cạnh; mục đang chọn tô `accent` và có vạch chỉ báo (xem "Trạng thái active").
- **Bottom sheet:** biểu mẫu thêm/sửa trượt từ dưới lên, có tay nắm kéo, nút chính dính đáy.
- **Trạng thái rỗng:** biểu tượng nhỏ + một câu thân thiện + nút hành động chính.

### Trạng thái active

Áp dụng toàn dự án.

- **Tab và chip dạng viên thuốc** (gồm cả chip chọn giá trị trong bottom sheet): active dùng nền `accent` đặc, viền `accent`, chữ và biểu tượng `on-accent`.
- **Không** thêm dấu ✓; **không** đổi font-weight, độ dày viền, padding hay thêm/bớt biểu tượng giữa hai trạng thái. Chỉ đổi màu, nên không xê dịch bố cục.
- Vẫn khai trạng thái cho trình đọc màn hình bằng `aria-pressed`, `aria-selected` hoặc `aria-current`.
- **Chấm màu** trên chip active có vòng viền `on-accent` vẽ không chiếm chỗ (ví dụ `ring`).
- **Thanh tab dưới:** mục đang chọn đổi màu chữ và biểu tượng sang `accent`, kèm một vạch chỉ báo ngắn màu `accent` ở mép trên của mục, vẽ chồng không chiếm chỗ. Vạch là dấu hiệu ngoài sắc màu chữ (`accent` và `ink-secondary` gần cùng độ sáng).
- **Thanh bên:** giữ nền nhạt, kèm vạch `accent` ở mép trái mục đang chọn, vẽ chồng không chiếm chỗ, để phân biệt với mục đang rê chuột. Thanh tab dưới và thanh bên đều không đổi font-weight.
- **Focus bàn phím:** vòng focus `accent` cách mép phần tử một khoảng (ring offset màu nền), để không chìm vào nền `accent`; hàng cuộn ngang chừa chỗ cho vòng.
- **Tương phản cao (`forced-colors`):** mục đang chọn dùng màu hệ thống `Highlight` / `HighlightText`; vạch chỉ báo dùng `Highlight`.
- Chip active cùng màu nút chính nhưng không tính là nút chính thứ hai; phân biệt bằng kích thước và vị trí.
- Không thuộc quy tắc này: checkbox Việc, biểu tượng trên nút hành động, ô ngày đang chọn trên lịch.

### Nhóm chọn một

Áp dụng cho nhóm **chọn một có danh sách cố định**: thanh chuyển trang trong một khu vực và lựa chọn trong biểu mẫu. Dùng `SegmentedNav` (link, `aria-current`) hoặc `SegmentedField` (radio) ở `components/shared/Segmented.tsx`.

- **Màn dưới 768px:** từ 5 mục là **dropdown có nhãn**; 2–4 mục vừa một hàng là **tabs**, tràn thì **lưới có icon**.
- **Từ 768px:** vừa một hàng thì tabs với mọi số mục, không vừa thì theo quy tắc trên.
- **Tabs (theo Tabs của shadcn):** khung `surface-subtle` viền `border-hairline`; khung và mục **bo tròn hẳn** như nút (khung dùng bán kính `1.75rem`, nên khi xuống dòng ở chữ to thì thành khung bo lớn); mục cao ≥ 44px, không viền riêng. Tabs có nội dung riêng dùng `components/ui/tabs.tsx`. Mục chọn nền `accent` đặc, chữ `on-accent`; không ✓, không đổi độ đậm.
- **Lưới:** cùng màu; khung bo 14px, ô bo 10px (không bo tròn hẳn); icon Lucide trên, nhãn dưới (được xuống dòng); 3 mục dùng 3 cột khi đủ chỗ, còn lại 2 cột; quá hẹp thì 1 cột.
- **Dropdown:** nút cao ≥ 48px hiện icon và giá trị đang chọn, luôn có nhãn nhìn thấy; trong danh sách mục đang chọn có dấu ✓.
- Mỗi mục phải khai icon Lucide hợp nghĩa. Lỗi: viền `danger` quanh khung hoặc nút, kèm câu lỗi bên dưới.
- Vẫn dùng **chip** cho: danh sách người dùng tự thêm (Danh mục, Ví), chọn nhiều, bật/tắt, lọc thư viện, thẻ, gợi ý nhập, chọn màu.

### Chữ trên tab, chip, nút

- Luôn một dòng (`white-space: nowrap`), trừ nhãn trong lưới của nhóm chọn một.
- Thiếu chỗ: hàng tab/chip cuộn ngang, hoặc cả phần tử xuống hàng. Không cắt bằng "…", không làm cả trang cuộn ngang. Nhãn nút quá dài thì viết ngắn lại.
- Kiểm ở 375px và khi chữ to 200%.
- **Ngoại lệ:** nhãn thanh tab dưới và thanh bên thu gọn được xuống dòng.
- Nội dung thẻ và danh sách vẫn được xuống dòng. Thẻ hoặc hàng danh sách bấm được không tính là nút.

## Do's and Don'ts

**Nên:** dùng đúng màu khu vực; giữ một hành động chính mỗi màn hình; hiển thị tiền bằng định dạng VND thống nhất; để khoảng trắng rộng rãi; hiển thị trạng thái tải bằng skeleton theo EXPERIENCE.md, mục "Skeleton".

**Không nên:** dùng hover làm cách duy nhất để hiện thông tin; đặt hai nút chính cùng lúc; dùng màu đỏ cho thứ không phải cảnh báo/hôm nay; cắt chữ tiếng Việt trong thẻ và danh sách bằng dấu "…" khi còn chỗ xuống dòng (tab, chip, nút: xem "Chữ trên tab, chip, nút"); dùng cỡ chữ dưới 13px.
