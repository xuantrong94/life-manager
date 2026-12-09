## Đã làm
- `src/features/assistant/actions.ts`: `href` của mục đã ghi không còn `&edit=<id>` và không còn trang chi tiết: Giao dịch `/finance?tab=transactions&month=`, Sự kiện `/calendar?date=`, Việc `/todo?date=`, Thói quen `/habits`, Ghi chú `/notes`. Bấm "Xem ở …" chỉ mở trang, không bật biểu mẫu Sửa.
- Không đổi giao diện, chữ, Hoàn tác hay luồng ghi; Tìm kiếm và Tổng quan vẫn mở modal như cũ.

## Kiểm chứng
- `pnpm test` 510/510, `tsc --noEmit`, `pnpm lint` sạch; `test:db` assistant 12/12 (kiểm đủ năm đường dẫn).
- e2e 16/16, chạy hai lần liên tiếp, trên bản sao dự án (không tắt server dev đang chạy): thêm 5 ca bấm mục thì chỉ mở trang, không có hộp thoại.

## Lưu ý
- Lớp báo lỗi của Next ở chế độ dev (cảnh báo hydration đã ghi ở deferred-work) cũng là `role=dialog`; test loại nó ra.
- Chưa thử trên điện thoại thật.
