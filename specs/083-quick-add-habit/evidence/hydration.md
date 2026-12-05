# Tái hiện lỗi hydration ở nút "+" (feat-0085, 2026-12-05)

Cách làm: bản sao dev (Next 16, cổng 3101, Postgres local). Khóa `fin_accounts`, `fin_categories` 12 giây để `QuickAddSlot` còn đang tải trong khi phần còn lại đã hiện (`readyState = loading`), rồi mở `/habits`. Thử thêm bản build trên cổng 3100.

| Kịch bản | 390 | 1280 |
|---|---|---|
| Bấm "+" khi đang tải | Sheet không mở | Sheet mở, rồi **tự đóng** khi dữ liệu tải xong |
| Mở sheet "Thêm thói quen" của trang khi đang tải | Sheet mở và giữ nguyên | Sheet mở và giữ nguyên |
| Lỗi hoặc cảnh báo hydration trên console | Không | Không |

Kết luận: không tái hiện được lỗi hydration ghi trong `deferred-work.md`. Phát hiện lỗi khác: nút "+" ở khung chờ bị thay bằng nút thật nên sheet đã mở bị mất; sửa cần đổi cách `AppShell` truyền dữ liệu cho nút "+". Theo quyết định đã duyệt: ghi lại và tách task bug.
