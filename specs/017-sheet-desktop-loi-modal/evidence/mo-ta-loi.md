# Bằng chứng lỗi: modal Thêm/Sửa Việc ở desktop

Trích từ bản nháp của người dùng (2026-11-24); phần thiết kế lại giao diện modal **không** thuộc task này.

## Lỗi 1 — Khung modal kéo xuống đáy viewport (desktop ≥ 768px)
- Hiện trạng: khung `DrawerContent` (vaul) không ôm nội dung (`h-fit`) mà kéo dài từ giữa màn hình xuống sát đáy, để lại vùng trắng lớn dưới nút **Lưu**. Ảnh: `01-hien-trang-loi-todo-modal.png` (cửa sổ ~1024px).
- Mong đợi: hộp thoại căn giữa, chiều cao vừa nội dung, không chạm đáy (EXPERIENCE.md: desktop là hộp thoại giữa màn hình).
- **Nguyên nhân gốc đã xác minh (DOM & CSS computed styles):**
  - Thư viện `vaul` (`node_modules/vaul/dist/index.mjs`, dòng 62) tự động bơm quy tắc CSS:
    ```css
    [data-vaul-drawer]:not([data-vaul-custom-container=true])::after {
      content: '';
      position: absolute;
      background: inherit;
      background-color: inherit;
      top: 100%;
      left: 0;
      right: 0;
      height: 200%;
    }
    ```
  - Dù phần tử `[data-vaul-drawer]` trên desktop có `boundingClientRect` đúng bằng nội dung (`width: 560, height: 356, y: 222` ở viewport 1280×800), pseudo-element `::after` có `top: 356px`, `height: 712px` (`200%`), kế thừa `background-color` của hộp thoại và không bị cắt (`overflow: visible`), tạo ra dải nền đặc kéo dài từ đáy hộp thoại (`y = 578px`) vượt quá đáy viewport (`800px`).
- **Cách sửa trong `src/components/ui/drawer.tsx`:** Thêm `md:overflow-hidden md:after:!hidden` vào `DRAWER_CONTENT_CLASS`.

## Lỗi 2 — Đóng modal hai nhịp (desktop ≥ 768px)
- Hiện trạng: bấm ra ngoài, nút X, Hủy hoặc Esc: lớp phủ mất trước, khung modal đứng yên một nhịp rồi mới biến mất đột ngột.
- Mong đợi: khung và lớp phủ đóng đồng bộ (fade ≤ 150ms; `prefers-reduced-motion` thì tức thì).
- **Nguyên nhân gốc đã xác minh (DOM & CSS animations):**
  - Khi đóng (`data-state="closed"`), `vaul` gán cho `[data-vaul-overlay]` hoạt ảnh `animation-name: fadeOut; animation-duration: 0.5s` (mờ dần từ `opacity: 1` về `0`), và gán cho `[data-vaul-drawer][data-vaul-drawer-direction=bottom]` hoạt ảnh `animation-name: slideToBottom; animation-duration: 0.5s` (di chuyển bằng `transform`).
  - Do `src/components/ui/drawer.tsx` đặt `md:!transform-none` để cố định hộp thoại căn giữa ở desktop, thuộc tính `transform: none !important` vô hiệu hóa hoàn toàn keyframes `slideToBottom`. Kết quả là trong suốt 500ms đóng:
    - Lớp phủ (`overlay`) mờ dần về `opacity: 0`.
    - Khung hộp thoại (`drawer`) giữ nguyên `opacity: 1` và đứng yên tại chỗ (`y = 222px`) suốt 500ms cho tới khi sự kiện `animationend` kích hoạt và Radix/Vaul gỡ phần tử khỏi DOM.
- **Cách sửa trong `src/components/ui/drawer.tsx`:** Trên desktop (`md:`), chuyển hoạt ảnh đóng/mở của `DrawerPrimitive.Content` sang `fadeIn`/`fadeOut` có sẵn của `vaul` với thời lượng 150ms đồng bộ cùng `DrawerOverlay`:
  - `DRAWER_OVERLAY_CLASS`: thêm `md:!duration-150`.
  - `DRAWER_CONTENT_CLASS`: thêm `md:!duration-150 md:data-[state=open]:![animation-name:fadeIn] md:data-[state=closed]:![animation-name:fadeOut]`.

