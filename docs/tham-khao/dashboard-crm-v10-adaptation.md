# Đề xuất chuyển hóa Layout CRM Dashboard V10 sang Trang chủ Life Manager

> **Trạng thái:** Bản dự thảo tham khảo (chưa áp dụng vào mã nguồn).
> **Nguồn đối chiếu:**
> - Video tham khảo: CRM Dashboard V10 (`Facebook.mp4`)
> - Design System gốc: `_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md`
> - Master spec: `design-system/life-manager/MASTER.md`

---

## 1. Bản đồ chuyển hóa (CRM V10 → Life Manager)

| Thành phần trong CRM V10 | Chuyển hóa cho Trang chủ Life Manager | Token & Nguồn dữ liệu |
|---|---|---|
| Sidebar 6 mục + `INTEGRATIONS` | 7 trang chính (`Trang chủ`, `Lịch`, `To-do`, `Thu chi`, `Thói quen`, `Thực đơn`, `Ghi chú`) + nhóm `TIỆN ÍCH` (`Hóa đơn định kỳ`, `Thư viện sách`) | Icon `lucide-react` một họ; chuỗi văn bản từ `src/lib/i18n/vi.ts` |
| Top bar (`Mon, Nov 11` + Search + `+ New Lead`) | Ngày hiện tại (`Thứ 4, 02/12/2026`) + Ô tìm kiếm nhanh (desktop) + **1 nút Primary CTA duy nhất** (`+ Thêm nhanh`, dạng pill `accent`) | 1 hành động chính/màn hình; mở menu thêm nhanh (Việc / Chi tiêu / Ghi chú / Sự kiện) |
| Greeting (*"Good afternoon, Ava"*) | Lời chào theo khung giờ (*"Chào buổi tối, [Tên]"*) + 1 dòng tóm tắt động (*"5/13 việc đã xong · 2 sự kiện hôm nay"*) | `display` (28px, 700) + `meta` (13px, `ink-secondary`) |
| 4 KPI Stat Cards (`$171K`, `$642K`, `32.4`, …) | **4 thẻ tổng quan khu vực:** Thu chi tháng này, Việc hôm nay, Học tập, Đọc sách & Nhắc | Nền pastel theo đúng khu vực (`card-green`, `card-blue`, `card-purple`, `card-orange`) + viền `1px border-hairline`, số `tabular-nums` |
| *Revenue vs Target* (Area Chart ~66%) | **Biểu đồ Thu chi so với ngân sách** theo ngày/tuần trong tháng (Area/Bar chart + đường mục tiêu nét đứt) | Màu `ink-green` (`#3F7D58`); chuyển `danger` (`#C8423B`) khi vượt ngân sách |
| *Quarter Forecast `67%`* (Gauge ~34%) | **Tiến độ ngân sách tháng** (Semi-circle Gauge 180°) + 3 dòng số liệu: *Hạn mức*, *Đã chi*, *Còn lại* | `tabular-nums`, tiền VND nguyên, phong cách trung tính (không gamification) |
| Vùng mở rộng bên dưới | **Hàng tác nghiệp trong ngày:** Lịch tuần/tháng (trái) + Danh sách To-do hôm nay (phải) + thẻ rút gọn Thực đơn & Ghi chú ghim | Đảm bảo liên thông toàn bộ 7 khu vực của Life Manager |

---

## 2. Kiến trúc Layout Trang chủ (Mobile-first `375px` → `1440px`)

### 2.1. Sơ đồ bố cục Desktop (`≥ 1024px`)

