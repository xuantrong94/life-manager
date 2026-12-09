# UI UX Pro Max — Đưa thư viện SVG animation vào app (story 7.5)

| Truy vấn (`--domain ux`) | Kết quả | Áp dụng |
|---|---|---|
| `micro interaction checkbox check animation stroke draw` | Continuous Animation; Reduced Motion | Chỉ Spinner (và Sparkles khi AI đang chạy) được lặp; icon khác chạy một lần khi đổi trạng thái; mọi chuyển động nằm trong `prefers-reduced-motion: no-preference` |
| `loading spinner reduced motion accessibility` | Reduced Motion; Motion Sensitivity | Khi giảm chuyển động, icon hiện ngay trạng thái cuối; Spinner đứng yên và có chữ "Đang tải" |
| `icon morph toggle state transition duration` | Cancellable State Transitions; Duration Timing | Trạng thái lấy thẳng từ props, không chờ `transitionend`; dùng token chung 150, 200, 250ms |