## Số đo & Bằng chứng Trước / Sau khi sửa

### 1. Bảng số đo kích thước & hiệu ứng (Before vs After)

| Viewport & Giao diện | Trước khi sửa (Before) | Sau khi sửa (After) | Ảnh bằng chứng |
|---|---|---|---|
| **768×800 (Light/Dark)** | `drawer`: `y=222, h=356`, nhưng `::after` cao `712px` tràn từ `y=578` xuống đáy `800px` | `drawer`: `x=104, y=222, w=560, h=356, bottom=578 < 800`; `::after` `display: none`; `overflow: hidden` | `before-768-light.png`, `after-768-light.png`, `after-768-dark.png` |
| **1024×800 (Light/Dark)** | `drawer`: `y=222, h=356`, `::after` cao `712px` kéo xuống đáy viewport | `drawer`: `x=232, y=222, w=560, h=356, bottom=578 < 800`; `::after` `display: none` | `before-1024-light.png`, `after-1024-light.png`, `after-1024-dark.png` |
| **1280×800 (Light/Dark)** | `drawer`: `y=222, h=356`, `::after` cao `712px` kéo xuống đáy viewport | `drawer`: `x=360, y=222, w=560, h=356, bottom=578 < 800`; `::after` `display: none` | `before-1280-light.png`, `before-1280-dark.png`, `after-1280-light.png`, `after-1280-dark.png` |
| **390×844 (Mobile)** | Bottom sheet chạm đáy `y + h = 844` | Bottom sheet giữ nguyên `x=0, y=222, w=390, h=622, y+h=844`, thanh kéo hiển thị bình thường | `after-390-mobile-light.png` |
| **`/dev/components` (1280×800)** | Sample Sheet & QuickAddSheet bị kéo dài nền xuống đáy | Sample Sheet (`y=297, h=206, bottom=503 < 800`) & QuickAddSheet (`y=292, h=216, bottom=508 < 800`) gọn giữa màn hình | `after-dev-sample-sheet-1280-light.png`, `after-dev-quick-add-1280-light.png` |

### 2. Số đo thời gian đóng modal (Timeline 0ms → 250ms ở 1280×800)

- **Trước khi sửa (Before):**
  - `t = 0ms`: `drawer` (`data-state="closed"`, `animation: slideToBottom 0.5s`, `opacity: 1`), `overlay` (`data-state="closed"`, `animation: fadeOut 0.5s`, `opacity: 1`).
  - `t = 50ms..450ms`: `overlay` mờ dần (`opacity: 0.996 → 0.08`), trong khi `drawer` vẫn `opacity: 1` đứng yên trên màn hình vì `transform: none !important` chặn `slideToBottom`.
  - `t > 500ms`: `drawer` và `overlay` mới bị gỡ khỏi DOM (`inDOM: false`).
- **Sau khi sửa (After — bấm nút ✕ và phím Escape):**
  - `t = 0ms`: `drawer` (`animation: fadeOut 0.15s`, `opacity: 1`), `overlay` (`animation: fadeOut 0.15s`, `opacity: 1`).
  - `t = 50ms..100ms`: `drawer` và `overlay` cùng mờ dần đồng bộ (`opacity` giảm cùng nhịp theo `fadeOut 150ms`).
  - `t = 180ms`: cả `drawer` và `overlay` đã hoàn tất `fadeOut` và bị gỡ khỏi DOM (`drawerInDOM: false, overlayInDOM: false`).
- **Kiểm tra hộp xác nhận "Bỏ thay đổi?" (dirty check):**
  - Nhập dữ liệu vào ô tiêu đề rồi bấm `Escape` / nút đóng → xuất hiện hộp xác nhận `"Bỏ thay đổi?"` với hai nút `"Tiếp tục sửa"` và `"Bỏ thay đổi"`, không làm hỏng luồng đóng hay tạo nhân bản lớp phủ.