```text
+-------------------+-------------------------------------------------------------+
|  SIDEBAR (240px)  |  TOP BAR: [Thứ 4, 02/12]        [Tìm kiếm...] [+ Thêm nhanh]|
|-------------------|-------------------------------------------------------------+
|  [Logo] Life Mgr  |  Chào buổi tối, [Tên]                                       |
|                   |  5/13 việc đã xong · 2 sự kiện hôm nay                      |
|  | Trang chủ      |                                                             |
|    Lịch           |  +------------+ +------------+ +------------+ +------------+ |
|    To-do          |  | Thu chi    | | Việc hôm   | | Học tập    | | Đọc sách & | |
|    Thu chi        |  | (green)    | | nay (blue) | | (purple)   | | Nhắc(orang)| |
|    Thói quen      |  | 4.250.000₫ | | 5/13 việc  | | 45 phút    | | 24 trang   | |
|    Thực đơn       |  | [====---]  | | [===----]  | | [=====-]   | | 1 hóa đơn  | |
|    Ghi chú        |  +------------+ +------------+ +------------+ +------------+ |
|                   |                                                             |
|  TIỆN ÍCH         |  +-------------------------------+  +----------------------+ |
|    Hóa đơn định kỳ|  | Thu chi vs Ngân sách (col-8)  |  | Ngân sách tháng (4)  | |
|    Thư viện sách  |  | [Tuần này | Tháng này]        |  |      ╭──────╮        | |
|                   |  |                               |  |     ╱  67%   ╲       | |
|                   |  |   (Area / Bar Chart + đường   |  |    Hạn mức: 8.000.000| |
|                   |  |    ngân sách nét đứt)         |  |    Đã chi:  4.250.000| |
|-------------------|  +-------------------------------+  +----------------------+ |
|  Cài đặt          |                                                             |
|  Sáng / Tối       |  +---------------------------+  +--------------------------+ |
|  [Avatar] Tài khoả|  | Lịch tuần / tháng (col-7) |  | To-do hôm nay (col-5)    | |
|                   |  |                           |  | [ ] Việc 1  30p · Routine| |
|                   |  |                           |  | [x] Việc 2  13:30        | |
|                   |  |                           |  |--------------------------| |
|                   |  |                           |  | Thực đơn | Ghi chú ghim  | |
+-------------------+-------------------------------------------------------------+
```

### 2.2. Chi tiết từng tầng trên Desktop (`≥ 1024px`)

- **App Shell:**
  - 2 cột cố định: Sidebar bên trái (`240px`, thu gọn còn `72px`) + Main Canvas bên phải (`flex-1`, `max-w-[1440px]`, padding `24px–32px`, nền `surface-subtle` `#F7F7F5` hoặc `surface-base` `#FFFFFF`).
- **Top Header Bar (`h-14` đến `h-16`, `border-b border-hairline`):**
  - **Trái:** Nhãn ngày hiện tại (`Thứ 4, 02/12/2026`, dùng `tabular-nums`).
  - **Phải:** Ô tìm kiếm nhanh (`rounded-sm`, cao `44px`, viền `border-field`, font `≥ 16px`) + 1 nút Primary CTA (`+ Thêm nhanh`, `rounded-pill`, cao `44px`, nền `accent`, chữ `on-accent`, `white-space: nowrap`).
- **Tầng 1 — Page Header:**
  - Lời chào cá nhân hóa `display` (`28px`, weight `700`, line-height `1.25`).
  - Dòng tóm tắt trạng thái ngày `meta` (`13px`, `ink-secondary`).
- **Tầng 2 — KPI Strip (`grid-cols-4 gap-4`):**
  - Mỗi thẻ dùng `rounded-md` (`16px`), `padding: 16px`, nền pastel `card-*` + `1px border-hairline`, **không đổ bóng**, toàn bộ thẻ là vùng bấm dẫn vào trang chi tiết:
    1. **Thu chi tháng này (`card-green`):** Icon ví (`ink-green`) · Số đã chi VND (`20px`, `tabular-nums`) · Thanh tiến độ `6px` (`ink-green`, chuyển `danger` khi vượt) · Dòng phụ *"Còn ..."*.
    2. **Việc hôm nay (`card-blue`):** Icon checklist (`ink-blue`) · `5/13 việc` · Thanh tiến độ `6px` · Dòng phụ *"2 việc ưu tiên"*.
    3. **Học tập (`card-purple`):** Icon học tập (`ink-purple`) · `45 phút` · Thanh tiến độ mục tiêu · Dòng phụ *"3/5 buổi tuần này"*.
    4. **Đọc sách & Nhắc (`card-orange`):** Icon sách/chuông (`ink-orange`) · `24 trang` hoặc *"1 hóa đơn sắp hạn"* · Dòng phụ mô tả ngắn.
  - **Quy tắc tương phản bắt buộc:** Toàn bộ chữ trên nền pastel dùng `ink-primary` (≥ 12:1). Màu `ink-*` chỉ dùng cho icon và phần fill của thanh tiến độ.
- **Tầng 3 — Hàng phân tích bất đối xứng (`grid-cols-12 gap-4`, tỷ lệ `8 / 4`):**
  - **Cột trái (`col-span-8`):** Card nền `surface-base`, viền `1px border-hairline`, bo `16px`.
    - Header: Tiêu đề *"Thu chi so với ngân sách"* + `SegmentedNav` chọn *Tuần này | Tháng này*.
    - Biểu đồ: Area/Bar chart tối giản dùng `ink-green` (nền fill mờ nhẹ phẳng, không gradient đậm) + đường hạn mức ngân sách nét đứt.
  - **Cột phải (`col-span-4`):** Card nền `surface-base`, viền `1px border-hairline`, bo `16px`.
    - Header: Tiêu đề *"Ngân sách tháng"*.
    - Biểu đồ bán nguyệt (Semi-circle Gauge 180°, `stroke-linecap="round"`) hiển thị phần trăm đã dùng (`67%`, `tabular-nums`).
    - 3 dòng số liệu căn thẳng hàng: *Hạn mức*, *Đã chi*, *Còn lại* (VND nguyên, `tabular-nums`).
- **Tầng 4 — Hàng tác nghiệp hằng ngày (`grid-cols-12 gap-4`):**
  - **Cột trái (`col-span-7`):** **Lịch** (ô vuông lưới 7 cột, ngày hôm nay đánh dấu vòng tròn `today` `#D6453D`).
  - **Cột phải (`col-span-5`):** **To-do hôm nay** (checkbox `24px` trong vùng chạm `44px`, chip thời lượng `"30 phút"` và `"13:30 · Routine"`) + 2 thẻ rút gọn cho **Thực đơn hôm nay (`card-green`)** và **Ghi chú ghim (`card-pink`)**.

### 2.3. Responsive Breakpoints (Mobile-first)

| Breakpoint | Điều hướng | Bố cục nội dung chính |
|---|---|---|
| **Mobile (`375px – 639px`)** | Ẩn Sidebar; dùng **Bottom Tab Bar** cao `64px + safe-area` (5 mục: `Trang chủ`, `Lịch`, `To-do`, `Thu chi`, `Thêm`) + nút `+` tròn nổi (không che nội dung) | 1 cột, lề `16px`. Thứ tự ưu tiên: **1. Lời chào → 2. To-do hôm nay → 3. 4 thẻ tổng quan (`grid-cols-2 gap-3`) → 4. Ngân sách & Biểu đồ (1 cột) → 5. Lịch & Thực đơn/Ghi chú** |
| **Tablet (`640px – 1023px`)** | Bottom Tab Bar hoặc Sidebar thu gọn `72px` | Lưới thẻ `grid-cols-2` hoặc `grid-cols-3`; hàng biểu đồ và Lịch/To-do chuyển sang 2 cột khi đủ rộng |
| **Desktop (`≥ 1024px`)** | Sidebar trái đầy đủ (`240px`, có nút thu gọn `72px`) | 4 thẻ KPI 1 hàng → Hàng biểu đồ `8/4` → Hàng Lịch + To-do `7/5` |

---

## 3. Chi tiết Sidebar (Desktop `≥ 1024px`)

### 3.1. Cấu trúc 4 phân vùng dọc (`flex flex-col h-full`)

1. **Brand Header (`h-16 px-4`):** Logo Life Manager (`accent` `#3F7D58`, bo `8px`) + tên `Life Manager` + nút thu gọn (`PanelLeftClose`, vùng chạm `44×44px`).
2. **Primary Navigation (`flex-1 px-3 space-y-1`):** 7 mục chính (`Trang chủ`, `Lịch`, `To-do`, `Thu chi`, `Thói quen`, `Thực đơn`, `Ghi chú`). Chiều cao mỗi mục `≥ 44px`, icon Lucide `20px`.
3. **Secondary Section (`TIỆN ÍCH`):** Nhãn nhóm tối thiểu `13px` (tuân thủ cỡ chữ nhỏ nhất của `DESIGN.md`), gồm `Hóa đơn định kỳ`, `Thư viện sách`.
4. **Sticky Footer (`mt-auto border-t p-3`):** `Cài đặt`, nút chuyển `Sáng / Tối`, và thẻ tài khoản người dùng (Avatar + Tên + Email từ Better Auth).

### 3.2. Hai phương án màu Sidebar cần chốt

| Tiêu chí | Phương án A — Chuẩn `DESIGN.md` (Khuyên dùng) | Phương án B — Dark Emerald (Phong cách CRM V10) |
|---|---|---|
| **Nền Sidebar** | `surface-subtle` (`#F7F7F5` / dark `#242423`), viền phải `border-hairline` | Xanh rêu đậm (`#0F2F28` / dark `#0A1F1A`) |
| **Trạng thái Active** | Nền nhạt + **vạch chỉ báo `accent` (`#3F7D58`) ở mép trái** (không đổi `font-weight`) | Khối pill đặc `accent` (`#3F7D58`), chữ và icon `#FFFFFF` |
| **Tính nhất quán** | Tuân thủ 100% `DESIGN.md` & `MASTER.md` hiện tại | Tạo tương phản thị giác mạnh đúng chất CRM V10 |
| **Yêu cầu bổ sung** | Không cần sửa token | Cần bổ sung bộ token `--color-sidebar-*` vào `DESIGN.md` trước khi code (AD-7) |

---

## 4. Animation & Micro-interactions (Chuẩn Motion 2/10)

Tinh chỉnh chuyển động từ CRM V10 về mức **nhẹ, có chủ đích (`150–250ms`), không gây xê dịch bố cục** và luôn tôn trọng `prefers-reduced-motion: reduce`:

| Hiệu ứng CRM V10 | Chuyển hóa cho Life Manager | Thông số kỹ thuật |
|---|---|---|
| **Staggered Entrance** | **Skeleton khớp 100% layout → Cross-fade nội dung** (không dùng scroll-reveal dài dòng) | `opacity: 0 → 1`, `180ms ease-out`; stagger nhẹ tối đa `30–40ms` cho 4 thẻ KPI (tổng `< 250ms`) |
| **Active Pill trượt trên Sidebar** | **Indicator transition mượt** cho vạch `accent` trái (Phương án A) hoặc khối pill (Phương án B) | CSS transition `200ms ease-out` hoặc Framer Motion `layoutId="sidebar-active"`; không đổi `font-weight` hay padding |
| **Card `whileHover={{ y: -5 }}`** | **Phản hồi không xê dịch layout** (tránh vi phạm Anti-Pattern *layout-shifting hover* và phụ thuộc hover) | Đổi viền `border-hairline → border-field` trong `150ms`; trên mobile dùng `active:opacity-90` |
| **Chart Draw-in** (Area & Gauge) | **Vẽ đường / cung tiến độ mượt một lần khi load** | `250ms ease-out`; tắt hoàn toàn khi `prefers-reduced-motion: reduce` |
| **Route Transition** | **Persistent Sidebar + Fade vùng Main** | Sidebar cố định không re-render giật; vùng nội dung chính fade `150ms` |

---

## 5. Điểm cần chốt trước khi tạo task triển khai

1. **Màu Sidebar trên Desktop:** Chọn **Phương án A** (chuẩn `DESIGN.md` hiện tại) hay **Phương án B** (Dark Emerald kiểu CRM V10 + cập nhật token `DESIGN.md`)?
2. **Thứ tự hàng trên Desktop:** Đặt **Biểu đồ Thu chi + Gauge Ngân sách** ngay dưới 4 thẻ KPI (giống CRM V10), hay ưu tiên **Lịch + To-do** lên trước?
3. **Quy trình triển khai:** Sau khi chốt 2 điểm trên, đi qua `bmad-task` (phỏng vấn Spec Kit → tra cứu `docs/project-state/INDEX.md` → mở task `in-progress`) trước khi chỉnh sửa mã nguồn.
